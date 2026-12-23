// Lançamento "todo mês" vale do mês da data em diante.
// shortcut: sem status "pago" por mês nem contas/transferências; acrescentar se o usuário pedir.
export const inMonth = (entries, month) =>
  entries.filter((e) => (e.monthly ? e.date.slice(0, 7) <= month : e.date.slice(0, 7) === month))
    .sort((a, b) => a.date.slice(8).localeCompare(b.date.slice(8)));

export function totals(list, subsMonthly = 0) {
  let income = 0, spent = 0;
  const cat = {};
  for (const e of list) {
    if (e.type === "entrada") income += e.amount;
    else { spent += e.amount; const c = e.category || "Outros"; cat[c] = (cat[c] || 0) + e.amount; }
  }
  return { income, spent, subs: subsMonthly, balance: income - spent - subsMonthly, byCategory: Object.entries(cat).sort((a, b) => b[1] - a[1]) };
}

// Células que começam com = + - @ viram texto, para a planilha não executar fórmulas.
const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
export const toCsv = (entries) =>
  [["Data", "Tipo", "Descrição", "Categoria", "Valor", "Todo mês"],
   ...entries.map((e) => [e.date, e.type === "entrada" ? "Ganho" : "Gasto", e.title, e.category || "Outros", e.amount.toFixed(2).replace(".", ","), e.monthly ? "sim" : "não"])]
    .map((r) => r.map(cell).join(";")).join("\r\n");
