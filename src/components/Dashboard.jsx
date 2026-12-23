import { brl, brl0 } from "../utils/brl.js";
import { EyeToggle } from "./Toggles.jsx";
import { useState, useEffect, useMemo } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import Icon3D, { KINDS } from "./Icon3D.jsx";
import EmptyState from "./EmptyState.jsx";
import InstallBanner from "./InstallBanner.jsx";
import { ProgressHero, BadgesGrid } from "./Progress.jsx";
import Friends from "./Friends.jsx";
import { useCountUp } from "../hooks/useCountUp.js";
import { statusFor, toNumber } from "../utils/dates.js";

const TAB_OF = { garantia: "garantias", assinatura: "assinaturas", prazo: "prazos" };
const LABEL = { garantia: "Garantias", assinatura: "Assinaturas", prazo: "Prazos" };
const TONE_TEXT = { safe: "text-safe bg-safe/15", warn: "text-warn bg-warn/15", urgent: "text-urgent bg-urgent/15" };
const FILTERS = [["todos", "Todos"], ["urgente", "Urgentes"], ["garantia", "Garantias"], ["assinatura", "Assinaturas"], ["prazo", "Prazos"]];

function StatButton({ kind, label, value, format, onClick, active }) {
  const [run, setRun] = useState(0);
  const v = useCountUp(value, run);
  return (
    <button onClick={onClick} onPointerDown={() => setRun((x) => x + 1)} className={`glass glass-lift rounded-3xl p-3.5 sm:p-4 text-left w-full h-full ${active ? "ring-2 ring-accent" : ""}`}>
      <Icon3D kind={kind} size={38} />
      <p className="text-xl sm:text-2xl font-bold mt-3 tabular-nums whitespace-nowrap">{format(v)}</p>
      <p className="text-sm text-muted">{label}</p>
    </button>
  );
}

function Stat(props) {
  if (props.format !== brl && props.format !== brl0) return <StatButton {...props} />;
  return (
    <div className="relative">
      <StatButton {...props} />
      <div className="absolute top-3 right-3 z-10"><EyeToggle /></div>
    </div>
  );
}

function Donut({ counts, sel, onSel }) {
  const [ready, setReady] = useState(true);
  const replay = () => { setReady(false); setTimeout(() => setReady(true), 60); };
  const total = counts.reduce((a, [, n]) => a + n, 0) || 1;
  const r = 52, c = 2 * Math.PI * r;
  let off = 0;
  const shown = sel && sel in LABEL ? counts.find(([k]) => k === sel)[1] : counts.reduce((a, [, n]) => a + n, 0);
  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 140 140" className="w-36 h-36 shrink-0" style={{ transform: "rotate(-90deg)" }} role="img" aria-label="Itens por tipo">
        {counts.map(([k, n]) => {
          const len = ready ? (n / total) * c : 0, o = off;
          off += (n / total) * c;
          const on = sel === k;
          return (
            <circle key={k} cx="70" cy="70" r={r} fill="none" stroke={KINDS[k].mid} strokeWidth={on ? 26 : 20} strokeLinecap="butt"
              strokeDasharray={`${Math.max(0, len - 3)} ${c}`} strokeDashoffset={-o} opacity={sel && !on ? 0.35 : 1}
              style={{ transition: ready ? "all .8s cubic-bezier(.2,.8,.2,1)" : "none", cursor: "pointer", filter: on ? `drop-shadow(0 0 6px ${KINDS[k].mid})` : "" }}
              onClick={() => { replay(); onSel(on ? "todos" : k); }} />
          );
        })}
        <g style={{ transform: "rotate(90deg)", transformOrigin: "70px 70px" }}>
          <text x="70" y="74" textAnchor="middle" fontSize="26" fontWeight="700" fill="rgb(var(--text))">{shown}</text>
          <text x="70" y="92" textAnchor="middle" fontSize="10" fill="rgb(var(--muted))">{sel in LABEL ? LABEL[sel].toLowerCase() : "itens"}</text>
        </g>
      </svg>
      <div className="flex flex-col gap-2 min-w-0">
        {counts.map(([k, n]) => (
          <button key={k} onClick={() => { replay(); onSel(sel === k ? "todos" : k); }} className="flex items-center gap-2 text-sm text-left">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: KINDS[k].mid }} />
            <span className={sel === k ? "font-semibold" : ""}>{LABEL[k]}</span>
            <span className="text-muted">{n}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Months({ buckets, sel, onSel }) {
  const [played, setPlayed] = useState({});
  const max = Math.max(1, ...buckets.map((b) => b.n));
  return (
    <div className="flex items-end gap-2 h-40" role="img" aria-label="Vencimentos por mês">
      {buckets.map((b, i) => (
        <button key={b.key} onClick={() => { setPlayed((p) => ({ ...p, [i]: (p[i] || 0) + 1 })); onSel(sel === i ? null : i); }} className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full group">
          <span className="text-xs font-semibold tabular-nums">{b.n || ""}</span>
          <span key={played[i] || 0} className={`w-full rounded-xl ${played[i] ? "grow" : ""} transition-colors duration-300 group-hover:brightness-110`}
            style={{
              height: `${Math.max(6, (b.n / max) * 100)}%`, flexGrow: 0,
              background: b.n ? (sel === i ? `linear-gradient(180deg, rgb(var(--accent)), rgb(var(--accent) / .55))` : `linear-gradient(180deg, rgb(var(--accent) / .6), rgb(var(--accent) / .25))`) : "rgb(var(--text) / .08)",
              boxShadow: sel === i ? "0 8px 18px -6px rgb(var(--accent) / .8), inset 0 1px 0 rgba(255,255,255,.5)" : "inset 0 1px 0 rgba(255,255,255,.35)",
            }} />
          <span className={`text-xs ${sel === i ? "font-bold text-accent" : "text-muted"}`}>{b.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function Dashboard({ warrantyItems, subItems, prazoItems, monthlyTotal, onGo, onDemo, progress, hero, social }) {
  const [filter, setFilter] = useState("todos");
  const [month, setMonth] = useState(null);
  const [swept, setSwept] = useState({});

  const all = useMemo(() => [...warrantyItems, ...subItems, ...prazoItems].sort((a, b) => a.daysLeft - b.daysLeft), [warrantyItems, subItems, prazoItems]);

  const buckets = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const key = d.getFullYear() * 12 + d.getMonth();
      const n = all.filter((it) => {
        const x = new Date(it.dueDate + "T00:00:00");
        const k = x.getFullYear() * 12 + x.getMonth();
        return i === 0 ? k <= key : k === key; // atrasados entram no mês atual
      }).length;
      return { key, n, label: d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "") };
    });
  }, [all]);

  if (all.length === 0)
    return (
      <EmptyState kind="painel" text="Na aba Vencimentos, cadastre uma garantia, assinatura ou prazo para ver o resumo aqui.">
        <button onClick={onDemo} className="btn-primary"><Sparkles size={18} /> Ver com dados de exemplo</button>
      </EmptyState>
    );

  const urgent = all.filter((i) => i.daysLeft <= 7);
  const counts = [["garantia", warrantyItems.length], ["assinatura", subItems.length], ["prazo", prazoItems.length]];
  const subCosts = subItems
    .map((s) => ({ s, m: toNumber(s.amount) / (s.frequency === "anual" ? 12 : 1) }))
    .sort((a, b) => b.m - a.m);
  const topCost = Math.max(1, ...subCosts.map((x) => x.m));

  const list = all
    .filter((i) => (filter === "todos" ? true : filter === "urgente" ? i.daysLeft <= 7 : i.kind === filter))
    .filter((i) => {
      if (month === null) return true;
      const b = buckets[month], x = new Date(i.dueDate + "T00:00:00"), k = x.getFullYear() * 12 + x.getMonth();
      return month === 0 ? k <= b.key : k === b.key;
    });

  const pick = (f) => { setFilter(f); setMonth(null); };

  return (
    <div className="flex flex-col gap-4">
      <InstallBanner />
      {!progress.calm && <ProgressHero p={progress} {...hero} />}
      <div className="grid grid-cols-2 gap-3">
        <Stat kind="painel" label="Itens ativos" value={all.length} format={(v) => Math.round(v)} onClick={() => pick("todos")} active={filter === "todos" && month === null} />
        <Stat kind="alerta" label="Pedem atenção (7 dias)" value={urgent.length} format={(v) => Math.round(v)} onClick={() => pick("urgente")} active={filter === "urgente"} />
        <Stat kind="assinatura" label="Assinaturas por mês" value={monthlyTotal} format={brl} onClick={() => onGo("assinaturas")} />
        <Stat kind="selo" label="Assinaturas por ano" value={monthlyTotal * 12} format={brl0} onClick={() => onGo("assinaturas")} />
      </div>

      <section className="glass rounded-3xl p-5">
        <h3 className="font-semibold mb-4">O que você acompanha</h3>
        <Donut counts={counts} sel={filter} onSel={pick} />
      </section>

      <section className="glass rounded-3xl p-5">
        <h3 className="font-semibold mb-1">Vencimentos nos próximos 6 meses</h3>
        <p className="text-xs text-muted mb-4">Toque numa barra para ver só aquele mês.</p>
        <Months buckets={buckets} sel={month} onSel={(i) => { setMonth(i); setFilter("todos"); }} />
      </section>

      {subCosts.length > 0 && (
        <section className="glass rounded-3xl p-5">
          <div className="flex items-center justify-between gap-2 mb-4"><h3 className="font-semibold">Quanto cada assinatura pesa por mês</h3><EyeToggle /></div>
          <div className="flex flex-col gap-3">
            {subCosts.map(({ s, m }) => (
              <button key={s.id} onPointerDown={() => setSwept((w) => ({ ...w, [s.id]: (w[s.id] || 0) + 1 }))} onClick={() => onGo("assinaturas")} className="text-left group">
                <div className="flex justify-between text-sm mb-1">
                  <span className="break-words min-w-0">{s.name}{s.isZombie && <span className="ml-2 pill text-warn bg-warn/15">esquecida?</span>}</span>
                  <span className="tabular-nums text-muted">{brl(m)}</span>
                </div>
                <div className="h-2.5 rounded-full bg-text/10 overflow-hidden">
                  <div key={swept[s.id] || 0} className={`h-full rounded-full group-hover:brightness-110 ${swept[s.id] ? "sweepx" : ""}`}
                    style={{ width: `${(m / topCost) * 100}%`, background: "linear-gradient(90deg, rgb(var(--accent)), rgb(var(--accent) / .55))" }} />
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="glass rounded-3xl p-5">
        <h3 className="font-semibold mb-3">Próximos vencimentos</h3>
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 mb-2">
          {FILTERS.map(([id, label]) => (
            <button key={id} onClick={() => pick(id)} className={`btn-ghost shrink-0 ${filter === id ? "on" : ""}`}>{label}</button>
          ))}
        </div>
        {list.length === 0 ? (
          <p className="text-sm text-muted py-4 text-center">Nada por aqui com esse filtro.</p>
        ) : (
          <div className="flex flex-col">
            {list.slice(0, 8).map((it) => (
              <button key={`${it.kind}-${it.id}`} onClick={() => onGo(TAB_OF[it.kind])}
                className="flex items-center gap-3 py-3 border-b border-[var(--glass-border)] last:border-0 text-left hover:translate-x-1 transition-transform">
                <Icon3D kind={it.kind} size={36} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium break-words">{it.name}</p>
                  <p className="text-xs text-muted">{new Date(it.dueDate + "T00:00:00").toLocaleDateString("pt-BR")}</p>
                </div>
                <span className={`pill shrink-0 ${TONE_TEXT[statusFor(it.daysLeft).tone]}`}>{it.daysLeft < 0 ? "Vencido" : `${it.daysLeft}d`}</span>
                <ArrowRight size={16} className="text-muted shrink-0" />
              </button>
            ))}
          </div>
        )}
        {list.length > 8 && <p className="text-xs text-muted mt-2">Mostrando 8 de {list.length}. Abra a aba do tipo para ver todos.</p>}
      </section>
      {!progress.calm && <BadgesGrid p={progress} />}
      {!progress.calm && social && <Friends s={social} />}
    </div>
  );
}
