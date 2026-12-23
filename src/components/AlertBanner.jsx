import { Check, CircleCheck } from "lucide-react";
import Icon3D from "./Icon3D.jsx";

export default function AlertBanner({ alerts, onAck, onResolve }) {
  if (alerts.length === 0) return null;
  return (
    <div className="glass rounded-3xl p-4 mb-5 rise" style={{ borderColor: "rgb(var(--urgent) / .55)" }}>
      <div className="flex items-center gap-3 mb-3">
        <Icon3D kind="alerta" size={40} />
        <p className="text-base font-bold text-urgent">
          {alerts.length} vencimento{alerts.length > 1 ? "s" : ""} pedindo atenção
        </p>
      </div>
      <div className="flex flex-col gap-3">
        {alerts.map((item) => (
          <div key={`${item.kind}-${item.id}`} className="rounded-2xl p-4 bg-[var(--field)] border border-[var(--glass-border)]">
            <p className="font-semibold text-base">{item.name}</p>
            <p className="text-sm mb-3 text-muted">{item.pending.map((p) => p.label).join(" · ")}</p>
            <div className="flex gap-2 flex-wrap">
              {item.pending.map((cp) => (
                <button key={cp.key} onClick={() => onAck(item.kind, item.id, cp.key)} className="btn-ghost">
                  <Check size={15} /> Ciente
                </button>
              ))}
              <button onClick={() => onResolve(item.kind, item.id)} className="btn-ghost on" style={{ background: "rgb(var(--safe))" }}>
                <CircleCheck size={15} /> Resolvido
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
