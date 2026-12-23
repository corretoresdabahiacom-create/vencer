import { useRef, useEffect } from "react";
import { ShieldCheck, RefreshCcw, CalendarClock, LayoutDashboard, Bell, Settings, Trophy, Ghost, Wallet, ListChecks, Flame, Star, Shield } from "lucide-react";

// Ícone "3D": ladrilho com gradiente, brilho e sombra de volume; inclina seguindo o ponteiro.
export const KINDS = {
  garantia:   { Icon: ShieldCheck,     c1: "#5EEAD4", c2: "#059669", mid: "#10B981" },
  assinatura: { Icon: RefreshCcw,      c1: "#A5B4FC", c2: "#4F46E5", mid: "#6366F1" },
  prazo:      { Icon: CalendarClock,   c1: "#FCD34D", c2: "#D97706", mid: "#F59E0B" },
  painel:     { Icon: LayoutDashboard, c1: "#F9A8D4", c2: "#DB2777" },
  alerta:     { Icon: Bell,            c1: "#FDA4AF", c2: "#E11D48" },
  config:     { Icon: Settings,        c1: "#CBD5E1", c2: "#475569" },
  selo:       { Icon: Trophy,          c1: "#86EFAC", c2: "#16A34A" },
  chama:      { Icon: Flame,           c1: "#FDBA74", c2: "#EA580C" },
  estrela:    { Icon: Star,            c1: "#FDE68A", c2: "#CA8A04" },
  escudo:     { Icon: Shield,          c1: "#7DD3FC", c2: "#0369A1" },
  dinheiro:   { Icon: Wallet,          c1: "#86EFAC", c2: "#15803D" },
  tarefa:     { Icon: ListChecks,      c1: "#7DD3FC", c2: "#2563EB" },
  zumbi:      { Icon: Ghost,           c1: "#FDBA74", c2: "#EA580C" },
};

export default function Icon3D({ kind, size = 44, className = "" }) {
  const ref = useRef(null);
  const { Icon, c1, c2 } = KINDS[kind];
  useEffect(() => {
    const host = ref.current?.closest("button, label, [data-press]") || ref.current;
    // Reinicia a animação sem recriar o elemento: recriar no meio do toque fazia o clique se perder.
    const press = () => { const el = ref.current; el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); };
    host.addEventListener("pointerdown", press);
    return () => host.removeEventListener("pointerdown", press);
  }, []);
  return (
    <span className={`inline-block shrink-0 ${className}`} style={{ width: size, height: size }}>
      <span
        ref={ref}
        className="relative flex items-center justify-center w-full h-full"
        style={{
          borderRadius: "30%",
          background: `linear-gradient(145deg, ${c1}, ${c2})`,
          boxShadow: `0 ${size * 0.2}px ${size * 0.35}px -${size * 0.1}px ${c2}aa, inset 0 2px 2px rgba(255,255,255,.7), inset 0 -${size * 0.09}px ${size * 0.14}px rgba(0,0,0,.28)`,
          transformStyle: "preserve-3d",
        }}
      >
        <span className="absolute inset-x-[8%] top-[5%] h-[42%] pointer-events-none"
          style={{ borderRadius: "40% 40% 60% 60%", background: "linear-gradient(180deg, rgba(255,255,255,.65), rgba(255,255,255,0))" }} />
        <Icon size={size * 0.5} color="#fff" strokeWidth={2.3}
          style={{ filter: "drop-shadow(0 2px 2px rgba(0,0,0,.35))", transform: "translateZ(12px)" }} />
      </span>
    </span>
  );
}
