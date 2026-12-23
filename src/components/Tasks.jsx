import { useState } from "react";
import { Check } from "lucide-react";
import Actions from "./Actions.jsx";
import Field from "./Field.jsx";
import EmptyState from "./EmptyState.jsx";
import { todayIso } from "../utils/quick.js";

export function TaskForm({ initial, onSubmit }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [date, setDate] = useState(initial?.date || "");
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (title.trim()) onSubmit({ ...initial, title: title.trim(), date, done: initial?.done || false }); }}>
      <h2 className="font-semibold text-xl mb-4">{initial ? "Editar tarefa" : "Nova tarefa"}</h2>
      <Field label="O que fazer"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Renovar receita" /></Field>
      <Field label="Para quando (opcional)"><input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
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
        {t.date && <p className={`text-sm ${late ? "text-urgent" : "text-muted"}`}>{late ? "Atrasada · " : ""}{new Date(t.date + "T00:00:00").toLocaleDateString("pt-BR")}</p>}
        {children}
      </div>
    </div>
  );
}

export default function Tasks({ tasks, onToggle, onEdit, onDelete, onCalendar }) {
  if (!tasks.length) return <EmptyState kind="tarefa" text="Nenhuma tarefa. Toque em Adicionar. Ex: renovar receita, pagar boleto, levar o carro na revisão." />;
  const sorted = [...tasks].sort((a, b) => a.done - b.done || (a.date || "9999").localeCompare(b.date || "9999"));
  return (
    <div className="flex flex-col gap-3">
      {sorted.map((t) => (
        <div key={t.id} className="glass rounded-3xl p-4">
          <TaskRow t={t} onToggle={onToggle} />
          <Actions name={t.title} onEdit={() => onEdit(t)} onDelete={() => onDelete(t.id)} onCalendar={t.date ? () => onCalendar(t) : undefined} />
        </div>
      ))}
    </div>
  );
}
