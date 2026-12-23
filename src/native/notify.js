import { Capacitor } from "@capacitor/core";
import { getCheckpoints, defaultAck } from "../utils/dates.js";

// Avisos com o app FECHADO (só no app instalado Android/iOS; no navegador não faz nada).
// Reagenda tudo a cada mudança: 3 horários por item + 1 lembrete 1h depois de cada um, até "Ciente"/"Resolvido".
// shortcut: iOS aceita no máximo 64 avisos pendentes, então só os 60 mais próximos entram; o app reagenda toda vez que abre.
export const isNative = Capacitor.isNativePlatform();
const MAX = 60;

export async function ensurePermission() {
  if (!isNative) return false;
  const { LocalNotifications: L } = await import("@capacitor/local-notifications");
  const cur = await L.checkPermissions();
  if (cur.display === "granted") return true;
  return (await L.requestPermissions()).display === "granted";
}

export async function syncNative(items) {
  if (!isNative) return;
  const { LocalNotifications: L } = await import("@capacitor/local-notifications");
  if ((await L.checkPermissions()).display !== "granted") return;
  const pending = (await L.getPending()).notifications;
  if (pending.length) await L.cancel({ notifications: pending.map((n) => ({ id: n.id })) });

  const now = Date.now(), out = [];
  for (const it of items) {
    const ack = it.ack || defaultAck();
    for (const [key, cp] of Object.entries(getCheckpoints(it.dueDate))) {
      if (ack[key]) continue;
      out.push({ at: cp.time, title: `Vence: ${it.name}`, body: `${cp.label}. Abra o Vence e ${it.kind === "tarefa" ? "marque como feita" : 'toque em "Ciente" ou "Resolvido"'}.` });
      out.push({ at: cp.time + 3600000, title: `Ainda pendente: ${it.name}`, body: `${cp.label}. ${it.kind === "tarefa" ? "Marque como feita" : 'Toque em "Ciente" ou "Resolvido"'} para parar os avisos.` });
    }
  }
  const list = out.filter((n) => n.at > now).sort((a, b) => a.at - b.at).slice(0, MAX)
    .map((n, i) => ({ id: i + 1, title: n.title, body: n.body, schedule: { at: new Date(n.at), allowWhileIdle: true } }));
  if (list.length) await L.schedule({ notifications: list });
}
