// Liga este aparelho ao servidor de avisos. Só os horários saem daqui; os textos ficam no aparelho.
const BASE = import.meta.env.VITE_API_BASE || "";
const KEY = "vence-push", CACHE = "vence-avisos", LIST = "/avisos-locais";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };

async function call(action, body = {}) {
  const r = await fetch(`${BASE}/api/push/${action}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "Sem conexão. Tente de novo."), { status: r.status });
  return j;
}
export const pushInfo = () => call("key");

async function endpoint() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || Notification.permission !== "granted") return null;
  const reg = await navigator.serviceWorker.ready;
  const cur = await reg.pushManager.getSubscription();
  if (cur) return cur.endpoint;
  const { key } = await pushInfo();
  const applicationServerKey = Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  return (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })).endpoint;
}

// Guarda os textos onde o service worker consegue ler com o app fechado.
export async function saveLocal(list, unseen) {
  if (!("caches" in window)) return;
  await (await caches.open(CACHE)).put(LIST, new Response(JSON.stringify({ unseen, list })));
}
export async function syncPush(list, create = false) {
  if (localStorage.getItem("vence-vault")) return {}; // cofre fechado
  const ep = await endpoint(), dev = read();
  if (!dev && !ep && !create) return {};
  const times = [...new Set(list.map((r) => Math.floor(r.at / 60000)))];
  try {
    const r = await call("sync", { ...dev, endpoint: ep, times });
    if (r.id) localStorage.setItem(KEY, JSON.stringify({ id: r.id, token: r.token }));
    return r;
  } catch (e) {
    if (e.status !== 401 || !dev) throw e;
    localStorage.removeItem(KEY); // o servidor não conhece mais este aparelho: cadastra de novo
    return syncPush(list, create);
  }
}
export const setMail = (on, idToken) => call("email", { ...read(), on, idToken });
// Ao sair da conta: para de mandar e-mail. Ao apagar tudo: some do servidor e do aparelho.
export const mailOff = async () => { if (read()) await setMail(false).catch(() => {}); };
export async function forgetPush() {
  if (read()) await call("off", read()).catch(() => {});
  localStorage.removeItem(KEY);
  if ("caches" in window) await caches.delete(CACHE);
}
