/* Қалқан+ — автоматты жаңарту және офлайн кэш */
const CACHE = "kuzetshi-v52";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192-v2.png",
  "icon-512-v4.png",
  "icon-maskable-512-v4.png",
  "favicon-64-v2.png",
  "apple-touch-icon-v2.png",
  "academy.js",
  "professional.js",
  "push.js",
  "kuzetshi_academy_question_bank_v1.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      // HTTP кэшін айналып өтіп, әр файлды желіден жаңадан алады
      .then(cache => Promise.all(FILES.map(f => cache.add(new Request(f, { cache: "reload" })))))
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
    const network = fetch(request, { cache: "no-store" });
    event.waitUntil(
      network.then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          return caches.open(CACHE).then(cache => cache.put(request, copy));
        }
      }).catch(error => console.warn("Navigation cache update failed:", error))
    );
    event.respondWith(
      network
        .catch(async () => {
          return (await caches.match(request)) ||
            (await caches.match("./")) ||
            (await caches.match("index.html"));
        })
    );
    return;
  }

  // Қалған файлдар: кэштен бірден беріледі, фонда желіден жаңартылады
  // (stale-while-revalidate). Келесі ашқанда жаңа нұсқа қолданылады.
  const network = fetch(request);
  event.waitUntil(
    network.then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        return caches.open(CACHE).then(cache => cache.put(request, copy));
      }
    }).catch(error => console.warn("Asset cache update failed:", error))
  );
  event.respondWith(
    caches.open(CACHE).then(cache =>
      cache.match(request).then(cached => {
        return cached || network.catch(() => cached);
      })
    ).catch(error => {
      console.warn("Asset cache lookup failed:", error);
      return network;
    })
  );
});

// ---- Push-хабарлама ----
self.addEventListener("push", event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; }
  catch (e) { d = { body: event.data ? event.data.text() : "" }; }
  event.waitUntil(self.registration.showNotification(d.title || "Қалқан+", {
    body: d.body || "",
    icon: "icon-192-v2.png",
    tag: d.tag || "tabel",
    renotify: true,
    data: { url: d.url || "./#hours" }
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "./#hours", self.registration.scope).href;
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) {
      if ("focus" in c) {
        await c.focus();
        try { await c.navigate(url); } catch (e) {}
        return;
      }
    }
    return self.clients.openWindow(url);
  })());
});
