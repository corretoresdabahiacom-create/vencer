import { useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import Actions from "./Actions.jsx";
import Field from "./Field.jsx";
import EmptyState from "./EmptyState.jsx";
import { todayIso } from "../utils/quick.js";

export function TaskForm({ initial, onSubmit }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [date, setDate] = useState(initial?.date || "");
  const [time, setTime] = useState(initial?.time || "");
  const [high, setHigh] = useState(!!initial?.high);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (title.trim()) onSubmit({ ...initial, title: title.trim(), date, time: date ? time : "", high, done: initial?.done || false }); }}>
      <h2 className="font-semibold text-xl mb-4">{initial ? "Editar tarefa" : "Nova tarefa"}</h2>
      <Field label="O que fazer"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Renovar receita" /></Field>
      <Field label="Para quando (opcional)"><input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      {date && <Field label="Horário (opcional)"><input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} /></Field>}
      <label className="flex items-center gap-2 mb-3 text-sm"><input type="checkbox" checked={high} onChange={(e) => setHigh(e.target.checked)} style={{ width: 20, height: 20 }} /> Prioridade alta</label>
      <button type="submit" className="btn-primary w-full text-lg mt-2">Salvar</button>
    </form>
  );
}

export function TaskRow({ t, onToggle, children }) {
  const late = !t.done && t.date && t.date < todayIso();
  return (
    <div className="flex items-start gap-3">
      <button onClick={() => onToggle(t)} aria-label={t.done ? "Desmarcar" : "Marcar como feita"} aria-pressed={t.done}
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${t.done ? "bg-safe border-transparent text-white" : "border-accent"}`}>
        {t.done && <Check size={18} />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`font-medium break-words ${t.done ? "line-through text-muted" : ""}`}>{t.title}</p>
        {t.date && <p className={`text-sm ${late ? "text-urgent" : "text-muted"}`}>{late ? "Atrasada · " : ""}{new Date(t.date + "T00:00:00").toLocaleDateString("pt-BR")}{t.time && ` às ${t.time}`}</p>}
        {t.high && !t.done && <span className="pill text-urgent bg-urgent/15">Alta</span>}
        {children}
      </div>
    </div>
  );
}

// Calendário do mês: ponto nos dias com algo; tocar no dia filtra a lista.
function Calendar({ tasks, day, onDay }) {
  const [shift, setShift] = useState(0);
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + shift, 1);
  const prefix = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, "0")}`;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const busy = new Set(tasks.filter((t) => !t.done).map((t) => t.date));
  return (
    <div className="glass rounded-3xl p-4">
      <div className="flex items-center justify-between mb-2">
        <button onClick={() => setShift(shift - 1)} aria-label="Mês anterior" className="btn-ghost"><ChevronLeft size={18} /></button>
        <h2 className="font-semibold first-letter:uppercase">{first.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h2>
        <button onClick={() => setShift(shift + 1)} aria-label="Próximo mês" className="btn-ghost"><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {[..."DSTQQSS"].map((w, i) => <span key={i} className="text-muted">{w}</span>)}
        {Array.from({ length: first.getDay() }, (_, i) => <span key={"v" + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = `${prefix}-${String(i + 1).padStart(2, "0")}`;
          return (
            <button key={d} onClick={() => onDay(day === d ? "" : d)} aria-pressed={day === d} className={`rounded-xl py-1 ${day === d ? "bg-accent text-white" : d === todayIso() ? "border border-accent" : ""}`}>
              {i + 1}<span className={`block mx-auto w-1.5 h-1.5 rounded-full ${busy.has(d) ? (day === d ? "bg-white" : "bg-accent") : ""}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Tasks({ tasks, onToggle, onEdit, onDelete, onCalendar }) {
  const [day, setDay] = useState("");
  if (!tasks.length) return <EmptyState kind="tarefa" text="Nenhuma tarefa. Toque em Adicionar. Ex: dentista sexta às 15h, renovar receita, pagar boleto." />;
  const key = (t) => (t.date || "9999") + (t.time || "99");
  const sorted = tasks.filter((t) => !day || t.date === day).sort((a, b) => a.done - b.done || key(a).localeCompare(key(b)));
  const clash = (t) => t.time && !t.done && tasks.some((o) => o.id !== t.id && !o.done && o.date === t.date && o.time === t.time);
  return (
    <div className="flex flex-col gap-3">
      <Calendar tasks={tasks} day={day} onDay={setDay} />
      {!sorted.length && <p className="text-sm text-muted text-center py-2">Nada neste dia.</p>}
      {sorted.map((t) => (
        <div key={t.id} className="glass rounded-3xl p-4">
          <TaskRow t={t} onToggle={onToggle}>{clash(t) && <p className="text-sm text-warn">Há outro compromisso neste horário.</p>}</TaskRow>
          <Actions name={t.title} onEdit={() => onEdit(t)} onDelete={() => onDelete(t.id)} onCalendar={t.date ? () => onCalendar(t) : undefined} />
        </div>
      ))}
    </div>
  );
}
