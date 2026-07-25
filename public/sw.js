// Service worker mínimo, escrito a mano (sin Workbox/Serwist): esta app
// depende de red en vivo para todo lo que importa (voz, GPS, geocoding,
// ruteo peatonal, tiles del mapa), así que no tiene sentido un precache
// agresivo estilo offline-first. Este SW solo cumple los criterios de
// instalabilidad de PWA y cachea el app shell (ícono, manifest, "/") para
// que abrir la app sin señal muestre algo en vez de un error del navegador.
//
// (Se descartó @serwist/next/@serwist/turbopack: al momento de escribir
// esto, ninguno de los dos soporta bien Turbopack, que es el bundler que
// usa este proyecto por defecto en Next.js 16.)

const CACHE_NAME = "invident-shell-v1";
const APP_SHELL = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo intervenimos same-origin GET. Todo lo demás (llamadas a
  // /api/geocode, /api/route, tiles de OpenStreetMap, etc.) siempre debe
  // ir a la red: son datos en vivo, cachearlos sería incorrecto.
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match("/").then((cached) => cached ?? Response.error())),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    }),
  );
});
