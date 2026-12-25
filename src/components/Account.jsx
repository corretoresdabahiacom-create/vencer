import { useEffect, useState } from "react";
import Field from "./Field.jsx";
import { explain } from "../cloud/useCloud.js";
import { familyCall } from "../social/familyApi.js";
import { mailOff } from "../native/pushApi.js";
import { weakPassword } from "../utils/password.js";

export default function Account({ cloud, onTerms, onLogout, startOpen = false }) {
  const [open, setOpen] = useState(startOpen);
  const [mail, setMail] = useState(""), [pass, setPass] = useState(""), [msg, setMsg] = useState("");
  const [deleting, setDeleting] = useState(false);
  useEffect(() => { if (open) cloud.load().catch(() => setMsg("Sem internet.")); }, [open]);

  const run = (fn, ok = "") => async (e) => {
    e?.preventDefault();
    setMsg("Aguarde...");
    try { await fn(await cloud.load()); setMsg(ok); setPass(""); } catch (err) { setMsg(explain(err)); }
  };

  return (
    <div className="mb-6">
      {!startOpen && <p className="text-sm font-semibold text-muted mb-2">Conta e cópia na nuvem (opcional)</p>}
      {cloud.email ? (
        <>
          <p className="text-sm mb-2 break-words">Conectado: <b>{cloud.email}</b>. {cloud.status}</p>
          <div className="flex flex-wrap gap-2 mb-2">
            <button onClick={run(async () => { await mailOff(); await cloud.logout(); onLogout?.(); })} className="btn-ghost">Sair</button>
            <button onClick={() => setDeleting(!deleting)} className="btn-ghost text-urgent">Excluir minha conta</button>
          </div>
          {deleting && (
            <form onSubmit={run(async (m) => { await m.checkPassword(pass); await familyCall(cloud, "leave").catch((e) => { if (!/não participa/.test(e.message)) throw e; }); await mailOff(); await m.deleteAccount(pass); cloud.forget(); }, "Conta excluída. Os itens continuam neste aparelho.")}>
              <Field label="Digite sua senha para confirmar (família criada por você também é apagada)"><input type="password" autoComplete="current-password" className="input" value={pass} onChange={(e) => setPass(e.target.value)} /></Field>
              <button type="submit" className="btn-ghost text-urgent">Excluir conta e cópia na nuvem</button>
            </form>
          )}
        </>
      ) : !open ? (
        <button onClick={() => setOpen(true)} className="btn-ghost">Criar conta ou entrar</button>
      ) : (
        <form onSubmit={run((m) => m.login(mail, pass))}>
          <Field label="E-mail"><input type="email" autoComplete="email" className="input" value={mail} onChange={(e) => setMail(e.target.value)} /></Field>
          <Field label="Senha (conta nova: 8 ou mais)"><input type="password" autoComplete="current-password" className="input" value={pass} onChange={(e) => setPass(e.target.value)} /></Field>
          <div className="flex flex-wrap gap-2 mb-2">
            <button type="submit" className="btn-ghost on">Entrar</button>
            <button type="button" onClick={() => { const w = weakPassword(pass, mail); w ? setMsg(w) : run((m) => m.register(mail, pass))(); }} className="btn-ghost">Criar conta</button>
            <button type="button" onClick={run((m) => m.resetPassword(mail), "Se houver conta, o e-mail de troca de senha foi enviado.")} className="btn-ghost">Esqueci a senha</button>
          </div>
          <p className="text-xs text-muted">Ao criar a conta, seus itens (sem as fotos) são guardados no Google Firebase. <button type="button" onClick={onTerms} className="underline">Ver termos</button></p>
        </form>
      )}
      {msg && <p className="text-sm mt-2" role="status">{msg}</p>}
    </div>
  );
}
