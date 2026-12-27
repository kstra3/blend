/* Blend Street Espresso: offline fallback only.
 *
 * Caches exactly one file, /offline.html (self-contained, ~40 KB).
 * Page navigations always go to the network; only when the network fails
 * is the offline page shown. Nothing else (JS, CSS, images, API) is
 * intercepted or cached, so deploys show up immediately as before.
 *
 * To change the offline page: edit src/errors/, run
 * `node src/errors/build-pages.mjs`, then bump VERSION below.
 * To remove the worker entirely: see src/lib/offline.ts.
 */
const VERSION = "v1";
const CACHE = `blend-offline-${VERSION}`;
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("blend-offline-") && k !== CACHE).map((k) => caches.delete(k)));
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.mode !== "navigate" || req.method !== "GET") return; // everything else: browser default

  event.respondWith(
    (async () => {
      try {
        const preload = await event.preloadResponse;
        if (preload) return preload;
        return await fetch(req);
      } catch {
        const cached = await caches.match(OFFLINE_URL, { cacheName: CACHE });
        return cached || Response.error();
      }
    })(),
  );
});
