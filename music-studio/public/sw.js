// Offline dəstək: interfeys faylları keşlənir, AI sorğuları (/api) həmişə şəbəkədən gedir.
const CACHE = "mizrab-v1";
const ASSETS = ["/", "/index.html", "/css/app.css", "/js/app.js", "/js/db.js", "/js/audio.js", "/js/cd.js", "/js/zip.js",
  "/js/mp3-worker.js", "/vendor/lame.min.js", "/manifest.webmanifest", "/icons/icon.svg", "/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  // Şəbəkə birinci (yeniləmələr dərhal görünsün), offline olduqda keş
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match("/index.html")))
  );
});
