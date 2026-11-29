// Volna service worker: офлайн-оболочка. Запросы к Supabase не кэшируются.
const V = "volna-0.2.0";
const SHELL = ["./", "index.html", "style.css", "app.js", "data.js", "config.js", "manifest.webmanifest",
  "assets/icon.svg", "assets/icon-192.png", "assets/sounds/send.mp3", "assets/sounds/receive.mp3"];

self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname.endsWith("supabase.co")) return;
  // свои файлы: сначала сеть, при офлайне — кэш; ассеты (стикеры, звуки) — сначала кэш
  const asset = u.origin === location.origin && u.pathname.includes("/assets/");
  e.respondWith(
    asset
      ? caches.match(e.request).then((r) => r || fetch(e.request).then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put(e.request, cp)); return res; }))
      : fetch(e.request).then((res) => { if (u.origin === location.origin) { const cp = res.clone(); caches.open(V).then((c) => c.put(e.request, cp)); } return res; }).catch(() => caches.match(e.request))
  );
});
