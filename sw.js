// U-Verse Service Worker: Oberfläche offline verfügbar, Katalog immer frisch, APKs nie im Cache.
const CACHE = "uverse-shell-v3";
const SHELL = ["./", "index.html", "config.js", "catalog.js", "icon.png", "icon-192.png", "manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.endsWith(".apk")) return;
  // Netz zuerst, bei Offline der Cache
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && !u.pathname.endsWith("catalog.json")) { const cl = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cl)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
