import { useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import Actions from "./Actions.jsx";
import Field from "./Field.jsx";
import { brl } from "../utils/brl.js";
import { EyeToggle } from "./Toggles.jsx";
import Closing from "./Closing.jsx";
import { toNumber } from "../utils/dates.js";
import { todayIso } from "../utils/quick.js";
import { inMonth, totals, toCsv, isPaid, setPaid, dateIn, accountBalance } from "../utils/money.js";

const CATS = ["Casa", "Mercado", "Transporte", "Saúde", "Educação", "Lazer", "Compras", "Salário", "Outros"];
const br = (d) => new Date(d + "T00:00:00").toLocaleDateString("pt-BR");

function AccountSelect({ label, value, onChange, accounts }) {
  return (
    <Field label={label}>
      <select className="input" value={value} onChange={onChange}>
        <option value="">Nenhuma</option>
        {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select>
    </Field>
  );
}

export function MoneyForm({ initial, accounts, onSubmit }) {
  const [f, setF] = useState(() => ({ type: "saida", title: "", category: "Casa", date: todayIso(), monthly: false, accountId: "", toId: "", ...initial,
    paid: initial ? isPaid(initial, todayIso().slice(0, 7)) : true, amount: initial ? String(initial.amount).replace(".", ",") : "" }));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const transf = f.type === "transf";
  const types = [["saida", "Gasto"], ["entrada", "Ganho"], ...(accounts.length > 1 ? [["transf", "Transferir"]] : [])];
  function submit(e) {
    e.preventDefault();
    const amount = toNumber(f.amount), title = f.title.trim() || (transf ? "Transferência" : "");
    if (!title || !(amount > 0) || !f.date || (transf && (!f.accountId || !f.toId || f.accountId === f.toId))) return;
    const { paid, ...rest } = { ...f, title, amount };
    if (transf) return onSubmit({ ...rest, monthly: false, paid: true });
    const month = todayIso().slice(0, 7);
    // Mensal novo guarda a baixa mês a mês; só muda paidMonths de um antigo se a pessoa desmarcou.
    onSubmit(f.monthly ? (initial && !initial.paidMonths && paid ? rest : setPaid(rest, month, paid)) : { ...rest, paid });
  }
  return (
    <form onSubmit={submit}>
      <h2 className="font-semibold text-xl mb-4">{initial ? "Editar lançamento" : "Novo lançamento"}</h2>
      <div className="flex gap-2 mb-3">
        {types.map(([v, l]) => <button type="button" key={v} onClick={() => setF({ ...f, type: v })} className={`btn-ghost flex-1 justify-center ${f.type === v ? "on" : ""}`}>{l}</button>)}
      </div>
      <Field label="Descrição"><input className="input" value={f.title} onChange={set("title")} placeholder={transf ? "Opcional" : "Ex: Conta de luz"} /></Field>
      <Field label="Valor"><input className="input" inputMode="decimal" value={f.amount} onChange={set("amount")} placeholder="R$" /></Field>
      {!transf && <Field label="Categoria"><select className="input" value={f.category} onChange={set("category")}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>}
      {accounts.length > 0 && <AccountSelect label={transf ? "Sai de" : "Conta (opcional)"} value={f.accountId} onChange={set("accountId")} accounts={accounts} />}
      {transf && <AccountSelect label="Vai para" value={f.toId} onChange={set("toId")} accounts={accounts} />}
      <Field label={transf || f.paid ? "Data" : "Vencimento"}><input type="date" className="input" value={f.date} onChange={set("date")} /></Field>
      {!transf && <>
        <label className="flex items-center gap-2 mb-3 text-sm"><input type="checkbox" checked={f.paid} onChange={set("paid")} style={{ width: 20, height: 20 }} /> {f.type === "entrada" ? "Já recebi" : "Já paguei"}</label>
        <label className="flex items-center gap-2 mb-3 text-sm"><input type="checkbox" checked={f.monthly} onChange={set("monthly")} style={{ width: 20, height: 20 }} /> Repete todo mês</label>
      </>}
      <button type="submit" className="btn-primary w-full text-lg">Salvar</button>
    </form>
  );
}

function Accounts({ accounts, entries, onSave, onDelete }) {
  const [name, setName] = useState(""), [initial, setInitial] = useState(""), [open, setOpen] = useState(false);
  const month = todayIso().slice(0, 7);
  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex items-center justify-between gap-2 mb-2"><h2 className="font-semibold">Minhas contas</h2>{accounts.length > 0 && <EyeToggle />}</div>
      {accounts.map((a) => (
        <div key={a.id} className="py-2">
          <p className="flex justify-between gap-3 text-sm"><span className="break-words min-w-0">{a.name}</span><b className="tabular-nums">{brl(accountBalance(a, entries, month))}</b></p>
          <Actions name={a.name} onDelete={() => onDelete(a.id)} />
        </div>
      ))}
      {!open ? <button onClick={() => setOpen(true)} className="btn-ghost">+ Nova conta</button> : (
        <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onSave({ name: name.trim(), initial: toNumber(initial) }); setName(""); setInitial(""); setOpen(false); }}>
          <Field label="Nome da conta"><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Carteira, Banco, Poupança" /></Field>
          <Field label="Saldo de hoje"><input className="input" inputMode="decimal" value={initial} onChange={(e) => setInitial(e.target.value)} placeholder="R$" /></Field>
          <button type="submit" className="btn-primary w-full">Salvar conta</button>
        </form>
      )}
    </div>
  );
}

export default function Money({ entries, accounts, subsMonthly, due = [], onEdit, onDelete, onPay, onAccount, onDeleteAccount }) {
  const [shift, setShift] = useState(0), [q, setQ] = useState("");
  const base = new Date(), d = new Date(base.getFullYear(), base.getMonth() + shift, 1);
  const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const all = inMonth(entries, month);
  const list = all.filter((e) => `${e.title} ${e.category}`.toLowerCase().includes(q.trim().toLowerCase()));
  // Assinaturas só entram do mês atual em diante: o app não sabe o histórico delas.
  const t = totals(all, shift >= 0 ? subsMonthly : 0);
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
        <div className="flex items-center justify-between gap-2"><p className="text-sm text-muted">Sobra prevista no mês</p><EyeToggle /></div>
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
      <Closing key={month} month={month} label={d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })} totals={t} entries={all} due={due} />
      <Accounts accounts={accounts} entries={entries} onSave={onAccount} onDelete={onDeleteAccount} />
      {all.length > 0 && <input className="input" type="search" aria-label="Buscar lançamento" placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} />}
      {!list.length && <p className="text-sm text-muted text-center py-4">{all.length ? "Nada encontrado." : "Nada anotado neste mês. Toque em Adicionar."}</p>}
      {list.map((e) => {
        const paid = isPaid(e, month), due = dateIn(e, month), transf = e.type === "transf";
        return (
          <div key={e.id} className="glass rounded-3xl p-4">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium break-words">{e.title}</p>
                <p className={`text-sm ${!paid && due < todayIso() ? "text-urgent" : "text-muted"}`}>{transf ? "Entre contas" : e.category || "Outros"} · {br(due)}{e.monthly && " · todo mês"}{!paid && (due < todayIso() ? " · atrasado" : " · em aberto")}</p>
              </div>
              <p className={`font-semibold shrink-0 tabular-nums ${transf ? "" : e.type === "entrada" ? "text-safe" : "text-urgent"}`}>{transf ? "" : e.type === "entrada" ? "+ " : "− "}{brl(e.amount)}</p>
            </div>
            <div className="flex justify-end -mb-1"><EyeToggle /></div>
            {!transf && <button onClick={() => onPay(setPaid(e, month, !paid))} aria-pressed={paid} className={`btn-ghost mt-2 ${paid ? "on" : ""}`}>{paid ? (e.type === "entrada" ? "Recebido" : "Pago") : e.type === "entrada" ? "Marcar como recebido" : "Marcar como pago"}</button>}
            <Actions name={e.title} onEdit={() => onEdit(e)} onDelete={() => onDelete(e.id)} />
          </div>
        );
      })}
      {entries.length > 0 && <button onClick={csv} className="btn-ghost justify-center"><Download size={16} /> Baixar planilha (CSV)</button>}
    </div>
  );
}
