// Retire the previous counter for returning visitors.
self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([
    caches.delete("homepage-views-v1"),
    self.registration.unregister()
  ]));
});
