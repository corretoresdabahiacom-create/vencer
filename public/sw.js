// Service worker simples: cacheia o "shell" do app pra abrir rápido e
// funcionar offline (os dados já vivem no localStorage do navegador).
// Isso NÃO cacheia chamadas de API (diagnóstico e, futuramente, backend)
// — essas sempre vão pra rede.

const CACHE_NAME = "vence-shell-v2";
const SHELL_ASSETS = ["/", "/index.html", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== "vence-avisos").map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Nunca cacheia chamadas de API externas (diagnóstico, backend futuro)
  if (url.origin !== self.location.origin) return;

  // A página em si busca a rede primeiro (senão a atualização só aparece na 2ª abertura).
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((c) => c.put("/index.html", copy)); }
          return res;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});

// Aviso com o app fechado. O push chega vazio; o texto está guardado só neste aparelho.
self.addEventListener("push", (event) => event.waitUntil((async () => {
  const now = Date.now() + 30000;
  let data = { unseen: 0, list: [] };
  try { data = await (await (await caches.open("vence-avisos")).match("/avisos-locais")).json(); } catch { /* sem lista: aviso genérico */ }
  const rang = data.list.filter((r) => r.at <= now);
  const due = rang.filter((r) => r.at > now - 12 * 60000);
  if (!due.length) due.push({ id: "geral", title: "Você tem um lembrete", body: "Abra o Vence para ver." });
  const old = await self.registration.getNotifications();
  for (const r of due) {
    old.filter((n) => n.data === r.id).forEach((n) => n.close());
    // tag nova a cada repetição: com a mesma tag o celular pode trocar o aviso sem tocar
    await self.registration.showNotification(r.title, { body: r.body, tag: `${r.id}-${Math.floor(now / 60000)}`, data: r.id, icon: "/icons/icon-192.png", vibrate: [500, 200, 500, 200, 500], requireInteraction: true });
  }
  await self.navigator.setAppBadge?.(Math.max(1, data.unseen + rang.length));
})().catch(() => {})));

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: "window" }).then((c) => (c[0] ? c[0].focus() : self.clients.openWindow("/"))));
});
