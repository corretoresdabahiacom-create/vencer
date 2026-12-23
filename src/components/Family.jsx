import { useEffect, useState } from "react";
import { RefreshCw, Trash2, X } from "lucide-react";
import qrcode from "qrcode-generator";
import Field from "./Field.jsx";
import Account from "./Account.jsx";
import { brl } from "../utils/brl.js";
import { EyeToggle } from "./Toggles.jsx";
import { familyCall, inviteLink, pendingInvite, dropInvite } from "../social/familyApi.js";

const STATUS = [["active", "Ativo"], ["suspended", "Suspenso"], ["blocked", "Bloqueado"]];
const br = (d) => new Date(d + "T00:00:00").toLocaleDateString("pt-BR");

function Qr({ text }) {
  const q = qrcode(0, "M"); q.addData(text); q.make();
  return <img alt="QR Code do convite" className="w-full max-w-[16rem] mx-auto rounded-2xl" style={{ imageRendering: "pixelated" }} src={q.createDataURL(6, 16)} />;
}

function Check({ on, onChange, children }) {
  return <label className="flex items-center gap-2 text-sm py-1"><input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} style={{ width: 20, height: 20 }} /> {children}</label>;
}

export default function Family({ cloud, onClose, onTerms }) {
  const [data, setData] = useState(null), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const [name, setName] = useState(""), [fam, setFam] = useState(""), [token, setToken] = useState(""), [preview, setPreview] = useState(null);
  const [item, setItem] = useState({ kind: "tarefa", title: "", amount: "", date: "" });
  const invite = pendingInvite();

  const run = async (fn) => { setBusy(true); setMsg(""); try { await fn(); } catch (e) { setMsg(e.message); } setBusy(false); };
  const load = async () => { const d = await familyCall(cloud, "me"); setData(d); return d; };
  const call = (action, body) => run(async () => { await familyCall(cloud, action, body); await load(); });

  useEffect(() => { cloud.load().catch(() => setMsg("Sem internet.")); }, []);
  useEffect(() => {
    if (!cloud.email) return setData(null);
    run(async () => {
      const d = await load();
      if (invite && d.family) { dropInvite(); setMsg("Você já participa de uma família. Saia dela para aceitar outro convite."); }
      else if (invite) try { setPreview(await familyCall(cloud, "preview", { token: invite })); } catch (e) { dropInvite(); throw e; }
    });
  }, [cloud.email]);

  async function newInvite() {
    await run(async () => setToken((await familyCall(cloud, "invite")).token));
  }
  function add(e) {
    e.preventDefault();
    if (!item.title.trim()) return;
    call("add", { ...item, amount: Number(String(item.amount).replace(/\./g, "").replace(",", ".")) || 0 });
    setItem({ ...item, title: "", amount: "", date: "" });
  }

  const head = (
    <div className="flex items-center justify-between gap-2 mb-4">
      <h2 className="font-bold text-xl break-words min-w-0">{data?.family ? `Família ${data.family}` : "Modo família"}</h2>
      <div className="flex gap-1 shrink-0">
        {data?.family && <button onClick={() => run(load)} aria-label="Atualizar" className="p-2 text-muted"><RefreshCw size={18} /></button>}
        <button onClick={onClose} aria-label="Fechar" className="p-2 text-muted"><X size={22} /></button>
      </div>
    </div>
  );
  const error = msg && <p className="text-sm text-urgent my-2" role="alert">{msg}</p>;

  if (!cloud.email) return <>{head}<p className="text-sm mb-3">{invite ? "Você recebeu um convite. Crie sua conta (ou entre) para participar." : "Para usar o modo família, entre ou crie sua conta."}</p><Account cloud={cloud} onTerms={onTerms} startOpen />{error}</>;
  if (!data) return <>{head}<p className="text-sm text-muted">{busy ? "Carregando..." : ""}</p>{error}<button className="btn-ghost" onClick={() => run(load)}>Tentar de novo</button></>;

  if (!data.family) return (
    <>
      {head}
      <p className="text-sm text-muted mb-3">Só o que for anotado aqui é compartilhado. Seus itens pessoais continuam só seus.</p>
      <Field label="Seu nome (como a família vai ver)"><input className="input" maxLength={20} value={name} onChange={(e) => setName(e.target.value)} /></Field>
      {preview ? (
        <>
          <p className="text-sm mb-2">Convite para a família <b>{preview.family}</b>. Quem criou a família verá seu nome e e-mail e pode suspender seu acesso.</p>
          <button disabled={busy || name.trim().length < 2} className="btn-primary w-full" onClick={() => run(async () => { await familyCall(cloud, "join", { token: invite, name }); dropInvite(); setPreview(null); await load(); })}>Entrar na família</button>
          <button className="btn-ghost w-full justify-center mt-2" onClick={() => { dropInvite(); setPreview(null); }}>Recusar convite</button>
        </>
      ) : (
        <>
          <Field label="Nome da família"><input className="input" maxLength={30} value={fam} onChange={(e) => setFam(e.target.value)} placeholder="Ex: Silva" /></Field>
          <button disabled={busy || name.trim().length < 2 || fam.trim().length < 2} className="btn-primary w-full" onClick={() => call("create", { family: fam, name })}>Criar família</button>
        </>
      )}
      {error}
    </>
  );

  const owner = data.role === "owner";
  const leave = () => confirm(owner ? "Excluir a família? A lista compartilhada e os acessos de todos serão apagados." : "Sair da família?") && call("leave");
  if (data.status !== "active") return <>{head}<p className="text-sm mb-3">Seu acesso está suspenso por quem criou a família.</p><button onClick={leave} className="btn-ghost text-urgent">Sair da família</button>{error}</>;

  const link = token && inviteLink(token);
  const kinds = [data.see_tasks && ["tarefa", "Tarefa"], data.see_bills && ["conta", "Conta"]].filter(Boolean);
  const kind = kinds.some(([k]) => k === item.kind) ? item.kind : kinds[0]?.[0];
  return (
    <>
      {head}
      {data.can_edit && kind && (
        <form onSubmit={add} className="mb-4">
          <div className="flex gap-2 mb-2">{kinds.map(([k, l]) => <button type="button" key={k} onClick={() => setItem({ ...item, kind: k })} className={`btn-ghost flex-1 justify-center ${kind === k ? "on" : ""}`}>{l}</button>)}</div>
          <input className="input mb-2" maxLength={80} aria-label="O que é" placeholder="O que é" value={item.title} onChange={(e) => setItem({ ...item, kind, title: e.target.value })} />
          {kind === "conta" && <input className="input mb-2" inputMode="decimal" aria-label="Valor" placeholder="R$" value={item.amount} onChange={(e) => setItem({ ...item, kind, amount: e.target.value })} />}
          <input type="date" className="input mb-2" aria-label="Data" value={item.date} onChange={(e) => setItem({ ...item, kind, date: e.target.value })} />
          <button className="btn-primary w-full" disabled={busy}>Adicionar para a família</button>
        </form>
      )}
      {data.items.some((i) => i.kind === "conta") && <div className="flex justify-end mb-1"><EyeToggle /></div>}
      {!data.items.length && <p className="text-sm text-muted mb-3">Nada compartilhado ainda.</p>}
      {data.items.map((i) => (
        <div key={i.id} className="flex items-center gap-2 py-2 border-b border-[var(--glass-border)]">
          <input type="checkbox" aria-label={`Concluir ${i.title}`} checked={!!i.done} disabled={!data.can_edit} onChange={() => call("toggle", { id: i.id })} style={{ width: 22, height: 22 }} />
          <div className="flex-1 min-w-0">
            <p className={`text-sm break-words ${i.done ? "line-through text-muted" : ""}`}>{i.title}{i.kind === "conta" && ` · ${brl(i.amount)}`}</p>
            <p className="text-xs text-muted">{i.kind === "conta" ? "Conta" : "Tarefa"}{i.date && ` · ${br(i.date)}`} · {i.author}</p>
          </div>
          {data.can_edit && <button aria-label={`Excluir ${i.title}`} className="p-2 text-muted" onClick={() => confirm(`Excluir "${i.title}"?`) && call("delete", { id: i.id })}><Trash2 size={16} /></button>}
        </div>
      ))}

      <h3 className="font-semibold mt-4 mb-2">Pessoas</h3>
      {data.members.map((m) => (
        <div key={m.uid || m.name} className="mb-3">
          <p className="text-sm break-words"><b>{m.name}</b>{m.role === "owner" ? " (criou a família)" : ""}{owner && m.role !== "owner" ? ` · ${m.email}` : ""}</p>
          {owner && m.role !== "owner" && (
            <div className="rounded-2xl bg-[var(--field)] p-3 mt-1">
              <div className="flex gap-1 mb-2">{STATUS.map(([s, l]) => <button key={s} onClick={() => call("manage", { uid: m.uid, status: s })} aria-pressed={m.status === s} className={`btn-ghost flex-1 justify-center !px-1 !text-xs ${m.status === s ? "on" : ""}`}>{l}</button>)}</div>
              <Check on={!!m.see_tasks} onChange={(v) => call("manage", { uid: m.uid, see_tasks: v })}>Vê tarefas</Check>
              <Check on={!!m.see_bills} onChange={(v) => call("manage", { uid: m.uid, see_bills: v })}>Vê contas e valores</Check>
              <Check on={!!m.can_edit} onChange={(v) => call("manage", { uid: m.uid, can_edit: v })}>Pode adicionar e alterar</Check>
              <button className="text-sm text-urgent underline mt-1" onClick={() => confirm(`Remover ${m.name}?`) && call("manage", { uid: m.uid, remove: true })}>Remover</button>
            </div>
          )}
        </div>
      ))}

      {owner && (
        <div className="mt-3">
          <button className="btn-primary w-full" disabled={busy} onClick={newInvite}>Convidar pessoa</button>
          {link && (
            <div className="mt-3 text-center">
              <Qr text={link} />
              <p className="text-xs text-muted my-2">Vale para uma pessoa, por 48 horas. Envie só para quem você quer na família.</p>
              <a className="btn-ghost justify-center w-full" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Entre na minha família no Vence (link pessoal, vale 48h): ${link}`)}`}>Enviar pelo WhatsApp</a>
              <button className="btn-ghost justify-center w-full mt-2" onClick={() => navigator.clipboard.writeText(link).then(() => setMsg("Link copiado."), () => setMsg("Não consegui copiar."))}>Copiar link</button>
            </div>
          )}
        </div>
      )}
      {error}
      <button onClick={leave} className="btn-ghost text-urgent mt-4">{owner ? "Excluir família" : "Sair da família"}</button>
    </>
  );
}
