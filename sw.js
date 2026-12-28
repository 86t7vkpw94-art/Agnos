// Önce ağ, olmazsa önbellek: güncelleme hemen gelir, internetsiz de açılır.
const C = "agnos-20";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim()).then(() => clients.matchAll({ type: "window" })).then(L => Promise.all(L.map(c => { const u = new URL(c.url); if (/\/(el|eski)\//.test(u.pathname) || u.searchParams.get("s") === "20") return; u.searchParams.set("s", "20"); return c.navigate(u.href).catch(() => {}); })))));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin || e.request.url.includes("surum.txt")) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request)));
});
