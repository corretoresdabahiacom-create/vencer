import { useState } from "react";
import { Trash2 } from "lucide-react";
import Ring from "./Ring.jsx";
import Icon3D from "./Icon3D.jsx";

const TONE_TEXT = { safe: "text-safe bg-safe/15", warn: "text-warn bg-warn/15", urgent: "text-urgent bg-urgent/15" };

export default function Card({ item, subtitle, tag, onDelete, index = 0 }) {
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
        <button onClick={onDelete} aria-label="Excluir" className="shrink-0 p-2.5 rounded-full text-muted hover:text-urgent hover:bg-urgent/10 active:scale-90 transition">
          <Trash2 size={20} />
        </button>
      </div>
      <div className="mt-3">
        <span className={`pill ${TONE_TEXT[tone]}`}>{item.status.label}</span>
      </div>
    </div>
  );
}
