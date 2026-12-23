export const HOUR = 3600000;
export const DAY = 86400000;

export function daysBetween(a, b) {
  return Math.ceil((new Date(b) - new Date(a)) / DAY);
}

export function addMonths(dateStr, months) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

export function rollForward(dateStr, frequency) {
  let d = dateStr;
  const today = new Date().toISOString().slice(0, 10);
  const step = frequency === "anual" ? 12 : 1;
  let guard = 0;
  while (d < today && guard < 240) {
    d = addMonths(d, step);
    guard++;
  }
  return d;
}

export function statusFor(daysLeft) {
  if (daysLeft < 0) return { label: "Vencido", tone: "urgent" };
  if (daysLeft <= 7) return { label: `${daysLeft}d restantes`, tone: "urgent" };
  if (daysLeft <= 30) return { label: `${daysLeft}d restantes`, tone: "warn" };
  return { label: `${daysLeft}d restantes`, tone: "safe" };
}

// Os três horários de alerta: 24h antes, 8h e 17h no dia do vencimento
export function getCheckpoints(dueDateStr) {
  const due = new Date(dueDateStr + "T00:00:00");
  return {
    "24h": { time: due.getTime() - DAY, label: "24h antes do vencimento" },
    "8h": { time: due.getTime() + 8 * HOUR, label: "8h da manhã, dia do vencimento" },
    "17h": { time: due.getTime() + 17 * HOUR, label: "17h, dia do vencimento" },
  };
}

export function defaultAck() {
  return { "24h": false, "8h": false, "17h": false };
}

// Checkpoints que já passaram do horário e ainda não foram confirmados
export function pendingCheckpoints(item, dueDateStr, now) {
  const cps = getCheckpoints(dueDateStr);
  const ack = item.ack || defaultAck();
  return Object.entries(cps)
    .filter(([key, cp]) => now >= cp.time && !ack[key])
    .map(([key, cp]) => ({ key, ...cp }));
}

// Aceita "29,90", "1.299,90", "R$ 29.90" ou número
export function toNumber(v) {
  let s = String(v ?? "").replace(/[^\d,.-]/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  return Number(s) || 0;
}
