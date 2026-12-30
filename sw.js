// Dosyalar sürümle birlikte saklanır ve telefondan açılır; yalnız ana sayfa ağa bakar, ağ yavaşsa saklanan açılır. Her yayında C değişir.
const C = "agnos-25", ILK = ["style.css?v=25", "acilis.js?v=25", "app.js?v=25", "sohbet.js?v=25", "ekler.js?v=25", "alisveris.js?v=25", "menu.js?v=25", "bicim.js?v=25", "flort.js?v=25", "cekirdek.js?v=25", "veri.js", "modules.js", "foto.js", "character/agnos-char.js"];
const koy = async (k, r) => { if (r.ok) { const c = r.clone(); await (await caches.open(C)).put(k, c); } return r; };
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(Promise.all([...ILK, "./"].map(u => fetch(u, { cache: "no-cache" }).then(r => koy(u, r)).catch(() => {})))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("surum.txt")) return;
  if (q.mode === "navigate") { u.search = ""; const k = u.href; return e.respondWith((async () => { const ag = fetch(k, { cache: "no-cache" }).then(r => koy(k, r)); ag.catch(() => {}); const s = await (await caches.open(C)).match(k); return s ? Promise.race([ag, new Promise(o => setTimeout(() => o(s.clone()), 1500))]).catch(() => s.clone()) : ag; })()); }
  e.respondWith(caches.open(C).then(c => c.match(q)).then(s => s || fetch(q, { cache: "no-cache" }).then(r => koy(q, r))));
});
