/* Күзетші көмекшісі — автоматты жаңарту және офлайн кэш */
const CACHE = "kuzetshi-v22";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "academy.js",
  "professional.js",
  "kuzetshi_academy_question_bank_v1.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith("kuzetshi-") && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Сағат API және басқа сыртқы сервистер кэшке түспейді.
  if (url.origin !== self.location.origin) return;

  // Басты HTML әр ашылған сайын желіден тексеріледі;
  // интернет болмаса, соңғы сақталған нұсқа беріледі.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-store" })
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          return (await caches.match(request)) ||
            (await caches.match("./")) ||
            (await caches.match("index.html"));
        })
    );
    return;
  }

  // Қалған файлдар кэштен жылдам ашылады; жаңа SW нұсқасы
  // оларды install кезінде жаңа кэшке қайта жүктеп алады.
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
