import { useState } from "react";
import { Users, Share2, UserPlus, LogOut, RefreshCw } from "lucide-react";
import Icon3D from "./Icon3D.jsx";
import { levelOf } from "../gamification/progress.js";

const link = (code) => `${location.origin}/?convite=${code}`;

export default function Friends({ s }) {
  const [nick, setNick] = useState("");
  const [code, setCode] = useState(new URLSearchParams(location.search).get("convite") || "");
  const [ok, setOk] = useState(false);

  if (!s.acc) return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-center gap-3 mb-2"><Icon3D kind="estrela" size={44} /><h2 className="font-semibold text-lg">Ranking com amigos</h2></div>
      <p className="text-sm text-muted mb-3">Opcional. Só o seu apelido, XP e sequência vão para o servidor. Suas garantias, valores e fotos continuam só no seu aparelho.</p>
      <input className="input mb-2" value={nick} maxLength={20} onChange={(e) => setNick(e.target.value)} placeholder="Escolha um apelido" aria-label="Apelido" />
      <input className="input mb-3" value={code} maxLength={6} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Código de convite (se tiver)" aria-label="Código de convite" />
      <label className="flex items-start gap-2 text-sm mb-3"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} className="mt-1" style={{ width: 20, height: 20 }} /> Concordo em enviar meu apelido, XP e sequência. Quem tiver meu código poderá vê-los.</label>
      <button className="btn-primary w-full" disabled={!ok || nick.trim().length < 2 || s.busy} onClick={() => s.join(nick, code)}>Entrar no ranking</button>
      {s.error && <p className="text-sm text-urgent mt-2">{s.error}</p>}
    </section>
  );

  const invite = async () => {
    const text = `Entra no meu ranking do Vence! Código: ${s.acc.code}`;
    try { navigator.share ? await navigator.share({ text, url: link(s.acc.code) }) : await navigator.clipboard.writeText(`${text} ${link(s.acc.code)}`); } catch { /* cancelado */ }
  };
  return (
    <section className="glass rounded-3xl p-5">
      <div className="flex items-center gap-3 mb-3">
        <Icon3D kind="estrela" size={44} />
        <h2 className="font-semibold text-lg flex-1">Ranking com amigos</h2>
        <button onClick={() => s.sync()} aria-label="Atualizar" className="p-2 rounded-full text-muted active:scale-90 transition"><RefreshCw size={18} /></button>
      </div>
      <ol className="flex flex-col gap-2 mb-3">
        {(s.ranking || []).map((r, i) => (
          <li key={i} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${r.me ? "bg-accent/15" : ""}`}>
            <span className="w-6 text-center font-semibold">{i + 1}</span>
            <span className="flex-1 truncate">{r.nick}{r.me ? " (você)" : ""}</span>
            <span className="text-sm text-muted">Nv {levelOf(r.xp)} · {r.streak}d · {r.xp} XP</span>
          </li>
        ))}
      </ol>
      {s.ranking?.length === 1 && <p className="text-sm text-muted mb-3">Você ainda está sozinho. Convide alguém com o botão abaixo.</p>}
      <div className="flex gap-2 mb-2">
        <button className="btn-primary flex-1" onClick={invite}><Share2 size={16} /> Convidar (código {s.acc.code})</button>
      </div>
      <div className="flex gap-2">
        <input className="input flex-1" value={code} maxLength={6} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Código de um amigo" aria-label="Código de um amigo" />
        <button className="btn-ghost" disabled={code.length < 6 || s.busy} onClick={async () => { await s.addFriend(code); setCode(""); }}><UserPlus size={16} /> Adicionar</button>
      </div>
      {s.error && <p className="text-sm text-urgent mt-2">{s.error}</p>}
      <button className="text-sm text-muted underline mt-3 flex items-center gap-1" onClick={() => confirm("Sair do ranking apaga seu apelido e XP do servidor. Continuar?") && s.leave()}><LogOut size={14} /> Sair e apagar meus dados do ranking</button>
    </section>
  );
}
