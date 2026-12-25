const CACHE_NAME = "inte-cloud-app-shell-v1";
const SHELL_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./src/app.js",
  "./src/cloud-manifest.js",
];
const SHELL_URLS = new Set(
  SHELL_FILES.map((file) => new URL(file, self.registration.scope).href),
);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith("inte-cloud-app-shell-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key)))
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && SHELL_URLS.has(url.href)) {
        await (await caches.open(CACHE_NAME)).put(request, response.clone());
      }
      return response;
    } catch {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        const shell = await caches.match(new URL("./index.html", self.registration.scope).href);
        if (shell) return shell;
      }
      return new Response("Offline. Cloud status requires a live connection to the Cloud of Record.", {
        status: 503,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      });
    }
  })());
});
