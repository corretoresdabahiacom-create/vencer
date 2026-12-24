import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { todayIso } from "../utils/quick.js";

// Calendário do mês: ponto nos dias com algo; tocar no dia filtra a lista.
export function Calendar({ tasks, day, onDay, plain }) {
  const now = new Date();
  const [shift, setShift] = useState(() => (day ? (day.slice(0, 4) - now.getFullYear()) * 12 + Number(day.slice(5, 7)) - 1 - now.getMonth() : 0));
  const first = new Date(now.getFullYear(), now.getMonth() + shift, 1);
  const prefix = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}`;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const busy = new Set(tasks.filter((t) => !t.done).map((t) => t.date));
  return (
    <div className={plain ? "" : "glass rounded-3xl p-4"}>
      <div className="flex items-center justify-between mb-2">
        <button type="button" onClick={() => setShift(shift - 1)} aria-label="Mês anterior" className="btn-ghost"><ChevronLeft size={18} /></button>
        <h2 className="font-semibold text-base text-center leading-tight px-1 first-letter:uppercase">{first.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h2>
        <button type="button" onClick={() => setShift(shift + 1)} aria-label="Próximo mês" className="btn-ghost"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {[..."DSTQQSS"].map((w, i) => <span key={i} className="text-muted">{w}</span>)}
        {Array.from({ length: first.getDay() }, (_, i) => <span key={"v" + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = `${prefix}-${String(i + 1).padStart(2, "0")}`;
          return (
            <button type="button" key={d} onClick={() => onDay(day === d ? "" : d)} aria-pressed={day === d} className={`rounded-xl py-1.5 ${day === d ? "bg-accent text-white" : d === todayIso() ? "border border-accent" : ""}`}>
              {i + 1}<span className={`block mx-auto w-1.5 h-1.5 rounded-full ${busy.has(d) ? (day === d ? "bg-white" : "bg-accent") : ""}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
