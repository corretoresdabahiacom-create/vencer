import { useState } from "react";
import { TERMS_SECTIONS, TERMS_VERSION, TERMS_UPDATED_AT } from "../legal/terms.js";
import { Logo } from "./Tabs.jsx";

export function TermsContent() {
  return (
    <div className="flex flex-col gap-5">
      {TERMS_SECTIONS.map((s) => (
        <div key={s.title}>
          <h3 className="font-semibold text-base mb-1.5">{s.title}</h3>
          <p className="text-sm text-muted whitespace-pre-line leading-relaxed">{s.body}</p>
        </div>
      ))}
      <p className="text-xs text-muted pt-2 border-t border-[var(--glass-border)]">
        Versão {TERMS_VERSION} · atualizado em {new Date(TERMS_UPDATED_AT).toLocaleDateString("pt-BR")}
      </p>
    </div>
  );
}

// Bloqueia o uso até o usuário marcar que leu e aceita.
export default function TermsGate({ onAccept }) {
  const [checked, setChecked] = useState(false);
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-3 sm:p-6">
      <div className="glass glass-strong rounded-[2rem] w-full max-w-lg flex flex-col sheet" style={{ height: "min(46rem, 94vh)" }}>
        <div className="px-6 pt-7 pb-4 shrink-0 flex items-center gap-3">
          <Logo size={48} />
          <div>
            <h1 className="text-2xl font-bold leading-tight">Termos e Condições</h1>
            <p className="text-sm text-muted">Leia e aceite para começar a usar o Vence.</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-4"><TermsContent /></div>
        <div className="px-6 pt-4 pb-6 shrink-0 border-t border-[var(--glass-border)]">
          <label className="flex items-start gap-3 mb-4 cursor-pointer">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)}
              className="mt-1 shrink-0 accent-[rgb(var(--accent))]" style={{ width: 22, height: 22 }} />
            <span className="text-base leading-snug">Li e aceito os Termos e Condições e a Política de Privacidade acima.</span>
          </label>
          <button onClick={() => checked && onAccept()} disabled={!checked} className="btn-primary w-full text-lg">
            Aceitar e continuar
          </button>
        </div>
      </div>
    </div>
  );
}
