import { useState } from "react";
import Icon3D from "./Icon3D.jsx";

export const TABS = [
  { id: "painel", label: "Início", kind: "painel" },
  { id: "dinheiro", label: "Dinheiro", kind: "dinheiro" },
  { id: "tarefas", label: "Tarefas", kind: "tarefa" },
  { id: "garantias", label: "Vencimentos", kind: "prazo", also: ["assinaturas", "prazos"] },
];

// Mobile: barra de vidro flutuante embaixo. Desktop (>= md): barra lateral de vidro.
export default function Tabs({ active, onChange, onSettings }) {
  return (
    <>
      <nav
        className="md:hidden fixed left-3 right-3 z-40 glass glass-strong rounded-[1.75rem] px-2 py-2 flex"
        style={{ bottom: "calc(10px + env(safe-area-inset-bottom, 0px))" }}
        aria-label="Navegação"
      >
        {TABS.map(({ id, label, kind, also }) => {
          const on = active === id || also?.includes(active);
          return (
            <button key={id} onClick={() => onChange(id)} aria-current={on ? "page" : undefined}
              className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-2xl transition-all duration-300 ${on ? "bg-accent/15 -translate-y-1" : "opacity-70"}`}>
              <Icon3D kind={kind} size={on ? 34 : 28} tilt />
              <span className={`text-[11px] ${on ? "font-semibold" : "text-muted"}`}>{label}</span>
            </button>
          );
        })}
      </nav>

      <nav className="hidden md:flex md:flex-col fixed top-4 left-4 bottom-4 w-60 glass glass-strong rounded-[2rem] z-40 pt-7 px-4 pb-5" aria-label="Navegação">
        <div className="flex items-center gap-3 px-2 mb-8">
          <Logo />
          <p className="text-2xl font-bold tracking-tight">Vence</p>
        </div>
        {TABS.map(({ id, label, kind, also }) => {
          const on = active === id || also?.includes(active);
          return (
            <button key={id} onClick={() => onChange(id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl mb-1.5 text-base text-left transition-all duration-300 ${on ? "bg-accent/15 font-semibold translate-x-1" : "text-muted hover:bg-text/5"}`}>
              <Icon3D kind={kind} size={34} />
              {label}
            </button>
          );
        })}
        <button onClick={onSettings} className="mt-auto flex items-center gap-3 px-3 py-2.5 rounded-2xl text-base text-muted hover:bg-text/5 transition">
          <Icon3D kind="config" size={34} /> Ajustes
        </button>
      </nav>
    </>
  );
}

export function Logo({ size = 40 }) {
  const [n, setN] = useState(0);
  return (
    <span key={n} onPointerDown={() => setN((x) => x + 1)} className={`${n ? "flip" : ""} inline-flex items-center justify-center text-white font-extrabold shrink-0`}
      style={{ width: size, height: size, borderRadius: "30%", fontSize: size * 0.5,
        background: "linear-gradient(145deg, rgb(var(--accent)), rgb(var(--accent) / .6))",
        boxShadow: "0 8px 18px -6px rgb(var(--accent) / .8), inset 0 2px 2px rgba(255,255,255,.6), inset 0 -4px 6px rgba(0,0,0,.2)" }}>
      V
    </span>
  );
}
