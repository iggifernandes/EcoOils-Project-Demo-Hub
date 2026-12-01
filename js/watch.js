/* Watch it happen: self-playing recordings of each app being filled in (sample data only).
   watch.html?app=<id> loops one app; watch.html?all=1 plays every app in turn, for a monitor. */
const N = (en, id, ms) => [en, id || en, ms || id || en];
const LIST = [
  { id: "uauc", name: N("UA/UC Reporting", "Pelaporan UA/UC"), demo: "demo.html?app=uauc" },
  { id: "gate", name: N("Gate Pass", "Gate Pass", "Pas Pintu Masuk"), demo: "demo.html?app=gate" },
  { id: "walk", name: N("Walkthrough"), demo: "demo.html?app=walk" },
  { id: "track", name: N("HSSE Tracker"), demo: "demo.html?app=track", sample: true },
  { id: "disc", name: N("Disciplinary Record", "Catatan Disiplin", "Rekod Disiplin") },
  { id: "evr", name: N("Equipment & Vehicle Register", "Register Alat Berat & Kendaraan", "Daftar Peralatan & Kenderaan") },
  { id: "driver", name: N("Driver's Log", "Log Pengemudi", "Log Pemandu"), demo: "demo.html?app=driver" },
  { id: "induct", name: N("Site Induction", "Induksi Tapak"), demo: "https://iggifernandes.github.io/EcoOils-Project-Site-Induction-Sei-Mangkei/?vip=1" },
  { id: "simops", name: N("SIMOPS Meeting", "Rapat SIMOPS", "Mesyuarat SIMOPS") },
  { id: "patrol", name: N("Security Patrol", "Patroli Keamanan", "Rondaan Keselamatan"), demo: "patroli.html" }
];
const W = {
  prev: N("◀ Previous", "◀ Sebelumnya", "◀ Sebelum"), next: N("Next ▶", "Lanjut ▶", "Seterusnya ▶"),
  all: N("▶ Play all", "▶ Putar semua", "▶ Main semua"), one: N("Repeat this one", "Ulangi yang ini", "Ulang yang ini"),
  full: N("Full screen", "Layar penuh", "Skrin penuh"), tryIt: N("Try it yourself", "Coba sendiri", "Cuba sendiri"),
  note: N("Recording of the real app screens with sample data. Nothing here reaches the live records. Captions are in English.",
    "Rekaman layar aplikasi asli dengan data contoh. Tidak ada yang masuk ke catatan sebenarnya. Teks dalam bahasa Inggris.",
    "Rakaman skrin aplikasi sebenar dengan data sampel. Tiada apa-apa masuk ke rekod sebenar. Kapsyen dalam bahasa Inggeris."),
  sample: N("SAMPLE VERSION: the live HSSE Tracker is private. These screens and figures are examples. Captions are in English.",
    "VERSI CONTOH: HSSE Tracker asli bersifat privat. Layar dan angka ini hanya contoh. Teks dalam bahasa Inggris.",
    "VERSI SAMPEL: HSSE Tracker sebenar adalah persendirian. Skrin dan angka ini contoh sahaja. Kapsyen dalam bahasa Inggeris.")
};
const $ = s => document.querySelector(s);
const q = new URLSearchParams(location.search);
let all = q.get("all") === "1";
let i = Math.max(0, LIST.findIndex(a => a.id === q.get("app")));
let speed = Number(localStorage.getItem("demohub.speed125")) || 1.25;   /* 1.25× default (new key: older saved speeds are ignored) */
const v = $("#v");

function paint() {
  const a = LIST[i], p = x => I18N.pick(x);
  document.documentElement.lang = I18N.lang;
  $("#title").textContent = p(a.name);
  $("#list").innerHTML = LIST.map((x, k) => `<button data-k="${k}" aria-current="${k === i}">${p(x.name).replace(/&/g, "&amp;")}</button>`).join("");
  const cur = $("#list [aria-current=true]"); $("#list").scrollLeft = cur.offsetLeft - $("#list").clientWidth / 2;
  $("#prev").textContent = p(W.prev); $("#next").textContent = p(W.next); $("#full").textContent = p(W.full);
  $("#all").textContent = p(all ? W.one : W.all); $("#note").textContent = p(a.sample ? W.sample : W.note);
  const t = $("#try"); t.hidden = !a.demo; t.style.display = a.demo ? "" : "none"; if (a.demo) t.href = a.demo; t.textContent = p(W.tryIt);
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === I18N.lang));
  document.querySelectorAll("#speed button").forEach(b => b.setAttribute("aria-pressed", Number(b.dataset.s) === speed));
}
function load(k) {
  i = (k + LIST.length) % LIST.length;
  v.loop = !all; v.src = `videos/${LIST[i].id}.webm`;
  v.defaultPlaybackRate = speed; v.playbackRate = speed;
  v.play().catch(() => {});
  history.replaceState(null, "", `watch.html?app=${LIST[i].id}${all ? "&all=1" : ""}`);
  paint();
}
/* keep the monitor awake while the demos play */
let lock = null;
async function awake() { try { if (!lock && navigator.wakeLock && !document.hidden) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } } catch (e) {} }
v.addEventListener("playing", awake);
document.addEventListener("visibilitychange", () => { if (!document.hidden && !v.paused) awake(); });
v.addEventListener("ended", () => { if (all) load(i + 1); });

document.addEventListener("click", e => {
  const l = e.target.closest(".lang button"); if (l) { I18N.set(l.dataset.l); paint(); }
  const k = e.target.closest("#list button"); if (k) load(Number(k.dataset.k));
  const s = e.target.closest("#speed button"); if (s) { speed = Number(s.dataset.s); localStorage.setItem("demohub.speed125", speed); v.defaultPlaybackRate = speed; v.playbackRate = speed; paint(); }
});
$("#prev").onclick = () => load(i - 1);
$("#next").onclick = () => load(i + 1);
$("#all").onclick = () => { all = !all; v.loop = !all; history.replaceState(null, "", `watch.html?app=${LIST[i].id}${all ? "&all=1" : ""}`); v.play().catch(() => {}); paint(); };
$("#full").onclick = () => { const d = document.documentElement; (d.requestFullscreen || d.webkitRequestFullscreen || (() => {})).call(d); };
/* own controls below the picture, so nothing sits on top of the captions that are part of the video */
const fmt = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
const seek = $("#seek"); let dragging = false;
v.addEventListener("timeupdate", () => { if (!dragging && v.duration) seek.value = Math.round(v.currentTime / v.duration * 1000); $("#tm").textContent = fmt(v.currentTime) + " / " + fmt(v.duration); });
seek.addEventListener("input", () => { dragging = true; if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
seek.addEventListener("change", () => { dragging = false; });
const ppIcon = () => { $("#pp").textContent = v.paused ? "▶" : "⏸"; };
v.addEventListener("play", ppIcon); v.addEventListener("pause", ppIcon);
const toggle = () => { v.paused ? v.play().catch(() => {}) : v.pause(); };
$("#pp").onclick = toggle; v.onclick = toggle;
I18N.set(I18N.lang);
load(i);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
