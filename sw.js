/* Simple offline cache: pre-cache the whole demo on first load, serve cache-first.
   Bump CACHE when files change so booth devices pick up the update. */
const CACHE = "demohub-v1.18";
const FILES = ["./", "index.html", "patroli.html", "patroli-qr.html", "demo.html", "real.html", "js/gas-mock.js", "js/real.js", "js/admin.js", "feedback.html", "images/ecooils-mentari-logo.png", "keepsake.html", "scan.html", "demo-qr.html", "css/style.css", "css/patroli.css", "css/demos.css",
  "js/i18n.js", "js/mocks.js", "js/tour.js", "js/app.js", "js/patroli.js", "js/demos.js", "js/scan.js", "js/sync.js", "vendor/qrcode.js", "vendor/jsQR.js", "watch.html", "css/watch.css", "js/watch.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
/* the recordings are cached too (offline booth); one failing does not stop the install */
const VIDEOS = ["uauc", "gate", "walk", "track", "disc", "evr", "driver", "induct", "simops", "patrol"].map(a => "videos/" + a + ".webm");
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES).then(() => Promise.allSettled(VIDEOS.map(v => c.add(v))))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return; /* live relay (ntfy) bypasses the cache */
  /* pages, scripts and styles: network first (so updates show at once online), cache as the offline fallback; videos stay cache first */
  if (!/\.(webm|mp4)$/.test(new URL(e.request.url).pathname) && !e.request.headers.has("range")) {
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    if (hit) return e.request.headers.has("range") ? slice(hit, e.request.headers.get("range")) : hit;
    return fetch(e.request).catch(() => e.request.mode === "navigate" ? caches.match("index.html") : Response.error());
  }));
});
/* video players ask for byte ranges: answer them from the cached copy */
async function slice(res, range) {
  const buf = await res.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : buf.byteLength - 1;
  if (!m[1] && m[2]) { a = Math.max(0, buf.byteLength - +m[2]); b = buf.byteLength - 1; }
  b = Math.min(b, buf.byteLength - 1);
  if (a > b) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + buf.byteLength } });
  return new Response(buf.slice(a, b + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "video/webm", "Accept-Ranges": "bytes",
    "Content-Length": String(b - a + 1), "Content-Range": "bytes " + a + "-" + b + "/" + buf.byteLength } });
}
