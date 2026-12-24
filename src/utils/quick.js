// "Anotar rápido": entende frases como "luz 120 dia 10" ou "ligar pro médico amanhã". Tudo no aparelho, sem IA.
import { toNumber } from "./dates.js";

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const todayIso = () => iso(new Date());

export function parseQuick(text, now = new Date()) {
  let t = ` ${text.trim()} `, date = "";
  const at = (days) => iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
  const take = (re, fn) => { const m = !date && t.match(re); if (m) { date = fn(m); if (date) t = t.replace(m[0], " "); } };
  take(/\sdepois de amanh[ãa](?=\s)/i, () => at(2));
  take(/\samanh[ãa](?=\s)/i, () => at(1));
  take(/\shoje(?=\s)/i, () => at(0));
  take(/\s(?:dia\s+)?(\d{1,2})\/(\d{1,2})(?=\s)/i, ([, d, m]) => {
    let x = new Date(now.getFullYear(), m - 1, +d);
    if (x.getMonth() !== m - 1) return "";
    if (iso(x) < iso(now)) x = new Date(now.getFullYear() + 1, m - 1, +d);
    return iso(x);
  });
  take(/\sdia\s+(\d{1,2})(?=\s)/i, ([, d]) => {
    if (+d < 1 || +d > 31) return "";
    const skip = +d < now.getDate() ? 1 : 0;
    const last = new Date(now.getFullYear(), now.getMonth() + skip + 1, 0).getDate();
    return iso(new Date(now.getFullYear(), now.getMonth() + skip, Math.min(+d, last)));
  });
  let time = "";
  const h = t.match(/\s(?:[àa]s?\s+)?([01]?\d|2[0-3])(?::([0-5]\d)|\s?h(?:oras?)?([0-5]\d)?)(?=\s)/i);
  if (h) { time = `${h[1].padStart(2, "0")}:${h[2] || h[3] || "00"}`; t = t.replace(h[0], " "); }
  const money = t.match(/\s(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?:\s*reais)?(?=\s)/i);
  if (money) t = t.replace(money[0], " ");
  const income = /\s(recebi|receber|sal[áa]rio|entrada|ganhei|vendi)(?=\s)/i.test(t);
  const title = t.replace(/\s+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());
  return { type: money ? (income ? "entrada" : "saida") : "tarefa", title, amount: money ? toNumber(money[1]) : 0, date, time };
}
