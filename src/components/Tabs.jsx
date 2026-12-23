import Icon3D from "./Icon3D.jsx";
import icon from "../../public/icons/icon.svg?inline";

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
      <div className="nav-shade md:hidden" aria-hidden="true" />
      <nav
        className="md:hidden fixed left-3 right-3 z-40 glass glass-strong rounded-[1.75rem] px-1.5 py-2 flex"
        style={{ bottom: "var(--nav-gap)" }}
        aria-label="Navegação"
      >
        {TABS.map(({ id, label, kind, also }) => {
          const on = active === id || also?.includes(active);
          return (
            <button key={id} onClick={() => onChange(id)} aria-current={on ? "page" : undefined}
              className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-2xl transition-all duration-300 ${on ? "bg-accent/15 -translate-y-1" : "opacity-80"}`}>
              <Icon3D kind={kind} size={on ? 40 : 34} tilt />
              <span className={`text-[clamp(11px,3.3vw,14px)] leading-tight ${on ? "font-semibold" : "text-muted"}`}>{label}</span>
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
  const flip = (e) => { const el = e.currentTarget; el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); };
  return (
    <span onPointerDown={flip} className="inline-block shrink-0" style={{ width: size, height: size }}>
      <img src={icon} alt="Vence" width={size} height={size} style={{ filter: "drop-shadow(0 8px 10px rgba(67,56,202,.45))" }} />
    </span>
  );
}
