import Icon3D from "./Icon3D.jsx";

export default function CleanStreakBanner({ cleanStreak }) {
  if (!cleanStreak?.ready) return null;
  const { confirmedCount, totalConfirmations } = cleanStreak;
  return (
    <div className="glass rounded-3xl p-4 mb-4 flex items-center gap-3 rise" style={{ borderColor: "rgb(var(--safe) / .55)" }}>
      <Icon3D kind="selo" size={48} />
      <div>
        <p className="text-base font-bold text-safe">Assinatura enxuta</p>
        <p className="text-sm text-muted mt-0.5">
          Você confirmou usar {confirmedCount} assinatura{confirmedCount > 1 ? "s" : ""} ({totalConfirmations} confirmaç{totalConfirmations > 1 ? "ões" : "ão"}). Nada de gordura por aqui.
        </p>
      </div>
    </div>
  );
}
