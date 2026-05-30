/**
 * AutoGlow Services - PWA Service Worker
 * Handcrafted offline-first daemon; caches static files, intercepts fetch streams, and supports offline fallbacks.
 */

const CACHE_NAME = "autoglow-core-v1";
const RUNTIME_CACHE = "autoglow-runtime-v1";

// Asset shell list precached during installation
const PRECACHE_ASSETS = [
  "/offline",
  "/next.svg",
  "/globe.svg",
  "/window.svg"
];

// Install Event: Cache core static assets and activate immediately
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[PWA Service Worker] Precaching static core app shell...");
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => {
      return self.skipWaiting();
    })
  );
});

// Activate Event: Clear obsolete cache shards and claim client sessions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME && cache !== RUNTIME_CACHE) {
            console.log("[PWA Service Worker] Flushing obsolete cache:", cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Fetch Event: Implement caching strategies matching asset classes
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Ignore cross-origin API hooks, safe sandbox calls, and firestore snapshots
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname.includes("/firestore")
  ) {
    return;
  }

  // 1. App Shell Route Navigation Request (Network-First, Fallback to Cache, Fail to Offline)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Clone and cache the newly fetched route shell
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, clone);
          });
          return response;
        })
        .catch(() => {
          // Network failed: attempt to retrieve cached page shell
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) return cachedResponse;
            // Both network & cache failed: render custom offline interface
            return caches.match("/offline") as Promise<Response>;
          });
        })
    );
    return;
  }

  // 2. Static CSS, JS, Image and Font Assets (Cache-First, Fallback to Network)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request).then((response) => {
        // Cache valid static responses dynamically
        if (response.status === 200) {
          const clone = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => {
            cache.put(request, clone);
          });
        }
        return response;
      });
    })
  );
});

// SkipWaiting support via messaging
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
