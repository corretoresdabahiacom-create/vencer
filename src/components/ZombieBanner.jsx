import { X } from "lucide-react";
import Icon3D from "./Icon3D.jsx";
import { EyeToggle } from "./Toggles.jsx";
import { typed } from "../utils/brl.js";

export default function ZombieBanner({ zombies, onKeep, onCancel }) {
  if (!zombies || zombies.length === 0) return null;
  return (
    <div className="glass rounded-3xl p-4 mb-4 rise" style={{ borderColor: "rgb(var(--warn) / .55)" }}>
      <div className="flex items-center gap-3 mb-1">
        <Icon3D kind="zumbi" size={40} />
        <p className="text-base font-bold text-warn flex-1">Assinatura esquecida?</p>
        <EyeToggle />
      </div>
      <p className="text-sm text-muted mb-3">Sem sinal de uso há mais de 60 dias. Vale conferir se ainda compensa.</p>
      <div className="flex flex-col gap-3">
        {zombies.map((s) => (
          <div key={s.id} className="rounded-2xl p-4 bg-[var(--field)] border border-[var(--glass-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-base">{s.name}</p>
              <p className="text-sm text-muted">{s.daysSinceUse} dias sem uso · {typed(s.amount)}/{s.frequency === "anual" ? "ano" : "mês"}</p>
            </div>
            <div className="flex gap-2 shrink-0 flex-wrap">
              <button onClick={() => onKeep(s.id)} className="btn-ghost">Ainda uso</button>
              <button onClick={() => onCancel(s.id)} className="btn-ghost on" style={{ background: "rgb(var(--urgent))" }}>
                <X size={15} /> Cancelar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
