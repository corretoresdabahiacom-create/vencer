import { useState } from "react";
import { Check } from "lucide-react";
import { Calendar } from "./Calendar.jsx";
import When, { isPast } from "./When.jsx";
import Actions from "./Actions.jsx";
import Field from "./Field.jsx";
import EmptyState from "./EmptyState.jsx";
import { todayIso } from "../utils/quick.js";

export function TaskForm({ initial, onSubmit }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [date, setDate] = useState(initial?.date || todayIso());
  const [time, setTime] = useState(initial?.time || "");
  const [high, setHigh] = useState(!!initial?.high);
  const same = initial && date === initial.date && time === (initial.time || "");
  const blocked = !title.trim() || (!same && isPast(date, time));
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!blocked) onSubmit({ ...initial, title: title.trim(), date, time, high, done: initial?.done || false }); }}>
      <h2 className="font-semibold text-xl mb-4">{initial ? "Editar tarefa" : "Nova tarefa"}</h2>
      <Field label="O que fazer"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Renovar receita" /></Field>
      <When date={date} time={time} onDate={setDate} onTime={setTime} />
      <label className="flex items-center gap-2 my-3 text-sm"><input type="checkbox" checked={high} onChange={(e) => setHigh(e.target.checked)} style={{ width: 20, height: 20 }} /> Prioridade alta</label>
      <button type="submit" className="btn-primary w-full text-lg mt-2" disabled={blocked}>{initial ? "Salvar" : "Adicionar tarefa"}</button>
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
