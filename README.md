# Peyvaste — Routines & Habit Tracker

**Peyvaste** (پیوسته, "continuous") is a Persian, right-to-left progressive web app for daily routines and habit tracking. It works offline after the first load and keeps personal data on the user's device. An optional sync API (Python standard library + SQLite) adds accounts, cross-device sync, buddy codes and web push reminders.

**Live demo:** https://peyvaste.moeid.net/

![Peyvaste daily dashboard](docs/screenshot.webp)

## Features

- Multiple active routines, a library of ready-made templates, and easy/normal/hard modes
- Daily tasks, mood check-in, focus timer and a "gentle return" mode
- Solar Hijri calendar, history, streaks, weekly insights and a growth garden
- Several visual themes (Aurora, day/night, cinematic), font and size controls
- JSON backup and restore, printable reports
- Installable PWA with offline support via a service worker
- Optional sync server: username/password accounts, buddy sharing, task images and web push

## Stack

- Frontend: HTML, CSS, vanilla JavaScript, Service Worker, `localStorage`, local Lottie-style animations
- Optional backend (`server/`): Python 3 standard library, SQLite, Web Push (`cryptography`)

## Run locally

Frontend:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Optional sync API:

```bash
cd server
python3 server.py
# listens on http://127.0.0.1:8790
```

Server settings are read from an optional `server/config.json` (see `server/config.example.json`). Donation links and Android download links are left blank in this repository.

See `README.fa.md` for the original Persian notes.

## License

© Honetix Studio. All rights reserved. Published for portfolio viewing.
