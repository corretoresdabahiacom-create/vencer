import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";
import Icon3D from "./Icon3D.jsx";

const KEY = "vence-install-dismissed";

// Convida a instalar na tela inicial: Android/Chrome (botão) e iPhone (instrução).
export default function InstallBanner() {
  const [evt, setEvt] = useState(null);
  const [hidden, setHidden] = useState(() => !!localStorage.getItem(KEY));
  useEffect(() => {
    const on = (e) => { e.preventDefault(); setEvt(e); };
    addEventListener("beforeinstallprompt", on);
    return () => removeEventListener("beforeinstallprompt", on);
  }, []);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (hidden || standalone || (!evt && !ios)) return null;
  const close = () => { localStorage.setItem(KEY, "1"); setHidden(true); };
  return (
    <div className="glass rounded-3xl p-4 flex items-center gap-3">
      <Icon3D kind="painel" size={44} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold">Instale o Vence</p>
        <p className="text-sm text-muted">{evt ? "Abra direto da tela inicial, como um app." : "Toque em Compartilhar e depois em “Adicionar à Tela de Início”."}</p>
      </div>
      {evt && <button onClick={() => evt.prompt()} className="btn-primary !py-2.5 !px-4"><Download size={16} /> Instalar</button>}
      <button onClick={close} aria-label="Dispensar" className="p-1.5 text-muted"><X size={18} /></button>
    </div>
  );
}
