import { useState } from "react";
import { brl0 } from "../utils/brl.js";
import { EyeToggle } from "./Toggles.jsx";
import { Check, Share2, ShieldCheck } from "lucide-react";
import Icon3D, { KINDS } from "./Icon3D.jsx";
import Ring from "./Ring.jsx";
import { levelOf, levelName, levelFloor, BADGES } from "../gamification/progress.js";

function Quest({ done, text }) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-safe text-white" : "border border-[var(--glass-border)]"}`}>{done && <Check size={13} />}</span>
      <span className={done ? "text-muted line-through" : ""}>{text}</span>
    </li>
  );
}

export function ProgressHero({ p, score, canCheck, today, onCheck, onShare }) {
  const [play, setPlay] = useState(0);
  const lvl = levelOf(p.xp), lo = levelFloor(lvl), hi = levelFloor(lvl + 1);
  const done = p.lastCheck === today, d = p.daily.date === today ? p.daily.done : {};
  const tone = score >= 80 ? "safe" : score >= 50 ? "warn" : "urgent";
  return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <Icon3D kind="selo" size={52} />
        <div className="flex-1 min-w-0">
          <p className="font-bold">Nível {lvl} · {levelName(lvl)}</p>
          <div className="h-2.5 rounded-full bg-text/10 overflow-hidden mt-1.5" role="progressbar" aria-valuenow={p.xp - lo} aria-valuemax={hi - lo}>
            <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${((p.xp - lo) / (hi - lo)) * 100}%`, background: "linear-gradient(90deg, rgb(var(--accent)), rgb(var(--accent) / .55))" }} />
          </div>
          <p className="text-xs text-muted mt-1">{p.xp} XP · faltam {hi - p.xp} para o nível {lvl + 1}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center mb-4">
        <div data-press className="rounded-2xl bg-[var(--field)] border border-[var(--glass-border)] py-3 flex flex-col items-center gap-1">
          <Icon3D kind="chama" size={34} /><p className="text-xl font-bold leading-none">{p.streak}</p><p className="text-xs text-muted">dias seguidos</p>
        </div>
        <div data-press onPointerDown={() => setPlay((x) => x + 1)} className="rounded-2xl bg-[var(--field)] border border-[var(--glass-border)] py-3 flex flex-col items-center gap-1">
          <Ring play={play} fraction={score / 100} tone={tone} size={40}><span className="text-xs font-bold">{score}</span></Ring><p className="text-xs text-muted">saúde do Vence</p>
        </div>
        <div data-press className="rounded-2xl bg-[var(--field)] border border-[var(--glass-border)] py-3 flex flex-col items-center gap-1">
          <Icon3D kind="selo" size={34} /><EyeToggle /><p className="text-base font-bold leading-tight">{brl0(p.saved)}</p><p className="text-xs text-muted">poupados/ano</p>
        </div>
      </div>

      <button onClick={onCheck} disabled={done || !canCheck} className="btn-primary w-full text-lg">
        {done ? <><Check size={20} /> Dia revisado</> : "Fazer a revisão do dia"}
      </button>
      {!done && !canCheck && <p className="text-xs text-muted text-center mt-2">Toque em “Ciente” ou “Resolvido” nos avisos para fechar o dia.</p>}

      <ul className="mt-4 flex flex-col gap-2">
        <Quest done={!!d.check} text="Revisar o dia (+10 XP)" />
        <Quest done={!!d.act} text="Cadastrar ou resolver 1 item (+10 XP)" />
      </ul>
      <p className="text-xs text-muted mt-3 flex items-center gap-1.5"><ShieldCheck size={14} /> {p.freezes} proteção(ões): se você pular um dia, ela mantém sua sequência.</p>
      <button onClick={onShare} className="btn-ghost mt-3"><Share2 size={15} /> Compartilhar meu progresso</button>
    </section>
  );
}

export function BadgesGrid({ p }) {
  const got = Object.keys(p.badges).length;
  return (
    <section className="glass rounded-3xl p-5">
      <h3 className="font-semibold mb-1">Conquistas</h3>
      <p className="text-xs text-muted mb-4">{got} de {BADGES.length} desbloqueadas</p>
      <div className="grid grid-cols-2 gap-3">
        {BADGES.map((b) => {
          const on = !!p.badges[b.id];
          return (
            <div key={b.id} className="rounded-2xl p-3 bg-[var(--field)] border border-[var(--glass-border)] flex items-center gap-3" style={on ? undefined : { opacity: 0.5, filter: "grayscale(1)" }}>
              <Icon3D kind={b.kind} size={38} />
              <div className="min-w-0"><p className="text-sm font-semibold leading-tight">{b.title}</p><p className="text-xs text-muted leading-tight mt-0.5">{b.desc}</p></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
