// Registers public/sw.js, which shows /offline.html when a page can't load
// because there is no connection. It caches nothing else (see public/sw.js).
//
// Wired up with one line in src/main.tsx:   import "./lib/offline";
//
// Production only: in dev a worker would get in the way of Vite's HMR.
// To switch it off for good, replace the body below with the unregister
// snippet at the bottom, deploy once, then delete public/sw.js.

const ENABLED = true;

if (import.meta.env.PROD && ENABLED && typeof window !== "undefined" && "serviceWorker" in navigator) {
  // after load, so it never competes with the first paint
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      /* no worker = no offline page; the site works the same */
    });
  });
}

// Unregister snippet (kill switch):
// navigator.serviceWorker?.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));

export {};
