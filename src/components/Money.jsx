import { useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import Actions from "./Actions.jsx";
import Field from "./Field.jsx";
import { brl } from "./QuickAdd.jsx";
import { toNumber } from "../utils/dates.js";
import { todayIso } from "../utils/quick.js";
import { inMonth, totals, toCsv } from "../utils/money.js";

const CATS = ["Casa", "Mercado", "Transporte", "Saúde", "Lazer", "Salário", "Outros"];

export function MoneyForm({ initial, onSubmit }) {
  const [f, setF] = useState({ type: "saida", title: "", category: "Casa", date: todayIso(), monthly: false, ...initial, amount: initial ? String(initial.amount).replace(".", ",") : "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  return (
    <form onSubmit={(e) => { e.preventDefault(); const amount = toNumber(f.amount); if (f.title.trim() && amount > 0 && f.date) onSubmit({ ...f, title: f.title.trim(), amount }); }}>
      <h2 className="font-semibold text-xl mb-4">{initial ? "Editar lançamento" : "Novo lançamento"}</h2>
      <div className="flex gap-2 mb-3">
        {[["saida", "Gasto"], ["entrada", "Ganho"]].map(([v, l]) => <button type="button" key={v} onClick={() => setF({ ...f, type: v })} className={`btn-ghost flex-1 justify-center ${f.type === v ? "on" : ""}`}>{l}</button>)}
      </div>
      <Field label="Descrição"><input className="input" value={f.title} onChange={set("title")} placeholder="Ex: Conta de luz" /></Field>
      <Field label="Valor"><input className="input" inputMode="decimal" value={f.amount} onChange={set("amount")} placeholder="R$" /></Field>
      <Field label="Categoria"><select className="input" value={f.category} onChange={set("category")}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
      <Field label="Data"><input type="date" className="input" value={f.date} onChange={set("date")} /></Field>
      <label className="flex items-center gap-2 mb-3 text-sm"><input type="checkbox" checked={f.monthly} onChange={set("monthly")} style={{ width: 20, height: 20 }} /> Repete todo mês</label>
      <button type="submit" className="btn-primary w-full text-lg">Salvar</button>
    </form>
  );
}

export default function Money({ entries, subsMonthly, onEdit, onDelete }) {
  const [shift, setShift] = useState(0);
  const base = new Date(), d = new Date(base.getFullYear(), base.getMonth() + shift, 1);
  const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const list = inMonth(entries, month);
  // Assinaturas só entram do mês atual em diante: o app não sabe o histórico delas.
  const t = totals(list, shift >= 0 ? subsMonthly : 0);
  const csv = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + toCsv(entries)], { type: "text/csv" }));
    a.download = "vence-dinheiro.csv"; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="glass rounded-3xl p-5">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => setShift(shift - 1)} aria-label="Mês anterior" className="btn-ghost"><ChevronLeft size={18} /></button>
          <h2 className="font-semibold text-center first-letter:uppercase">{d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h2>
          <button onClick={() => setShift(shift + 1)} aria-label="Próximo mês" className="btn-ghost"><ChevronRight size={18} /></button>
        </div>
        <p className="text-sm text-muted">Sobra no mês</p>
        <p className={`text-3xl font-bold tabular-nums mb-2 ${t.balance < 0 ? "text-urgent" : "text-safe"}`}>{brl(t.balance)}</p>
        <div className="text-sm flex flex-col gap-1">
          <p className="flex justify-between"><span>Ganhos</span><b>{brl(t.income)}</b></p>
          <p className="flex justify-between"><span>Gastos anotados</span><b>{brl(t.spent)}</b></p>
          <p className="flex justify-between"><span>Assinaturas</span><b>{brl(t.subs)}</b></p>
        </div>
        {t.byCategory.map(([c, v]) => (
          <div key={c} className="mt-3">
            <p className="flex justify-between text-sm mb-1"><span>{c}</span><span className="text-muted">{brl(v)}</span></p>
            <div className="h-2 rounded-full bg-text/10"><div className="h-full rounded-full bg-accent" style={{ width: `${(v / t.byCategory[0][1]) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      {!list.length && <p className="text-sm text-muted text-center py-4">Nada anotado neste mês. Toque em Adicionar.</p>}
      {list.map((e) => (
        <div key={e.id} className="glass rounded-3xl p-4">
          <div className="flex justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium break-words">{e.title}</p>
              <p className="text-sm text-muted">{e.category || "Outros"} · {e.monthly ? `todo mês, dia ${+e.date.slice(8)}` : new Date(e.date + "T00:00:00").toLocaleDateString("pt-BR")}</p>
            </div>
            <p className={`font-semibold shrink-0 tabular-nums ${e.type === "entrada" ? "text-safe" : "text-urgent"}`}>{e.type === "entrada" ? "+" : "−"} {brl(e.amount)}</p>
          </div>
          <Actions name={e.title} onEdit={() => onEdit(e)} onDelete={() => onDelete(e.id)} />
        </div>
      ))}
      {entries.length > 0 && <button onClick={csv} className="btn-ghost justify-center"><Download size={16} /> Baixar planilha (CSV)</button>}
    </div>
  );
}
