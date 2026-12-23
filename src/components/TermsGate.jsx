import { useState } from "react";
import { TERMS_SECTIONS, TERMS_VERSION, TERMS_UPDATED_AT } from "../legal/terms.js";
import { Logo } from "./Tabs.jsx";
import { ageFrom } from "../utils/age.js";

// Guarda só o resultado; a data de nascimento não é salva nem enviada.
const BLOCK_KEY = "vence-age-blocked";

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
  const [birth, setBirth] = useState("");
  const [blocked, setBlocked] = useState(() => !!localStorage.getItem(BLOCK_KEY));
  const age = ageFrom(birth);
  const ready = checked && age !== null;

  function submit() {
    if (!ready) return;
    if (age >= 18) return onAccept();
    if (!confirm(`Confirma que você nasceu em ${new Date(birth + "T00:00:00").toLocaleDateString("pt-BR")}?`)) return;
    localStorage.setItem(BLOCK_KEY, "1");
    setBlocked(true);
  }

  if (blocked) return (
    <div className="min-h-screen w-full flex items-center justify-center p-6">
      <div className="glass glass-strong rounded-[2rem] w-full max-w-md p-7 text-center">
        <h1 className="text-2xl font-bold mb-3">Ainda não dá para usar o Vence</h1>
        <p className="text-muted">O Vence é só para maiores de 18 anos. Se precisar de ajuda com contas ou prazos, peça a um responsável.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-3 sm:p-6">
      <div className="glass glass-strong rounded-[2rem] w-full max-w-lg flex flex-col sheet" style={{ height: "min(46rem, 94vh)" }}>
        <div className="px-6 pt-7 pb-4 shrink-0 flex items-center gap-3">
          <Logo size={48} />
          <div>
            <h1 className="text-2xl font-bold leading-tight">Termos e Condições</h1>
            <p className="text-sm text-muted">Leia e aceite para começar. Só para maiores de 18 anos.</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 pb-4"><TermsContent /></div>
        <div className="px-6 pt-4 pb-6 shrink-0 border-t border-[var(--glass-border)]">
          <label className="block mb-3">
            <span className="block text-sm font-semibold mb-1">Sua data de nascimento</span>
            <input type="date" className="input" value={birth} onChange={(e) => setBirth(e.target.value)} autoComplete="off" />
          </label>
          <label className="flex items-start gap-3 mb-4 cursor-pointer">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)}
              className="mt-1 shrink-0 accent-[rgb(var(--accent))]" style={{ width: 22, height: 22 }} />
            <span className="text-base leading-snug">Li e aceito os Termos e Condições e a Política de Privacidade acima.</span>
          </label>
          <button onClick={submit} disabled={!ready} className="btn-primary w-full text-lg">
            Aceitar e continuar
          </button>
        </div>
      </div>
    </div>
  );
}
