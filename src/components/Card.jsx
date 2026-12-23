import { useState } from "react";
import { Trash2, CalendarPlus, Pencil } from "lucide-react";
import Modal from "./Modal.jsx";
import Ring from "./Ring.jsx";
import Icon3D from "./Icon3D.jsx";

const TONE_TEXT = { safe: "text-safe bg-safe/15", warn: "text-warn bg-warn/15", urgent: "text-urgent bg-urgent/15" };

export default function Card({ item, subtitle, tag, onDelete, onCalendar, onEdit, index = 0 }) {
  const [photo, setPhoto] = useState(false);
  const tone = item.status.tone;
  const [play, setPlay] = useState(0);
  return (
    <div onPointerDown={() => setPlay((x) => x + 1)} className="glass glass-lift rounded-3xl p-4 rise" style={{ animationDelay: `${index * 70}ms` }}>
      <div className="flex items-center gap-4">
        <Ring fraction={item.fraction} tone={tone} play={play}>
          <Icon3D kind={item.kind} size={30} />
        </Ring>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-lg truncate">{item.name}</p>
          {tag && <p className="text-sm text-muted">{tag}</p>}
          <p className="text-sm text-muted mt-0.5">{subtitle}</p>
        </div>
        {item.photo && (
          <button onClick={() => setPhoto(true)} aria-label="Ver nota fiscal" className="shrink-0 w-10 h-10 rounded-xl overflow-hidden border border-[var(--glass-border)]">
            <img src={item.photo} alt="" className="w-full h-full object-cover" />
          </button>
        )}
        <button onClick={onEdit} aria-label="Editar" title="Editar" className="shrink-0 p-2.5 rounded-full text-muted hover:text-accent hover:bg-accent/10 active:scale-90 transition">
          <Pencil size={20} />
        </button>
        <button onClick={onCalendar} aria-label="Adicionar à agenda do celular" title="Adicionar à agenda" className="shrink-0 p-2.5 rounded-full text-muted hover:text-accent hover:bg-accent/10 active:scale-90 transition">
          <CalendarPlus size={20} />
        </button>
        <button onClick={onDelete} aria-label="Excluir" className="shrink-0 p-2.5 rounded-full text-muted hover:text-urgent hover:bg-urgent/10 active:scale-90 transition">
          <Trash2 size={20} />
        </button>
      </div>
      <div className="mt-3">
        <span className={`pill ${TONE_TEXT[tone]}`}>{item.status.label}</span>
      </div>
      {photo && (
        <Modal onClose={() => setPhoto(false)}>
          <img src={item.photo} alt={`Nota fiscal de ${item.name}`} className="w-full rounded-2xl" />
          <button onClick={() => setPhoto(false)} className="btn-primary w-full mt-4">Fechar</button>
        </Modal>
      )}
    </div>
  );
}
