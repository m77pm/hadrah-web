// هدره — service worker: app-shell cache for installability + fast loads.
// API/realtime traffic is never cached. Public media already seen is
// cached separately so statuses/reels/chat media can render offline.
const CACHE = "hadrah-shell-v1.2.39"; // bump with every release so old shell is dropped
const MEDIA_CACHE = "hadrah-media-v1";
const SHELL = [
  ".",
  "index.html",
  "css/app.css",
  "js/vendor/supabase.js",
  "js/dist/app.js",
  "js/dist/reels.js",
  "js/dist/calls.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== MEDIA_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.open(MEDIA_CACHE).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  const isMedia = url.origin !== self.location.origin &&
    /\/storage\/v1\/object\/public\//.test(url.pathname) &&
    ["image", "video", "audio"].includes(e.request.destination);
  if (isMedia) {
    e.respondWith((async () => {
      const cache = await caches.open(MEDIA_CACHE);
      const cached = await cache.match(e.request.url);
      if (cached) return cached;
      const res = await fetch(e.request);
      if (res.ok && !e.request.headers.has("range")) {
        const len = Number(res.headers.get("content-length") || 0);
        if (!len || len <= 24 * 1024 * 1024)
          cache.put(e.request.url, res.clone()).catch(() => {});
      }
      return res;
    })());
    return;
  }
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
