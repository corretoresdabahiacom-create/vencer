import { Check } from "lucide-react";
import { dailyFor } from "../daily.js";
import { EyeToggle } from "./Toggles.jsx";

export function DayCard({ done, calm, onDone }) {
  const [tip, mission] = dailyFor();
  return (
    <section className="glass rounded-3xl p-5 mb-4">
      <h2 className="font-semibold mb-2">Dica de hoje</h2>
      <p className="text-sm mb-3">{tip}</p>
      <p className="text-sm text-muted mb-3"><b>Desafio:</b> {mission} Amanhã tem outro.</p>
      {!calm && <button onClick={onDone} disabled={done} className={`btn-ghost ${done ? "on" : ""}`}><Check size={16} /> {done ? "Feito hoje" : "Fiz o desafio"}</button>}
    </section>
  );
}

export function Summary({ rows, onGo }) {
  return (
    <section className="glass rounded-3xl p-5 mb-4">
      <div className="flex items-center justify-between gap-2 mb-2"><h2 className="font-semibold">Resumo</h2><EyeToggle /></div>
      {rows.map(([label, value, tab, urgent]) => (
        <button key={label} onClick={() => onGo(tab)} className="flex justify-between gap-3 w-full py-1.5 text-sm text-left">
          <span>{label}</span><b className={`tabular-nums whitespace-nowrap ${urgent ? "text-urgent" : ""}`}>{value}</b>
        </button>
      ))}
    </section>
  );
}
