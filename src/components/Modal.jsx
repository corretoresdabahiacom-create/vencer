import { useEffect } from "react";

export default function Modal({ children, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 flex items-end sm:items-center justify-center z-50 fade bg-[rgba(8,8,30,.45)] backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="glass glass-strong sheet w-full sm:w-[28rem] rounded-t-[2rem] sm:rounded-[2rem] p-6 max-h-[92vh] overflow-y-auto"
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
