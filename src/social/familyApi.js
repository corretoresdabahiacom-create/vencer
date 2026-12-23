import { isNative } from "../native/notify.js";

const BASE = import.meta.env.VITE_API_BASE || "";
const SITE = BASE || (isNative ? "https://vencer.corretoresdabahia-com.workers.dev" : location.origin);
const INVITE = "vence-invite";

// O convite vai depois do "#": não aparece em registros de servidor.
export const inviteLink = (token) => `${SITE}/#familia=${token}`;
export function captureInvite() {
  const m = /^#familia=([0-9a-f]{48})$/.exec(location.hash);
  if (m) { localStorage.setItem(INVITE, m[1]); history.replaceState(null, "", location.pathname); }
  return !!localStorage.getItem(INVITE);
}
export const pendingInvite = () => localStorage.getItem(INVITE);
export const dropInvite = () => localStorage.removeItem(INVITE);

export async function familyCall(cloud, action, body = {}) {
  const idToken = await (await cloud.load()).idToken();
  const r = await fetch(`${BASE}/api/family/${action}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, idToken }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Sem conexão. Tente de novo.");
  return j;
}
