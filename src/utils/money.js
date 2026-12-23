// Lançamento "todo mês" vale do mês da data em diante. "transf" move entre contas e não é ganho nem gasto.
export const inMonth = (entries, month) =>
  entries.filter((e) => (e.monthly ? e.date.slice(0, 7) <= month : e.date.slice(0, 7) === month))
    .sort((a, b) => a.date.slice(8).localeCompare(b.date.slice(8)));

export function totals(list, subsMonthly = 0) {
  let income = 0, spent = 0;
  const cat = {};
  for (const e of list) {
    if (e.type === "transf") continue;
    if (e.type === "entrada") income += e.amount;
    else { spent += e.amount; const c = e.category || "Outros"; cat[c] = (cat[c] || 0) + e.amount; }
  }
  return { income, spent, subs: subsMonthly, balance: income - spent - subsMonthly, byCategory: Object.entries(cat).sort((a, b) => b[1] - a[1]) };
}

// Dados antigos não têm "paid"/"paidMonths": contam como pagos.
export const isPaid = (e, month) => (e.monthly ? (e.paidMonths ? e.paidMonths.includes(month) : true) : e.paid !== false);
export const setPaid = (e, month, paid) =>
  e.monthly ? { ...e, paidMonths: [...(e.paidMonths || []).filter((m) => m !== month), ...(paid ? [month] : [])] } : { ...e, paid };

// Data do lançamento dentro do mês (dia 31 cai no último dia).
export function dateIn(e, month) {
  if (!e.monthly) return e.date;
  const [y, m] = month.split("-").map(Number);
  return `${month}-${String(Math.min(+e.date.slice(8), new Date(y, m, 0).getDate())).padStart(2, "0")}`;
}

const monthsBetween = (from, to) => (+to.slice(0, 4) - from.slice(0, 4)) * 12 + (to.slice(5, 7) - from.slice(5, 7)) + 1;

// Saldo = saldo inicial + só o que foi efetivamente pago/recebido.
export function accountBalance(acc, entries, month) {
  return entries.reduce((sum, e) => {
    const sign = e.type === "transf" && e.toId === acc.id ? 1 : e.accountId === acc.id ? (e.type === "entrada" ? 1 : -1) : 0;
    if (!sign) return sum;
    const times = !e.monthly ? +isPaid(e) : e.paidMonths ? e.paidMonths.length : Math.max(0, monthsBetween(e.date, month));
    return sum + sign * e.amount * times;
  }, acc.initial || 0);
}

// Contas em aberto: avulsas não pagas e mensais sem baixa no mês atual e no seguinte.
export function openBills(entries, month, nextMonth) {
  return entries.filter((e) => e.type !== "transf").flatMap((e) =>
    (e.monthly ? [month, nextMonth].filter((m) => e.date.slice(0, 7) <= m) : [e.date.slice(0, 7)])
      .filter((m) => !isPaid(e, m)).map((m) => ({ ...e, month: m, due: dateIn(e, m) })));
}

// Células que começam com = + - @ viram texto, para a planilha não executar fórmulas.
const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
const TYPE = { entrada: "Ganho", saida: "Gasto", transf: "Transferência" };
export const toCsv = (entries) =>
  [["Data", "Tipo", "Descrição", "Categoria", "Valor", "Todo mês"],
   ...entries.map((e) => [e.date, TYPE[e.type] || "Gasto", e.title, e.category || "Outros", e.amount.toFixed(2).replace(".", ","), e.monthly ? "sim" : "não"])]
    .map((r) => r.map(cell).join(";")).join("\r\n");
