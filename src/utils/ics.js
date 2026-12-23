// Gera um arquivo de agenda (.ics) com os 3 avisos do Vence. A agenda do celular
// avisa mesmo com o app fechado: resolve o limite da versão web sem precisar de servidor.
const pad = (n) => String(n).padStart(2, "0");
const fmt = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const esc = (t) => String(t).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\r\n|\r|\n/g, "\\n");
const POINTS = [[-1, 8, "vence amanhã"], [0, 8, "vence hoje"], [0, 17, "vence hoje (último aviso)"]];

export function downloadIcs(item) {
  const due = new Date(item.dueDate + "T00:00:00"), now = new Date(), stamp = fmt(now);
  const events = POINTS.map(([off, h, label], i) => {
    const start = new Date(due.getFullYear(), due.getMonth(), due.getDate() + off, h, 0);
    return start <= now ? null : [
      "BEGIN:VEVENT", `UID:vence-${item.kind}-${item.id}-${i}@vence`, `DTSTAMP:${stamp}`,
      `DTSTART:${fmt(start)}`, `DTEND:${fmt(new Date(start.getTime() + 15 * 6e4))}`,
      `SUMMARY:${esc(`${item.name} ${label}`)}`, "DESCRIPTION:Lembrete do Vence. Confira o documento oficial.",
      "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0M", `DESCRIPTION:${esc(item.name)}`, "END:VALARM", "END:VEVENT",
    ].join("\r\n");
  }).filter(Boolean);
  if (!events.length) return false;
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Vence//PT", ...events, "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
  a.download = `vence-${item.name.replace(/\W+/g, "-").toLowerCase()}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
  return true;
}
