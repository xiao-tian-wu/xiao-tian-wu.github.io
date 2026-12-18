const badge = "https://hits.sh/xiao-tian-wu.github.io.svg?style=flat-square&label=Page%20views&color=31564a&labelColor=616c65";
const key = new URL("views.svg", self.registration.scope).href;

self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const { url, destination } = event.request;
  if (destination !== "image" || (url !== key && url !== key + "?cached")) return;
  event.respondWith(getBadge(url !== key));
});

async function getBadge(cachedOnly) {
  // Hits.sh counts every request. Never contact it on reload or history navigation.
  const cache = await caches.open("homepage-views-v1").catch(() => null);
  if (cachedOnly) return (await cache?.match(key)) || Response.error();
  const response = await fetch(badge, {
    mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store"
  });
  if (cache) await cache.put(key, response.clone()).catch(() => {});
  return response;
}
