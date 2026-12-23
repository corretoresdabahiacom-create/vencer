import Account from "./Account.jsx";
import { Logo } from "./Tabs.jsx";
import { ThemeToggle } from "./Toggles.jsx";

// Entrada do app. A conta é opcional: serve para a cópia na nuvem, não tranca os dados do aparelho.
export default function Login({ cloud, theme, onGuest, onTerms }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      <div className="glass glass-strong sheet rounded-[2rem] w-full max-w-md p-6">
        <div className="absolute top-5 right-5 z-10"><ThemeToggle theme={theme} /></div>
        <div className="flex flex-col items-center text-center mb-3">
          <Logo size={72} />
          <h1 className="text-3xl font-bold mt-3">Vence</h1>
          <p className="text-muted">Entre para guardar uma cópia dos seus itens.</p>
        </div>
        <Account cloud={cloud} onTerms={onTerms} startOpen />
        <button onClick={onGuest} className="btn-primary w-full">Continuar sem conta</button>
        <p className="text-xs text-muted text-center mt-3">Sem conta, tudo fica só neste aparelho. Uso permitido a partir de 18 anos.</p>
      </div>
    </div>
  );
}
