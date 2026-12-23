// Dinheiro na tela. O "olhinho" esconde todos os valores de uma vez (preferência salva no aparelho).
const KEY = "vence-hide";
const subs = new Set();
let hidden = false;
try { hidden = localStorage.getItem(KEY) === "1"; } catch { /* sem localStorage (testes) */ }

export const isHidden = () => hidden;
export const subscribeHidden = (fn) => { subs.add(fn); return () => subs.delete(fn); };
export function setHidden(v) {
  hidden = v;
  try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch { /* ignora */ }
  subs.forEach((fn) => fn());
}
const fmt = (n, o) => (hidden ? "R$ ••••" : Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL", ...o }));
export const brl = (n) => fmt(n);
export const brl0 = (n) => fmt(n, { maximumFractionDigits: 0 });
// Valor como a pessoa digitou ("44,90").
export const typed = (v) => (hidden ? "R$ ••••" : `R$ ${v}`);
