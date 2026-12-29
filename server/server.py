#!/usr/bin/env python3
"""Peyvaste sync API — stdlib only. Listens on 127.0.0.1:8790, proxied by nginx at /api/."""
import json, os, sqlite3, hashlib, hmac, secrets, time, re, threading, urllib.request, urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

BASE = os.path.dirname(os.path.abspath(__file__))
CFG = {"GOOGLE_CLIENT_ID": "", "PORT": 8790, "MAX_BLOB": 5_000_000}
try: CFG.update(json.load(open(os.path.join(BASE, "config.json"))))
except FileNotFoundError: pass
DB = os.path.join(BASE, "data", "peyvaste.sqlite3")
os.makedirs(os.path.dirname(DB), exist_ok=True)
SESSION_TTL = 180 * 86400
lock = threading.Lock()

def conn():
    c = sqlite3.connect(DB, timeout=10); c.row_factory = sqlite3.Row
    c.execute("PRAGMA journal_mode=WAL"); c.execute("PRAGMA foreign_keys=ON"); return c
with conn() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE COLLATE NOCASE, pw TEXT,
      google_sub TEXT UNIQUE, email TEXT, created INTEGER, data TEXT, updated_at INTEGER DEFAULT 0);
    CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      created INTEGER, expires INTEGER);
    CREATE TABLE IF NOT EXISTS images(user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, id TEXT, mime TEXT,
      data BLOB, size INTEGER, created INTEGER, PRIMARY KEY(user_id, id));
    """)
with conn() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS push_subs(id TEXT PRIMARY KEY, secret_hash TEXT, endpoint TEXT UNIQUE, p256dh TEXT, auth TEXT,
      kinds TEXT, state TEXT, created INTEGER, updated INTEGER, last_ok INTEGER DEFAULT 0, fails INTEGER DEFAULT 0, ip TEXT);
    """)
# 8.6.8: «همراه» — read-only daily status of one shared routine (minimal data: title, emoji, optional name, 35 day levels)
with conn() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS buddy_shares(code TEXT PRIMARY KEY, owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      routine_id TEXT, title TEXT, emoji TEXT, name TEXT, status TEXT DEFAULT '', status_end TEXT DEFAULT '', updated INTEGER DEFAULT 0, created INTEGER,
      UNIQUE(owner_id, routine_id));
    CREATE TABLE IF NOT EXISTS buddy_links(code TEXT REFERENCES buddy_shares(code) ON DELETE CASCADE,
      viewer_id INTEGER REFERENCES users(id) ON DELETE CASCADE, created INTEGER, PRIMARY KEY(code, viewer_id));
    """)
# 8.6.10 (r18): group challenges («چالش گروهی») — title, length, start day; members share only a 0/1 day string and a display name.
with conn() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS challenges(code TEXT PRIMARY KEY, owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title TEXT, emoji TEXT, days INTEGER, start TEXT, created INTEGER);
    CREATE TABLE IF NOT EXISTS challenge_members(code TEXT REFERENCES challenges(code) ON DELETE CASCADE,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE, name TEXT, done TEXT DEFAULT '', updated INTEGER DEFAULT 0, joined INTEGER,
      PRIMARY KEY(code, user_id));
    CREATE INDEX IF NOT EXISTS challenge_members_user ON challenge_members(user_id);
    """)
CH_MAX = 10        # challenges one account can be in (own + joined)
CH_MEMBERS = 50    # members per challenge
CH_DONE_RE = re.compile(r"^[01]{0,366}$")
BUDDY_ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
BUDDY_CODE_RE = re.compile(r"^[A-Z2-9]{8}$")
BUDDY_STATUS_RE = re.compile(r"^[0-3r]{0,35}$")
BUDDY_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
BUDDY_MAX = 20
def bclean(v, n): return re.sub(r"[\x00-\x1f<>]", "", str(v or "")).strip()[:n]
IMG_RE = re.compile(r"^/api/image/([A-Za-z0-9_-]{8,64})$")
IMG_MAX = 700_000          # one compressed image (client aims for <=260KB)
IMG_QUOTA = 150_000_000    # per account
IMG_COUNT = 600
IMG_MIMES = {"image/jpeg", "image/webp", "image/png"}

def hash_pw(pw):
    salt = secrets.token_bytes(16)
    h = hashlib.scrypt(pw.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)
    return "scrypt$%s$%s" % (salt.hex(), h.hex())
def check_pw(pw, stored):
    try:
        _, s, h = stored.split("$")
        return hmac.compare_digest(hashlib.scrypt(pw.encode(), salt=bytes.fromhex(s), n=2**14, r=8, p=1, dklen=32).hex(), h)
    except Exception: return False
DUMMY = hash_pw("x")

# rate limiting: per IP and per username, sliding window
hits = {}
def limited(key, limit, window):
    now = time.time()
    with lock:
        arr = [t for t in hits.get(key, []) if now - t < window]
        arr.append(now); hits[key] = arr
        if len(hits) > 20000:
            for k in list(hits)[:5000]: hits.pop(k, None)
        return len(arr) > limit

def new_session(c, uid):
    tok = secrets.token_urlsafe(32); now = int(time.time())
    c.execute("INSERT INTO sessions VALUES(?,?,?,?)", (hashlib.sha256(tok.encode()).hexdigest(), uid, now, now + SESSION_TTL))
    c.execute("DELETE FROM sessions WHERE expires<?", (now,))
    return tok

def verify_google(idt):
    cid = CFG.get("GOOGLE_CLIENT_ID")
    if not cid: raise ValueError("google_disabled")
    url = "https://oauth2.googleapis.com/tokeninfo?id_token=" + urllib.parse.quote(idt)
    with urllib.request.urlopen(url, timeout=10) as r: info = json.load(r)
    if info.get("aud") != cid or info.get("iss") not in ("accounts.google.com", "https://accounts.google.com") \
       or int(info.get("exp", 0)) < time.time() or not info.get("sub"):
        raise ValueError("bad_token")
    return info

USER_RE = re.compile(r"^[A-Za-z0-9_.\-]{3,32}$")

class H(BaseHTTPRequestHandler):
    server_version = "peyvaste-api"
    def log_message(self, fmt, *a): pass
    def ip(self): return self.headers.get("CF-Connecting-IP") or self.headers.get("X-Real-IP") or self.client_address[0]
    def send(self, code, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store"); self.send_header("Content-Length", str(len(b)))
        self.end_headers(); self.wfile.write(b)
    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > CFG["MAX_BLOB"] + 10000: raise ValueError("too_large")
        return json.loads(self.rfile.read(n) or b"{}")
    def auth(self, c):
        h = self.headers.get("Authorization", "")
        if not h.startswith("Bearer "): return None
        th = hashlib.sha256(h[7:].encode()).hexdigest()
        r = c.execute("SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires>?", (th, int(time.time()))).fetchone()
        return r
    def me(self, u):
        return {"username": u["username"], "google": bool(u["google_sub"]), "email": u["email"], "hasPassword": bool(u["pw"]), "updatedAt": u["updated_at"]}
    def do_GET(self): self.route("GET")
    def do_POST(self): self.route("POST")
    def do_PUT(self): self.route("PUT")
    def do_DELETE(self): self.route("DELETE")
    def route(self, m):
        p = urllib.parse.urlparse(self.path).path.rstrip("/")
        if limited("all:" + self.ip(), 300, 60): return self.send(429, {"error": "rate_limited"})
        try:
            with conn() as c:
                if p == "/api/config" and m == "GET":
                    return self.send(200, {"googleClientId": CFG.get("GOOGLE_CLIENT_ID", "")})
                if p == "/api/register" and m == "POST":
                    if limited("reg:" + self.ip(), 10, 3600): return self.send(429, {"error": "rate_limited"})
                    b = self.body(); un = str(b.get("username", "")).strip(); pw = str(b.get("password", ""))
                    if not USER_RE.match(un): return self.send(400, {"error": "bad_username"})
                    if not 8 <= len(pw) <= 200: return self.send(400, {"error": "bad_password"})
                    if c.execute("SELECT 1 FROM users WHERE username=?", (un,)).fetchone(): return self.send(409, {"error": "taken"})
                    cur = c.execute("INSERT INTO users(username,pw,created) VALUES(?,?,?)", (un, hash_pw(pw), int(time.time())))
                    u = c.execute("SELECT * FROM users WHERE id=?", (cur.lastrowid,)).fetchone()
                    return self.send(200, {"token": new_session(c, u["id"]), "user": self.me(u)})
                if p == "/api/login" and m == "POST":
                    b = self.body(); un = str(b.get("username", "")).strip(); pw = str(b.get("password", ""))
                    if limited("login-ip:" + self.ip(), 20, 900) or limited("login-u:" + un.lower(), 10, 900):
                        return self.send(429, {"error": "rate_limited"})
                    u = c.execute("SELECT * FROM users WHERE username=?", (un,)).fetchone()
                    if not u or not u["pw"]:
                        check_pw(pw, DUMMY); return self.send(401, {"error": "bad_credentials"})
                    if not check_pw(pw, u["pw"]): return self.send(401, {"error": "bad_credentials"})
                    return self.send(200, {"token": new_session(c, u["id"]), "user": self.me(u)})
                if p == "/api/google" and m == "POST":
                    if limited("g:" + self.ip(), 30, 900): return self.send(429, {"error": "rate_limited"})
                    b = self.body()
                    try: info = verify_google(str(b.get("credential", "")))
                    except ValueError as e: return self.send(400 if str(e) == "google_disabled" else 401, {"error": str(e)})
                    except Exception: return self.send(401, {"error": "bad_token"})
                    cur_user = self.auth(c)
                    owner = c.execute("SELECT * FROM users WHERE google_sub=?", (info["sub"],)).fetchone()
                    if cur_user:  # link Google to logged-in account
                        if owner and owner["id"] != cur_user["id"]: return self.send(409, {"error": "google_linked_elsewhere"})
                        c.execute("UPDATE users SET google_sub=?, email=? WHERE id=?", (info["sub"], info.get("email"), cur_user["id"]))
                        u = c.execute("SELECT * FROM users WHERE id=?", (cur_user["id"],)).fetchone()
                        return self.send(200, {"linked": True, "user": self.me(u)})
                    if not owner:
                        cur = c.execute("INSERT INTO users(google_sub,email,created) VALUES(?,?,?)", (info["sub"], info.get("email"), int(time.time())))
                        owner = c.execute("SELECT * FROM users WHERE id=?", (cur.lastrowid,)).fetchone()
                    return self.send(200, {"token": new_session(c, owner["id"]), "user": self.me(owner)})
                if p.startswith("/api/push/"):
                    return self.push_route(c, p, m)
                u = self.auth(c)
                if not u: return self.send(401, {"error": "unauthorized"})
                if p == "/api/me" and m == "GET": return self.send(200, {"user": self.me(u)})
                if p == "/api/buddy" or p.startswith("/api/buddy/"):
                    return self.buddy_route(c, u, p, m)
                if p == "/api/challenge" or p.startswith("/api/challenge/"):
                    return self.challenge_route(c, u, p, m)
                if p == "/api/logout" and m == "POST":
                    c.execute("DELETE FROM sessions WHERE token_hash=?", (hashlib.sha256(self.headers["Authorization"][7:].encode()).hexdigest(),))
                    return self.send(200, {"ok": True})
                if p == "/api/data" and m == "GET":
                    return self.send(200, {"data": json.loads(u["data"]) if u["data"] else None, "updatedAt": u["updated_at"]})
                if p == "/api/data" and m == "PUT":
                    b = self.body(); d = b.get("data"); ts = int(b.get("updatedAt") or time.time() * 1000)
                    if not isinstance(d, dict): return self.send(400, {"error": "bad_data"})
                    raw = json.dumps(d, ensure_ascii=False)
                    if len(raw) > CFG["MAX_BLOB"]: return self.send(413, {"error": "too_large"})
                    base = b.get("baseUpdatedAt")
                    if base is not None and u["updated_at"] and int(base) != u["updated_at"]:
                        return self.send(409, {"error": "conflict", "data": json.loads(u["data"]) if u["data"] else None, "updatedAt": u["updated_at"]})
                    ts = max(ts, (u["updated_at"] or 0) + 1)
                    c.execute("UPDATE users SET data=?, updated_at=? WHERE id=?", (raw, ts, u["id"]))
                    # drop account images no task references any more (grace period covers upload-before-data races)
                    for r in c.execute("SELECT id FROM images WHERE user_id=? AND created<?", (u["id"], int(time.time()) - 86400)).fetchall():
                        if r["id"] not in raw: c.execute("DELETE FROM images WHERE user_id=? AND id=?", (u["id"], r["id"]))
                    return self.send(200, {"ok": True, "updatedAt": ts})
                mi = IMG_RE.match(p)
                if mi:
                    iid = mi.group(1)
                    if m == "GET":
                        r = c.execute("SELECT mime,data FROM images WHERE user_id=? AND id=?", (u["id"], iid)).fetchone()
                        if not r: return self.send(404, {"error": "not_found"})
                        b = bytes(r["data"]); self.send_response(200)
                        self.send_header("Content-Type", r["mime"]); self.send_header("Content-Length", str(len(b)))
                        self.send_header("Cache-Control", "private, no-store"); self.end_headers(); self.wfile.write(b); return
                    if m == "PUT":
                        n = int(self.headers.get("Content-Length") or 0)
                        mime = (self.headers.get("Content-Type") or "").split(";")[0].strip().lower()
                        if mime not in IMG_MIMES: return self.send(415, {"error": "bad_type"})
                        if n <= 0 or n > IMG_MAX: return self.send(413, {"error": "too_large"})
                        data = self.rfile.read(n)
                        if len(data) != n: return self.send(400, {"error": "bad_request"})
                        if not (data[:3] == b"\xff\xd8\xff" or data[:8] == b"\x89PNG\r\n\x1a\n" or (data[:4] == b"RIFF" and data[8:12] == b"WEBP")):
                            return self.send(415, {"error": "bad_type"})
                        tot = c.execute("SELECT COUNT(*) k, COALESCE(SUM(size),0) s FROM images WHERE user_id=? AND id<>?", (u["id"], iid)).fetchone()
                        if tot["k"] >= IMG_COUNT or tot["s"] + n > IMG_QUOTA: return self.send(507, {"error": "quota"})
                        c.execute("INSERT OR REPLACE INTO images(user_id,id,mime,data,size,created) VALUES(?,?,?,?,?,?)", (u["id"], iid, mime, sqlite3.Binary(data), n, int(time.time())))
                        return self.send(200, {"ok": True})
                    if m == "DELETE":
                        c.execute("DELETE FROM images WHERE user_id=? AND id=?", (u["id"], iid))
                        return self.send(200, {"ok": True})
                    return self.send(405, {"error": "method"})
                if p == "/api/account" and m == "DELETE":
                    b = self.body()
                    if u["pw"] and not check_pw(str(b.get("password", "")), u["pw"]): return self.send(403, {"error": "bad_credentials"})
                    c.execute("DELETE FROM sessions WHERE user_id=?", (u["id"],)); c.execute("DELETE FROM images WHERE user_id=?", (u["id"],))
                    c.execute("DELETE FROM buddy_links WHERE viewer_id=? OR code IN (SELECT code FROM buddy_shares WHERE owner_id=?)", (u["id"], u["id"])); c.execute("DELETE FROM buddy_shares WHERE owner_id=?", (u["id"],))
                    c.execute("DELETE FROM challenge_members WHERE user_id=? OR code IN (SELECT code FROM challenges WHERE owner_id=?)", (u["id"], u["id"])); c.execute("DELETE FROM challenges WHERE owner_id=?", (u["id"],))
                    c.execute("DELETE FROM users WHERE id=?", (u["id"],))
                    return self.send(200, {"ok": True})
                if p == "/api/password" and m == "POST":  # set username+password on a Google-only account
                    b = self.body(); un = str(b.get("username", "")).strip(); pw = str(b.get("password", ""))
                    if u["pw"]: return self.send(400, {"error": "already_set"})
                    if not USER_RE.match(un): return self.send(400, {"error": "bad_username"})
                    if not 8 <= len(pw) <= 200: return self.send(400, {"error": "bad_password"})
                    if c.execute("SELECT 1 FROM users WHERE username=?", (un,)).fetchone(): return self.send(409, {"error": "taken"})
                    c.execute("UPDATE users SET username=?, pw=? WHERE id=?", (un, hash_pw(pw), u["id"]))
                    return self.send(200, {"user": self.me(c.execute("SELECT * FROM users WHERE id=?", (u["id"],)).fetchone())})
                return self.send(404, {"error": "not_found"})
        except (ValueError, json.JSONDecodeError):
            return self.send(400, {"error": "bad_request"})
        except Exception as e:
            import traceback; traceback.print_exc()
            return self.send(500, {"error": "server_error"})

    # ---------------- 8.6.8: buddy («همراه») ----------------
    def buddy_route(self, c, u, p, m):
        uid = u["id"]; now = int(time.time())
        if limited("buddy:" + str(uid), 120, 60): return self.send(429, {"error": "rate_limited"})
        if p == "/api/buddy" and m == "GET":
            mine = [{"code": r["code"], "routineId": r["routine_id"], "title": r["title"], "emoji": r["emoji"], "name": r["name"],
                     "viewers": c.execute("SELECT COUNT(*) FROM buddy_links WHERE code=?", (r["code"],)).fetchone()[0]}
                    for r in c.execute("SELECT * FROM buddy_shares WHERE owner_id=? ORDER BY created", (uid,))]
            fol = [{"code": r["code"], "title": r["title"], "emoji": r["emoji"], "name": r["name"], "status": r["status"],
                    "end": r["status_end"], "updated": r["updated"]}
                   for r in c.execute("SELECT s.* FROM buddy_links l JOIN buddy_shares s ON s.code=l.code WHERE l.viewer_id=? ORDER BY l.created", (uid,))]
            return self.send(200, {"mine": mine, "following": fol})
        if m != "POST": return self.send(405, {"error": "method"})
        b = self.body()
        if not isinstance(b, dict): raise ValueError("bad")
        code = str(b.get("code", "")).strip().upper()
        if p == "/api/buddy/share":
            rid = bclean(b.get("routineId"), 64); title = bclean(b.get("title"), 60); emoji = bclean(b.get("emoji"), 8); name = bclean(b.get("name"), 30)
            if not rid or not title: return self.send(400, {"error": "bad_request"})
            r = c.execute("SELECT code FROM buddy_shares WHERE owner_id=? AND routine_id=?", (uid, rid)).fetchone()
            if r:
                c.execute("UPDATE buddy_shares SET title=?, emoji=?, name=? WHERE code=?", (title, emoji, name, r["code"]))
                return self.send(200, {"code": r["code"]})
            if c.execute("SELECT COUNT(*) FROM buddy_shares WHERE owner_id=?", (uid,)).fetchone()[0] >= BUDDY_MAX: return self.send(400, {"error": "too_many"})
            for _ in range(10):
                code = "".join(secrets.choice(BUDDY_ALPHA) for _ in range(8))
                if not c.execute("SELECT 1 FROM buddy_shares WHERE code=?", (code,)).fetchone(): break
            c.execute("INSERT INTO buddy_shares(code,owner_id,routine_id,title,emoji,name,created) VALUES(?,?,?,?,?,?,?)", (code, uid, rid, title, emoji, name, now))
            return self.send(200, {"code": code})
        if not BUDDY_CODE_RE.match(code): return self.send(400, {"error": "bad_code"})
        if p == "/api/buddy/status":
            st = str(b.get("status", "")); end = str(b.get("end", ""))
            if not BUDDY_STATUS_RE.match(st) or not BUDDY_DATE_RE.match(end): return self.send(400, {"error": "bad_request"})
            cur = c.execute("UPDATE buddy_shares SET status=?, status_end=?, updated=? WHERE code=? AND owner_id=?", (st, end, now, code, uid))
            return self.send(200 if cur.rowcount else 404, {"ok": bool(cur.rowcount)})
        if p == "/api/buddy/revoke":
            c.execute("DELETE FROM buddy_shares WHERE code=? AND owner_id=?", (code, uid))
            return self.send(200, {"ok": True})
        if p == "/api/buddy/join":
            if limited("bjoin:" + self.ip(), 30, 3600) or limited("bjoin-u:" + str(uid), 30, 3600): return self.send(429, {"error": "rate_limited"})
            r = c.execute("SELECT owner_id FROM buddy_shares WHERE code=?", (code,)).fetchone()
            if not r: return self.send(404, {"error": "not_found"})
            if r["owner_id"] == uid: return self.send(400, {"error": "own"})
            if c.execute("SELECT COUNT(*) FROM buddy_links WHERE viewer_id=?", (uid,)).fetchone()[0] >= BUDDY_MAX: return self.send(400, {"error": "too_many"})
            c.execute("INSERT OR IGNORE INTO buddy_links VALUES(?,?,?)", (code, uid, now))
            return self.send(200, {"ok": True})
        if p == "/api/buddy/leave":
            c.execute("DELETE FROM buddy_links WHERE code=? AND viewer_id=?", (code, uid))
            return self.send(200, {"ok": True})
        return self.send(404, {"error": "not_found"})

    # ---------------- 8.6.10: group challenges («چالش گروهی») ----------------
    def ch_view(self, c, r, uid):
        rows = c.execute("SELECT user_id,name,done,updated FROM challenge_members WHERE code=?", (r["code"],)).fetchall()
        def streak(d):
            d = d[:-1] if d.endswith("0") else d
            return len(d) - len(d.rstrip("1"))
        mem = [{"name": x["name"] or "همراه", "count": x["done"].count("1"), "streak": streak(x["done"]), "me": x["user_id"] == uid,
                "owner": x["user_id"] == r["owner_id"], "updated": x["updated"]} for x in rows]
        mem.sort(key=lambda x: (-x["count"], -x["streak"], x["name"]))
        me = next((x for x in mem if x["me"]), None)
        return {"code": r["code"], "title": r["title"], "emoji": r["emoji"], "days": r["days"], "start": r["start"],
                "owner": r["owner_id"] == uid, "size": len(mem), "members": mem[:20] + ([me] if me and me not in mem[:20] else []),
                "joined": me is not None}
    def challenge_route(self, c, u, p, m):
        uid = u["id"]; now = int(time.time())
        if limited("ch:" + str(uid), 120, 60): return self.send(429, {"error": "rate_limited"})
        if p == "/api/challenge" and m == "GET":
            rs = c.execute("SELECT c.* FROM challenge_members m JOIN challenges c ON c.code=m.code WHERE m.user_id=? ORDER BY m.joined", (uid,)).fetchall()
            return self.send(200, {"challenges": [self.ch_view(c, r, uid) for r in rs]})
        if p == "/api/challenge/info" and m == "GET":
            code = (urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get("code") or [""])[0].strip().upper()
            if not BUDDY_CODE_RE.match(code): return self.send(400, {"error": "bad_code"})
            if limited("chinfo:" + self.ip(), 60, 3600): return self.send(429, {"error": "rate_limited"})
            r = c.execute("SELECT * FROM challenges WHERE code=?", (code,)).fetchone()
            if not r: return self.send(404, {"error": "not_found"})
            v = self.ch_view(c, r, uid); v["members"] = v["members"][:5]
            return self.send(200, {"challenge": v})
        if m != "POST": return self.send(405, {"error": "method"})
        b = self.body()
        if not isinstance(b, dict): raise ValueError("bad")
        mine = lambda: c.execute("SELECT COUNT(*) FROM challenge_members WHERE user_id=?", (uid,)).fetchone()[0]
        name = bclean(b.get("name"), 24)
        if p == "/api/challenge/create":
            title = bclean(b.get("title"), 60); emoji = bclean(b.get("emoji"), 8); start = str(b.get("start", ""))
            try: days = int(b.get("days"))
            except (TypeError, ValueError): days = 0
            if not title or not 3 <= days <= 366 or not BUDDY_DATE_RE.match(start): return self.send(400, {"error": "bad_request"})
            if mine() >= CH_MAX: return self.send(400, {"error": "too_many"})
            if limited("chnew:" + str(uid), 20, 3600): return self.send(429, {"error": "rate_limited"})
            for _ in range(10):
                code = "".join(secrets.choice(BUDDY_ALPHA) for _ in range(8))
                if not c.execute("SELECT 1 FROM challenges WHERE code=?", (code,)).fetchone(): break
            c.execute("INSERT INTO challenges(code,owner_id,title,emoji,days,start,created) VALUES(?,?,?,?,?,?,?)", (code, uid, title, emoji, days, start, now))
            c.execute("INSERT INTO challenge_members(code,user_id,name,done,updated,joined) VALUES(?,?,?,?,?,?)", (code, uid, name, "", 0, now))
            return self.send(200, {"code": code, "challenge": self.ch_view(c, c.execute("SELECT * FROM challenges WHERE code=?", (code,)).fetchone(), uid)})
        code = str(b.get("code", "")).strip().upper()
        if not BUDDY_CODE_RE.match(code): return self.send(400, {"error": "bad_code"})
        r = c.execute("SELECT * FROM challenges WHERE code=?", (code,)).fetchone()
        if p == "/api/challenge/join":
            if limited("chjoin:" + self.ip(), 30, 3600) or limited("chjoin-u:" + str(uid), 30, 3600): return self.send(429, {"error": "rate_limited"})
            if not r: return self.send(404, {"error": "not_found"})
            if not c.execute("SELECT 1 FROM challenge_members WHERE code=? AND user_id=?", (code, uid)).fetchone():
                if mine() >= CH_MAX: return self.send(400, {"error": "too_many"})
                if c.execute("SELECT COUNT(*) FROM challenge_members WHERE code=?", (code,)).fetchone()[0] >= CH_MEMBERS: return self.send(400, {"error": "full"})
                c.execute("INSERT INTO challenge_members(code,user_id,name,done,updated,joined) VALUES(?,?,?,?,?,?)", (code, uid, name, "", 0, now))
            elif name: c.execute("UPDATE challenge_members SET name=? WHERE code=? AND user_id=?", (name, code, uid))
            return self.send(200, {"challenge": self.ch_view(c, r, uid)})
        if not r: return self.send(404, {"error": "not_found"})
        if p == "/api/challenge/progress":
            done = str(b.get("done", ""))
            if not CH_DONE_RE.match(done) or len(done) > r["days"]: return self.send(400, {"error": "bad_request"})
            sets, args = ["done=?", "updated=?"], [done, now]
            if name: sets.append("name=?"); args.append(name)
            cur = c.execute("UPDATE challenge_members SET " + ",".join(sets) + " WHERE code=? AND user_id=?", (*args, code, uid))
            return self.send(200 if cur.rowcount else 404, {"ok": bool(cur.rowcount)})
        if p == "/api/challenge/leave":
            if r["owner_id"] == uid:  # the creator ends it for everyone
                c.execute("DELETE FROM challenge_members WHERE code=?", (code,)); c.execute("DELETE FROM challenges WHERE code=?", (code,))
            else: c.execute("DELETE FROM challenge_members WHERE code=? AND user_id=?", (code, uid))
            return self.send(200, {"ok": True})
        return self.send(404, {"error": "not_found"})

    # ---------------- 8.6.0: Web Push reminders (no account needed; a per-device id+secret) ----------------
    def push_route(self, c, p, m):
        if not webpush.ready(): return self.send(404, {"error": "push_disabled"})
        if p == "/api/push/key" and m == "GET":
            return self.send(200, {"publicKey": webpush.public_key()})
        if m != "POST": return self.send(405, {"error": "method"})
        if limited("push:" + self.ip(), 60, 3600): return self.send(429, {"error": "rate_limited"})
        b = self.body(); now = int(time.time())
        if p == "/api/push/subscribe":
            sub = b.get("subscription") or {}; ep = str(sub.get("endpoint", "")); keys = sub.get("keys") or {}
            p256 = str(keys.get("p256dh", "")); au = str(keys.get("auth", ""))
            if not webpush.endpoint_ok(ep) or not re.match(r"^[A-Za-z0-9_-]{80,100}$", p256) or not re.match(r"^[A-Za-z0-9_-]{16,32}$", au):
                return self.send(400, {"error": "bad_subscription"})
            kinds = clean_kinds(b.get("kinds")); state = clean_state(b.get("state"))
            if c.execute("SELECT COUNT(*) FROM push_subs").fetchone()[0] > 50000: return self.send(507, {"error": "full"})
            sid = secrets.token_urlsafe(12); sec = secrets.token_urlsafe(24); sh = hashlib.sha256(sec.encode()).hexdigest()
            old = c.execute("SELECT id FROM push_subs WHERE endpoint=?", (ep,)).fetchone()
            if old:
                sid = old["id"]
                c.execute("UPDATE push_subs SET secret_hash=?, p256dh=?, auth=?, kinds=?, state=?, updated=?, fails=0, ip=? WHERE id=?",
                          (sh, p256, au, json.dumps(kinds), json.dumps(state), now, self.ip(), sid))
            else:
                c.execute("INSERT INTO push_subs(id,secret_hash,endpoint,p256dh,auth,kinds,state,created,updated,ip) VALUES(?,?,?,?,?,?,?,?,?,?)",
                          (sid, sh, ep, p256, au, json.dumps(kinds), json.dumps(state), now, now, self.ip()))
            return self.send(200, {"id": sid, "secret": sec})
        sid = str(b.get("id", "")); sec = str(b.get("secret", ""))
        r = c.execute("SELECT * FROM push_subs WHERE id=?", (sid,)).fetchone()
        if not r: return self.send(404, {"error": "not_found"})
        if not hmac.compare_digest(r["secret_hash"], hashlib.sha256(sec.encode()).hexdigest()): return self.send(403, {"error": "forbidden"})
        if p == "/api/push/update":
            kinds = clean_kinds(b.get("kinds")) if "kinds" in b else json.loads(r["kinds"] or "{}")
            st = json.loads(r["state"] or "{}")
            if "state" in b:
                ns = clean_state(b.get("state")); ns["sent"] = st.get("sent", {}); st = ns
            c.execute("UPDATE push_subs SET kinds=?, state=?, updated=? WHERE id=?", (json.dumps(kinds), json.dumps(st), now, sid))
            return self.send(200, {"ok": True})
        if p == "/api/push/unsubscribe":
            c.execute("DELETE FROM push_subs WHERE id=?", (sid,)); return self.send(200, {"ok": True})
        if p == "/api/push/test":
            if limited("pushtest:" + sid, 6, 3600): return self.send(429, {"error": "rate_limited"})
            code = webpush.send(dict(r), {"kind": "test", "title": "پیوسته · آزمایش اعلان", "body": "اعلان‌ها از سرور هم می‌رسند. 🌿", "tag": "pv-test"})
            if code in (404, 410): c.execute("DELETE FROM push_subs WHERE id=?", (sid,)); return self.send(410, {"error": "gone"})
            return self.send(200 if 200 <= code < 300 else 502, {"ok": 200 <= code < 300, "status": code})
        return self.send(404, {"error": "not_found"})

HM_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
KIND_NAMES = ("routine", "check", "method")
RR_KEY = re.compile(r"^c:[\w-]{1,80}:(\d|h:[\w-]{1,80})$")  # r19
ID_RE = re.compile(r"^[\w-]{1,80}$")
DAY_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
def clean_kinds(k):
    out = {}
    if not isinstance(k, dict): return out
    for n in KIND_NAMES:
        v = k.get(n)
        if isinstance(v, dict) and HM_RE.match(str(v.get("time", ""))):
            out[n] = {"on": bool(v.get("on")), "time": str(v["time"])}
    # 8.6.11 (r19): custom per-routine / per-step reminders; sent only on the listed days
    rr = k.get("rr")
    if isinstance(rr, list):
        lst = []
        for e in rr[:40]:
            if not isinstance(e, dict): continue
            key = str(e.get("k", "")); t = str(e.get("t", "")); rid = str(e.get("rid", "")); h = str(e.get("h", "") or "")
            if not RR_KEY.match(key) or not HM_RE.match(t) or not ID_RE.match(rid) or (h and not ID_RE.match(h)): continue
            days = [d for d in (e.get("days") or [])[:31] if isinstance(d, str) and DAY_RE.match(d)]
            if not days: continue
            lst.append({"k": key, "t": t, "title": str(e.get("title", ""))[:80] or "پیوسته", "body": str(e.get("body", ""))[:200], "rid": rid, "h": h, "mini": bool(e.get("mini")), "days": days})
        if lst: out["rr"] = lst
    return out
def clean_state(st):
    if not isinstance(st, dict): return {}
    d = str(st.get("date", ""))[:10]; done = st.get("done") if isinstance(st.get("done"), dict) else {}
    out = {"date": d if re.match(r"^\d{4}-\d{2}-\d{2}$", d) else "", "done": {n: bool(done.get(n)) for n in KIND_NAMES}}
    rr = done.get("rr")
    if isinstance(rr, dict): out["done"]["rr"] = {str(k)[:200]: bool(v) for k, v in list(rr.items())[:60] if RR_KEY.match(str(k))}
    return out

TEXTS = {
    "routine": ("پیوسته · وقت قدم امروز", "کارهای امروزت منتظرند؛ حتی نسخهٔ کوچکش کافی است."),
    "check": ("بازدید درون", "چند لحظه به خودت سر بزن: حال، انرژی و بدنت چطور است؟"),
    "method": ("روش پیشنهادی امروز", "یک تمرین کوتاه خودشناسی منتظر توست."),
}
TEHRAN = 12600  # UTC+3:30 (Iran has no DST since 2022)
WINDOW_MIN = 45
def scheduler():
    while True:
        try: tick_reminders()
        except Exception:
            import traceback; traceback.print_exc()
        time.sleep(30)
def tick_reminders(now=None):
    now = now or time.time(); t = time.gmtime(now + TEHRAN); day = time.strftime("%Y-%m-%d", t); nm = t.tm_hour * 60 + t.tm_min
    with conn() as c:
        rows = c.execute("SELECT * FROM push_subs").fetchall()
    for r in rows:
        try: kinds = json.loads(r["kinds"] or "{}"); st = json.loads(r["state"] or "{}")
        except Exception: continue
        sent = st.get("sent") or {}; due = []
        for n in KIND_NAMES:
            k = kinds.get(n)
            if not k or not k.get("on"): continue
            hh, mm = map(int, k["time"].split(":")); tm = hh * 60 + mm
            if not (tm <= nm < tm + WINDOW_MIN) or sent.get(n) == day: continue
            if st.get("date") == day and (st.get("done") or {}).get(n): continue
            due.append(n)
        msgs = [(n, {"kind": n, "title": TEXTS[n][0], "body": TEXTS[n][1], "tag": "pv-" + n}) for n in due]
        # 8.6.11 (r19): custom reminders (per routine / per step), only on the days the app listed
        rdone = (st.get("done") or {}).get("rr") or {} if st.get("date") == day else {}
        for e in (kinds.get("rr") or []):
            try:
                if day not in e.get("days", []): continue
                hh, mm = map(int, e["t"].split(":")); tm = hh * 60 + mm
                sk = "c|" + e["k"]
                if not (tm <= nm < tm + WINDOW_MIN) or sent.get(sk) == day or rdone.get(e["k"]): continue
                msgs.append((sk, {"kind": "routine", "title": e.get("title") or "پیوسته", "body": e.get("body") or "وقتش رسید؛ یک قدم کوچک کافی است.", "tag": "pv-" + e["k"].replace(":", "-"), "rid": e["rid"], "h": e.get("h", ""), "mini": bool(e.get("mini")), "day": day}))
            except Exception: continue
        for n, payload in msgs:
            code = webpush.send(dict(r), payload)
            with conn() as c:
                if code in (404, 410):
                    c.execute("DELETE FROM push_subs WHERE id=?", (r["id"],)); break
                if 200 <= code < 300:
                    sent[n] = day; st["sent"] = sent
                    c.execute("UPDATE push_subs SET state=?, last_ok=?, fails=0 WHERE id=?", (json.dumps(st), int(now), r["id"]))
                else:
                    c.execute("UPDATE push_subs SET fails=fails+1 WHERE id=?", (r["id"],))
                    c.execute("DELETE FROM push_subs WHERE id=? AND fails>40", (r["id"],))

import webpush
webpush.configure(CFG, BASE)

if __name__ == "__main__":
    if webpush.ready(): threading.Thread(target=scheduler, daemon=True).start()
    ThreadingHTTPServer(("127.0.0.1", int(CFG["PORT"])), H).serve_forever()
