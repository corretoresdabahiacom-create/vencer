import { Capacitor } from "@capacitor/core";
import { getCheckpoints, defaultAck } from "../utils/dates.js";

// Avisos com o app FECHADO (só no app instalado Android/iOS; no navegador não faz nada).
// Reagenda tudo a cada mudança: 3 horários por item + 1 lembrete 1h depois de cada um, até "Ciente"/"Resolvido".
// shortcut: iOS aceita no máximo 64 avisos pendentes, então só os 60 mais próximos entram; o app reagenda toda vez que abre.
export const isNative = Capacitor.isNativePlatform();
const MAX = 46; // + 14 avisos diários = 60

export async function ensurePermission() {
  if (!isNative) return false;
  const { LocalNotifications: L } = await import("@capacitor/local-notifications");
  const cur = await L.checkPermissions();
  if (cur.display === "granted") return true;
  return (await L.requestPermissions()).display === "granted";
}

export async function syncNative(items, daily) {
  if (!isNative) return;
  const { LocalNotifications: L } = await import("@capacitor/local-notifications");
  if ((await L.checkPermissions()).display !== "granted") return;
  const pending = (await L.getPending()).notifications;
  if (pending.length) await L.cancel({ notifications: pending.map((n) => ({ id: n.id })) });

  const now = Date.now(), out = [];
  for (const it of items) {
    if (it.time) out.push({ at: new Date(`${it.dueDate}T${it.time}`).getTime() - 3600000, title: `Em 1 hora: ${it.name}`, body: `Marcado para ${it.time}.` });
    const ack = it.ack || defaultAck();
    for (const [key, cp] of Object.entries(getCheckpoints(it.dueDate))) {
      if (ack[key]) continue;
      out.push({ at: cp.time, title: `Vence: ${it.name}`, body: `${cp.label}. Abra o Vence e ${it.kind === "tarefa" ? "marque como feita" : it.kind === "conta" ? "marque como paga" : 'toque em "Ciente" ou "Resolvido"'}.` });
      out.push({ at: cp.time + 3600000, title: `Ainda pendente: ${it.name}`, body: `${cp.label}. ${it.kind === "tarefa" ? "Marque como feita" : it.kind === "conta" ? "Marque como paga" : 'Toque em "Ciente" ou "Resolvido"'} para parar os avisos.` });
    }
  }
  // Um aviso por dia às 9h com o desafio; desligado no modo calmo.
  const tips = daily ? Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); d.setHours(9, 0, 0, 0); return { at: d.getTime(), title: "Desafio de hoje", body: daily(d)[1] }; }) : [];
  const list = out.filter((n) => n.at > now).sort((a, b) => a.at - b.at).slice(0, MAX).concat(tips.filter((n) => n.at > now))
    .map((n, i) => ({ id: i + 1, title: n.title, body: n.body, schedule: { at: new Date(n.at), allowWhileIdle: true } }));
  if (list.length) await L.schedule({ notifications: list });
}
