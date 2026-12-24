import { Capacitor } from "@capacitor/core";
import { reminders, REPEAT } from "../utils/reminders.js";

// Avisos com o app FECHADO (só no app instalado Android/iOS; no navegador não faz nada).
// Reagenda tudo a cada mudança e a cada abertura: cada lembrete toca 3 vezes, de 5 em 5 minutos; abrir o app cancela as repetições.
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

  await L.removeAllDeliveredNotifications();
  await L.createChannel({ id: "lembretes", name: "Lembretes", importance: 5, vibration: true }).catch(() => {}); // iOS não tem canais
  const now = Date.now();
  const out = reminders(items).filter((r) => r.at > now).flatMap((r) => REPEAT.map((d) => ({ at: r.at + d, title: r.title, body: r.body })));
  // Um aviso por dia às 9h com o desafio; desligado no modo calmo.
  const tips = daily ? Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); d.setHours(9, 0, 0, 0); return { at: d.getTime(), title: "Desafio de hoje", body: daily(d)[1] }; }) : [];
  const list = out.filter((n) => n.at > now).sort((a, b) => a.at - b.at).slice(0, MAX).concat(tips.filter((n) => n.at > now))
    .map((n, i) => ({ id: i + 1, title: n.title, body: n.body, channelId: "lembretes", schedule: { at: new Date(n.at), allowWhileIdle: true } }));
  if (list.length) await L.schedule({ notifications: list });
}
