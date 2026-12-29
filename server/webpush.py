"""Minimal Web Push sender for the Peyvaste API (RFC 8030 + RFC 8291 aes128gcm + RFC 8292 VAPID).
Only depends on `cryptography` (system package). Keys come from config.json (VAPID_PRIVATE = base64url raw P-256 scalar)."""
import base64, json, os, struct, time, hmac, hashlib, urllib.request, urllib.parse, urllib.error
try:
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.backends import default_backend
    OK = True
except Exception:  # pragma: no cover
    OK = False

_key = None; _pub = ""; _sub = "https://example.com"
ALLOWED = ("fcm.googleapis.com", "android.googleapis.com", "updates.push.services.mozilla.com", "push.services.mozilla.com",
           "web.push.apple.com", "notify.windows.com", "push.apple.com")

def b64u(b): return base64.urlsafe_b64encode(b).rstrip(b"=").decode()
def ub64(s): s = str(s); return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))

def configure(cfg, base):
    global _key, _pub, _sub
    if not OK: return
    raw = cfg.get("VAPID_PRIVATE")
    if not raw: return
    d = int.from_bytes(ub64(raw), "big")
    _key = ec.derive_private_key(d, ec.SECP256R1(), default_backend())
    _pub = b64u(_key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint))
    _sub = cfg.get("VAPID_SUB") or _sub

def ready(): return _key is not None
def public_key(): return _pub

def generate():
    k = ec.generate_private_key(ec.SECP256R1(), default_backend())
    return b64u(k.private_numbers().private_value.to_bytes(32, "big"))

def endpoint_ok(ep):
    try: u = urllib.parse.urlparse(ep)
    except Exception: return False
    if u.scheme != "https" or not u.hostname or len(ep) > 1000: return False
    h = u.hostname.lower()
    return any(h == a or h.endswith("." + a) for a in ALLOWED)

def _hmac(k, m): return hmac.new(k, m, hashlib.sha256).digest()

def encrypt(payload: bytes, p256dh: str, auth: str, salt=None, as_key=None):
    ua_pub = ub64(p256dh); auth_secret = ub64(auth)
    ua = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), ua_pub)
    as_key = as_key or ec.generate_private_key(ec.SECP256R1(), default_backend())
    as_pub = as_key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    shared = as_key.exchange(ec.ECDH(), ua)
    prk_key = _hmac(auth_secret, shared)
    ikm = _hmac(prk_key, b"WebPush: info\x00" + ua_pub + as_pub + b"\x01")
    salt = salt or os.urandom(16)
    prk = _hmac(salt, ikm)
    cek = _hmac(prk, b"Content-Encoding: aes128gcm\x00\x01")[:16]
    nonce = _hmac(prk, b"Content-Encoding: nonce\x00\x01")[:12]
    ct = AESGCM(cek).encrypt(nonce, payload + b"\x02", None)
    return salt + struct.pack("!I", 4096) + bytes([len(as_pub)]) + as_pub + ct

def vapid_header(endpoint):
    u = urllib.parse.urlparse(endpoint); aud = "%s://%s" % (u.scheme, u.netloc)
    head = b64u(json.dumps({"typ": "JWT", "alg": "ES256"}, separators=(",", ":")).encode())
    body = b64u(json.dumps({"aud": aud, "exp": int(time.time()) + 12 * 3600, "sub": _sub}, separators=(",", ":")).encode())
    sig_der = _key.sign((head + "." + body).encode(), ec.ECDSA(hashes.SHA256()))
    r, s = decode_dss_signature(sig_der)
    jwt = head + "." + body + "." + b64u(r.to_bytes(32, "big") + s.to_bytes(32, "big"))
    return "vapid t=%s, k=%s" % (jwt, _pub)

def send(sub, data, ttl=3 * 3600):
    """sub: row with endpoint/p256dh/auth. Returns HTTP status (0 on network error)."""
    if not ready() or not endpoint_ok(sub["endpoint"]): return 0
    body = encrypt(json.dumps(data, ensure_ascii=False).encode(), sub["p256dh"], sub["auth"])
    req = urllib.request.Request(sub["endpoint"], data=body, method="POST", headers={
        "Authorization": vapid_header(sub["endpoint"]), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream",
        "TTL": str(ttl), "Urgency": "normal", "Topic": str(data.get("tag", "pv"))[:32].replace(" ", "-")})
    try:
        with urllib.request.urlopen(req, timeout=15) as r: return r.status
    except urllib.error.HTTPError as e: return e.code
    except Exception: return 0
