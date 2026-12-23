import { useState } from "react";
import { Share2 } from "lucide-react";
import { brl } from "../utils/brl.js";
import { dateIn, isPaid } from "../utils/money.js";
import { EyeToggle } from "./Toggles.jsx";

const br = (d) => new Date(d + "T00:00:00").toLocaleDateString("pt-BR");

// Fechamento do mês: entrou, saiu, sobra, o que venceu e o que ficou em aberto.
export default function Closing({ month, label, totals: t, entries, due }) {
  const [open, setOpen] = useState(false), [msg, setMsg] = useState("");
  const pending = entries.filter((e) => e.type === "saida" && !isPaid(e, month));
  const expired = due.filter((i) => i.date?.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date));
  const rows = [["Entrou", t.income], ["Saiu (gastos e assinaturas)", t.spent + t.subs], ["Sobra", t.balance]];
  async function share() {
    const text = [`Fechamento de ${label}`, ...rows.map(([l, v]) => `${l}: ${brl(v)}`),
      `Em aberto: ${pending.length}`, `Vencimentos no mês: ${expired.length}`, ...expired.map((i) => `- ${br(i.date)} ${i.name}`)].join("\n");
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); setMsg("Resumo copiado."); } } catch { /* cancelado */ }
  }
  if (!open) return <button onClick={() => setOpen(true)} className="btn-ghost justify-center">Ver fechamento do mês</button>;
  return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-center justify-between gap-2 mb-2"><h2 className="font-semibold">Fechamento do mês</h2><EyeToggle /></div>
      {rows.map(([l, v]) => <p key={l} className="flex justify-between gap-3 text-sm py-1"><span>{l}</span><b className="tabular-nums whitespace-nowrap">{brl(v)}</b></p>)}
      <h3 className="font-semibold text-sm mt-3">Contas em aberto ({pending.length})</h3>
      {pending.map((e) => <p key={e.id} className="text-sm text-muted break-words">{br(dateIn(e, month))} · {e.title} · {brl(e.amount)}</p>)}
      <h3 className="font-semibold text-sm mt-3">Vencimentos no mês ({expired.length})</h3>
      {expired.map((i) => <p key={i.key} className="text-sm text-muted break-words">{br(i.date)} · {i.name}</p>)}
      <div className="flex gap-2 mt-3 flex-wrap">
        <button onClick={share} className="btn-ghost on"><Share2 size={15} /> Compartilhar</button>
        <button onClick={() => setOpen(false)} className="btn-ghost">Fechar</button>
      </div>
      {msg && <p className="text-sm mt-2" role="status">{msg}</p>}
    </section>
  );
}
