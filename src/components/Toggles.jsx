import { useSyncExternalStore } from "react";
import { Eye, EyeOff } from "lucide-react";
import { isHidden, setHidden, subscribeHidden } from "../utils/brl.js";

export const useHidden = () => useSyncExternalStore(subscribeHidden, isHidden);

export function EyeToggle() {
  const hidden = useHidden();
  return (
    <button type="button" onClick={() => setHidden(!hidden)} aria-pressed={hidden} aria-label={hidden ? "Mostrar valores" : "Ocultar valores"}
      className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-muted bg-[var(--field)] border border-[var(--glass-border)] active:scale-90 transition">
      {hidden ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );
}

export function ThemeToggle({ theme }) {
  const dark = theme.resolved === "dark";
  return (
    <button type="button" onClick={() => theme.set({ mode: dark ? "light" : "dark" })} aria-label={dark ? "Usar modo claro" : "Usar modo escuro"}
      className={`theme-toggle ${dark ? "is-dark" : ""}`}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <mask id="moon-cut"><rect width="24" height="24" fill="#fff" /><circle className="cut" cx="26" cy="2" r="7" fill="#000" /></mask>
        <circle className="orb" cx="12" cy="12" r="5" fill="currentColor" mask="url(#moon-cut)" />
        <g className="rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />
        </g>
      </svg>
    </button>
  );
}
