export default function Field({ label, children }) {
  return (
    <label className="block mb-4">
      <span className="block text-sm font-medium mb-1.5 text-muted">{label}</span>
      {children}
    </label>
  );
}
