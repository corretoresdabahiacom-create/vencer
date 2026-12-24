import { useRef, useState } from "react";
import { X, Sun, Moon, MonitorSmartphone, Download, Upload, Trash2, RotateCcw, ScrollText } from "lucide-react";
import { PRESETS, DEFAULTS } from "../theme/useTheme.js";
import { exportData, importData, clearAll } from "../api/client.js";
import Icon3D from "./Icon3D.jsx";
import Account from "./Account.jsx";
import { PinSettings } from "./Pin.jsx";
import { removePin } from "../utils/pin.js";
import AlertSettings from "./AlertSettings.jsx";
import { forgetPush } from "../native/pushApi.js";

const MODES = [["light", "Claro", Sun], ["dark", "Noite", Moon], ["auto", "Auto", MonitorSmartphone]];
const STATUS = [["safe", "Em dia"], ["warn", "Atenção"], ["urgent", "Urgente"]];

export default function SettingsModal({ theme, progress, cloud, onClose, onTerms, onLogout, alerts }) {
  const { settings: s, set, reset } = theme;
  const fileRef = useRef(null);
  const [msg, setMsg] = useState("");

  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([exportData()], { type: "application/json" }));
    a.download = `vence-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  async function restore(e) {
    const f = e.target.files[0];
    if (!f) return;
    try { importData(await f.text()); location.reload(); } catch (err) { setMsg(err.message || "Não consegui ler o arquivo."); }
  }
  async function wipe() {
    if (!confirm(cloud.email ? "Apagar os itens deste aparelho e sair da conta? A cópia na nuvem fica (para apagá-la, use Excluir minha conta)." : "Apagar TODOS os seus itens deste aparelho? Isso não pode ser desfeito.")) return;
    if (cloud.email) await cloud.logout();
    await forgetPush(); cloud.forget(); removePin(); clearAll(); location.reload();
  }

  return (
    <>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3"><Icon3D kind="config" size={40} /><h2 className="font-bold text-xl">Ajustes</h2></div>
        <button onClick={onClose} aria-label="Fechar" className="text-muted p-2 -m-2 rounded-full active:scale-90 transition"><X size={22} /></button>
      </div>

      <p className="text-sm font-semibold text-muted mb-2">Aparência</p>
      <div className="grid grid-cols-3 gap-2 mb-5">
        {MODES.map(([id, label, Icon]) => (
          <button key={id} onClick={() => set({ mode: id })} className={`btn-ghost justify-center py-3 ${s.mode === id ? "on" : ""}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <p className="text-sm font-semibold text-muted mb-2">Cor de destaque</p>
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {PRESETS.map(([name, hex]) => (
          <button key={hex} onClick={() => set({ accent: hex })} aria-label={name} title={name}
            className="w-9 h-9 rounded-full transition-transform active:scale-90"
            style={{ background: `linear-gradient(145deg, ${hex}, ${hex}aa)`, boxShadow: s.accent.toLowerCase() === hex.toLowerCase() ? `0 0 0 3px rgb(var(--text)), 0 6px 14px -4px ${hex}` : `0 6px 14px -6px ${hex}, inset 0 1px 1px rgba(255,255,255,.6)`, transform: s.accent.toLowerCase() === hex.toLowerCase() ? "scale(1.15)" : "" }} />
        ))}
        <label className="btn-ghost cursor-pointer">Outra
          <input type="color" value={s.accent} onChange={(e) => set({ accent: e.target.value })} className="w-6 h-6 bg-transparent border-0 p-0 cursor-pointer" />
        </label>
      </div>

      <p className="text-sm font-semibold text-muted mb-2">Cores dos avisos</p>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {STATUS.map(([k, label]) => (
          <label key={k} className="btn-ghost flex-col !rounded-2xl justify-center cursor-pointer">
            {label}
            <input type="color" value={s[k]} onChange={(e) => set({ [k]: e.target.value })} className="w-6 h-6 bg-transparent border-0 p-0 cursor-pointer" />
          </label>
        ))}
      </div>
      <button onClick={reset} className="btn-ghost mb-6"><RotateCcw size={15} /> Restaurar cores padrão</button>

      <p className="text-sm font-semibold text-muted mb-2">Motivação</p>
      <label className="flex items-start gap-3 mb-6 cursor-pointer">
        <input type="checkbox" checked={progress.state.calm} onChange={(e) => progress.setCalm(e.target.checked)} className="mt-1 accent-[rgb(var(--accent))]" style={{ width: 22, height: 22 }} />
        <span className="text-sm leading-snug"><b>Modo calmo</b>: esconde sequência, XP, conquistas, confete e mensagens de parabéns. Os lembretes continuam iguais.</span>
      </label>

      <AlertSettings alerts={alerts} cloud={cloud} />
      <PinSettings />
      <Account cloud={cloud} onTerms={onTerms} onLogout={onLogout} />

      <p className="text-sm font-semibold text-muted mb-2">Seus dados neste aparelho</p>
      <div className="flex flex-wrap gap-2 mb-2">
        <button onClick={backup} className="btn-ghost"><Download size={15} /> Exportar backup</button>
        <button onClick={() => fileRef.current.click()} className="btn-ghost"><Upload size={15} /> Importar backup</button>
        <button onClick={wipe} className="btn-ghost text-urgent"><Trash2 size={15} /> Apagar tudo</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={restore} />
      </div>
      {msg && <p className="text-sm text-urgent mb-2">{msg}</p>}
      <p className="text-xs text-muted mb-5">Sem conta, se desinstalar o app ou limpar o navegador os itens somem. Faça backup de vez em quando.</p>

      <button onClick={onTerms} className="btn-ghost"><ScrollText size={15} /> Termos e Condições</button>
    </>
  );
}
