// Network first, so updates arrive as soon as she opens the app online.
// Falls back to the saved copy when offline.
const CACHE = "coastal-tiles-v3";
const FILES = [
  "./", "styles.css", "game.js", "app.js", "manifest.webmanifest",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  "tiles/beach-ball.svg",
  "tiles/bucket.svg",
  "tiles/chair.svg",
  "tiles/crab.svg",
  "tiles/flip-flops.svg",
  "tiles/jellyfish.svg",
  "tiles/lighthouse.svg",
  "tiles/octopus.svg",
  "tiles/palm-tree.svg",
  "tiles/sailboat.svg",
  "tiles/shell.svg",
  "tiles/starfish.svg",
  "tiles/umbrella.svg",
  "tiles/waves.svg",
  "tiles/whale.svg",
  "buttons/arrow.svg",
  "buttons/hand.svg",
  "buttons/home.svg",
  "buttons/star.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("coastal-tiles-") && k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
        }
        return response;
      })
      .catch(async () => (await caches.match(request)) || Response.error())
  );
});
