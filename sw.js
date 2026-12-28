// Dosyalar sürümle birlikte saklanır ve telefondan açılır; yalnız ana sayfa ağa bakar, ağ yavaşsa saklanan açılır. Her yayında C değişir.
const C = "agnos-22", ILK = ["style.css?v=22", "acilis.js?v=22", "app.js?v=22", "sohbet.js?v=22", "ekler.js?v=22", "alisveris.js?v=22", "cekirdek.js?v=22", "veri.js", "modules.js", "foto.js", "character/agnos-char.js"];
const koy = async (k, r) => { if (r.ok) { const c = r.clone(); await (await caches.open(C)).put(k, c); } return r; };
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(Promise.all([...ILK, "./"].map(u => fetch(u, { cache: "no-cache" }).then(r => koy(u, r)).catch(() => {})))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim()).then(() => clients.matchAll({ type: "window" })).then(L => Promise.all(L.map(c => { const u = new URL(c.url); if (/\/(el|eski)\//.test(u.pathname) || u.searchParams.get("s") === "22") return; u.searchParams.set("s", "22"); return c.navigate(u.href).catch(() => {}); })))));
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url); if (q.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith("surum.txt")) return;
  if (q.mode === "navigate") { u.search = ""; const k = u.href; return e.respondWith((async () => { const ag = fetch(k, { cache: "no-cache" }).then(r => koy(k, r)); ag.catch(() => {}); const s = await (await caches.open(C)).match(k); return s ? Promise.race([ag, new Promise(o => setTimeout(() => o(s.clone()), 1500))]).catch(() => s.clone()) : ag; })()); }
  e.respondWith(caches.open(C).then(c => c.match(q)).then(s => s || fetch(q, { cache: "no-cache" }).then(r => koy(q, r))));
});
