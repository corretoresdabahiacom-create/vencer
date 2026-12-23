import Icon3D from "./Icon3D.jsx";

export default function EmptyState({ kind, text, children }) {
  return (
    <div className="glass rounded-3xl p-8 text-center rise flex flex-col items-center gap-4">
      <Icon3D kind={kind} size={64} />
      <p className="text-base leading-relaxed text-muted">{text}</p>
      {children}
    </div>
  );
}
