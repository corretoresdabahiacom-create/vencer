import { Trash2, CalendarPlus, Pencil } from "lucide-react";

// Botões com texto, para ficar claro o que cada um faz. Excluir sempre pede confirmação.
const cls = "flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm text-muted bg-text/5 active:scale-95 transition";

export default function Actions({ onEdit, onCalendar, onDelete, name }) {
  return (
    <div className="flex gap-2 mt-3">
      <button onClick={onEdit} className={cls}><Pencil size={16} /> Editar</button>
      {onCalendar && <button onClick={onCalendar} className={cls}><CalendarPlus size={16} /> Agenda</button>}
      <button onClick={() => confirm(`Excluir "${name}"?`) && onDelete()} className={cls}><Trash2 size={16} /> Excluir</button>
    </div>
  );
}
