const CACHE = "oc-shell-v1";
const SHELL = ["/manifest.webmanifest", "/icons/icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.pathname.startsWith("/api"))
    return; // never cache API or pages
  e.respondWith(
    caches.match(e.request).then((hit) => hit ?? fetch(e.request)));
});