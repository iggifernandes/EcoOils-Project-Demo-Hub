# EcoOils Demo Hub

Booth demo (v1.5) for the 2 Dec 2026 visit: a launcher for the digital HSSE processes (each app opens on Iggy's own login), with a take-a-tour fallback using mock screens, and a working **Patroli demo** (optional mini-tour of the live Security Patrol). Plain HTML/CSS/JS, no backend, no API, no tracking, no passwords. **All data is fictional sample data.**

## Publish it (steps for Iggy)
1. On GitHub create a new **public** repo named `EcoOils-Project-Demo-Hub` (empty, no README).
2. Give Claude push access to that repo, then ask Claude to push `main` from `/home/claude/work/demo_hub`. (Or add the remote yourself and `git push -u origin main`.)
3. Repo Settings > Pages > Source: **Deploy from a branch** > Branch `main`, folder `/ (root)` > Save.
4. After about a minute open: https://iggifernandes.github.io/EcoOils-Project-Demo-Hub/
5. Open it once online on each booth device; it then works offline.

Locally: run `python3 -m http.server` in this folder and browse to http://localhost:8000/ (the service worker and camera need https or localhost).

## v1.5: interactive sample-data demos (no login, no real data)
* `demo.html?app=uauc|gate|driver|track|walk` (`js/demos.js`, `css/demos.css`): UA/UC report, Material Gate Pass (request, HSSE approve, QR, gate scan), Driver's pre-use checklist and trip log, HSSE Tracker dashboard, Walkthrough before/after close-out and pictorial report. Each takes about 1 minute.
* Reset: **Reset demo** button, or automatic after 60 s idle (returns to the Hub attract screen). Everything is stored in the browser only.
* **Live-app links are hidden by default** so visitors cannot reach real data. Use the **Admin** link at the bottom of the hub (see v1.14); `?staff=1` no longer works.

## What is inside
* `index.html` – home: 9 app tiles (Take a tour / Open live app), Live / Testing / Coming soon register with summary, EN / ID / MS toggle, version top right above the toggle, "DEMO – sample data" ribbon.
* `js/mocks.js` – the 9 tours (mock screens + 5 steps each, charts in inline SVG). `js/tour.js` – the tiny tour engine (spotlight, next/back/skip, arrow keys, Esc).
* `patroli.html` – Patroli: Guard tab (6 checkpoint buttons simulate a QR scan, optional camera scan), Supervisor tab (plant schematic, timeline, compliance %). `patroli-qr.html` – printable QR codes for the 6 checkpoints (`EOP-DEMO-CP1` to `CP6`).
* `vendor/qrcode.js` (MIT, qrcode-generator) and Jost (OFL, embedded as base64 in `css/style.css`) are vendored, so nothing loads from a CDN.
* `sw.js` – offline cache. **When you change any file, bump `CACHE` in `sw.js`** (and `VERSION` in `js/app.js` / `PV` in `js/patroli.js`; now v1.3).

## v1.9 – Watch it happen + app shortcut
• Every app tile has **Watch demo** (`watch.html?app=<id>`); Security Patrol has it on its register row. **Play all demos** (`watch.html?all=1`) loops all ten for a monitor, with 1× / 1.5× / 2× and full screen. The screen is kept awake while playing.
• The recordings in `videos/` are the real app screens with a stand-in backend and invented sample data (the HSSE Tracker one is the sample dashboard). Nothing reaches live records. Do not add recordings that show real people, ID cards or number plates: this repo is public.
• App shortcut: the hub is installable (`manifest.webmanifest`). Chrome / Edge on a computer: **Install app** button. Android Chrome: **Install app** button or menu > Add to Home screen.

## Reset
* Hub: after 60 s without touch it closes any tour, returns to the top and shows the "Tap to start" animation. Tap to continue. Add `#attract` to the URL to preview it.
* Patroli: **Reset demo** button, or automatic reset after 60 s idle. State is kept in the browser's localStorage only. Clear site data to wipe everything.

## The register (30 digital HSSE processes)
The page groups Iggy's register into Live (18, 60%), Testing phase (4, 13.3%) and Coming soon (8, 26.7%). It is the `REGISTER` array in `js/app.js`: edit `status` ("live" / "testing" / "soon"), set or remove `repo`, or add `show:false` to hide an entry. Counts and percentages update automatically. Coming soon entries never get a link. Contractor Go/No-Go shows "link to come". Security Patrol is Live and also offers an optional, clearly labelled Demo mini-tour (`patroli.html`).

## Swap tile URLs
Edit the `URLS` object at the top of `js/app.js`. Links follow `https://iggifernandes.github.io/EcoOils-Project-<repo>/`. Test every link (and your login) before the demo. Tour captions and tile texts live in `js/app.js` and `js/mocks.js` as `[en, id, ms]` arrays.

## Camera scan (Patroli)
Uses `BarcodeDetector` + `getUserMedia` (Chrome / Edge on Android and desktop; needs https or localhost). Not available on iOS Safari: the numbered buttons are the fallback. Print `patroli-qr.html` and place the codes near the tablet.

## Booth checklist
* Open the Pages URL once on every device while online; confirm it loads again in airplane mode.
* Browser full-screen / kiosk mode (Chrome: `--kiosk`; tablets: pinned/guided access).
* Disable sleep and auto-lock; screen brightness high; charger connected.
* Test every "Open live app" link; if one is not ready, point it elsewhere in `URLS`.
* Print `patroli-qr.html` (6 codes) and test one camera scan.
* Language toggle set to the audience (EN / ID / MS); tap Reset demo before the first visitor.

## v1.6 – Scan to try
• `scan.html` (button on the hub hero): the tablet camera reads a printed QR and opens the matching sample-data demo. Decoding runs on the device (vendored jsQR), nothing is sent anywhere.
• Recognised codes: Patroli checkpoints (`EOP-DEMO-CP1…6` → patrol demo, checkpoint scanned), the live-app QR codes from the banners (opens that app's demo or tour), and demo links from `demo-qr.html`.
• `demo-qr.html`: print-ready sheet of 8 demo QR cards (matte, laminate). Visitors can also scan them with their own phone.
• Can't scan? Pick-a-demo buttons sit beside the camera. 60 s idle returns to the attract screen.
• `index.html?tour=<id>` opens a guided tour directly; `patroli.html?scan=N` scans checkpoint N.

## v1.8 – Site Induction VIP link
• The Site Induction tile has a yellow button that opens the live induction app with `?vip=1`: no PIN, every page can be skimmed with Next/Back, the videos are hidden, and a watermarked DEMO certificate (no QR, nothing recorded) is issued after an optional name. Needs internet (not cached offline). Add `#vip` or `?vip=1` to the induction address to use it anywhere.

## v1.10 – Watch it happen
• Default speed is 1.25× (buttons 0.75× / 1× / 1.25× / 1.5× / 2×; earlier saved speeds are ignored).
• The player's own control bar was covering the captions that are part of the video; it is replaced by a play/pause and seek bar below the picture. Tap the picture to pause.

## v1.11 – Gate Pass paper process, SIMOPS meeting photo
• Gate Pass (interactive demo and tour): Request → HSSE approval → print and sign by hand (requester and HSSE signature boxes on the paper pass, EOSM-HSSE-FM003) → the security guard scans the QR on the paper → released. The paper is not kept at the gate; it goes out with the driver.
• SIMOPS tour has a "Photo of who attended" step with a sample illustration of contractor representatives seated around a meeting table (`images/simops-meeting-sample.svg`, drawn, not a real photo, so no real people).
• The recordings in `videos/` (Watch page) are unchanged: the Gate Pass and SIMOPS recordings still show the earlier flow and the earlier sample photo until they are re-recorded.

## v1.12 – Real Gate Pass in the demo
• "Try the demo" for Gate Pass (and its QR / scan / hub links) now opens the **real Gate Pass app** (`real.html?app=gate`). The page loads the live `index.html` and the live `Code.gs` from the Gate Pass site and runs that backend inside the browser on invented sample data (`js/gas-mock.js`, a browser port of the Gate Pass `dev/mock.js`). It therefore always matches the live version and reaches no real records. Needs internet; nothing is saved (sandboxed frame). Buttons on the yellow bar: **Fill sample** (fills the real form with sample details and sample pictures), **Restart demo**.
• The earlier imitation demo is only used with `demo.html?app=gate&simple=1`. The tour text now follows the real flow: pass with QR, four signatures (driver, IC rep, EcoOils rep, Site Lead), security release.

## v1.13 – Guard release in the real Security Patrol
• `real.html?app=gate` now has two tabs on one shared stand-in: **1 · IC: Gate Pass** (the real Gate Pass app) and **2 · Guard: Patrol** (the real Security Patrol app, already logged in as "Sample Guard"; it loads the live `index.html` and `Code.gs` of the Patrol site). The Patrol backend talks to the Gate Pass stand-in the same way it talks to the real one (`GATEPASS_URL` / `GATEPASS_SECRET` bridge).
• Demo path: **Fill sample** → Next, Next, Submit (pass with QR) → **Attach signed copy** (stands in for scanning the paper with four signatures) → tab 2 → **Gate pass** → open the pass → tick the five checks → **Release vehicle**.
• Both apps are the live versions, so the demo follows any future change automatically. Needs internet. Nothing is saved or sent.

## v1.14 – Admin login
• Live-app links and STAFF mode now need the **Admin** login (link at the very bottom of the Hub). It uses the same PIN service as the Master HSSE Hub (`hub-auth.gs`): the PIN is never in the code, it is set only through "Forgot PIN / set PIN" (a 6-digit code is emailed to the owner account), 5 wrong PINs lock it for 15 minutes, and "Trust this device" keeps a 90-day token that the service re-checks on every page load. `?staff=1` is disabled, so nobody can switch it on from the address bar.
• To make the code go to the work mailbox instead of the Google account that owns the script, set Script Property `ADMIN_EMAIL` and deploy hub-auth.gs v2.3.0 (optional).

## v1.15 – Keepsake card + rating page
• `feedback.html` (EN/ID/MS): 5 stars, what they tried, comment, optional name. It posts to the existing hub-auth feedback action, so answers land in the Google Sheet "EcoOils Hub Feedback" (source "booth-card"; a 1-2 star rating also emails the owner). `?n=<name>` greets a named VIP.
• `keepsake.html`: print sheet of laminate-ready cards (QR to the rating page). Type VIP names (one per line) to print named cards; names are not stored. Print on A4, matte, laminate.
