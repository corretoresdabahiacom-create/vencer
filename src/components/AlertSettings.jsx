import { useState } from "react";
import { BellRing } from "lucide-react";
import { setMail, syncPush } from "../native/pushApi.js";
import { isNative } from "../native/notify.js";

const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
export const HELP = {
  unsupported: ios ? "No iPhone, os avisos só funcionam pelo ícone: abra no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”. Depois abra por ele." : "Este navegador não aceita avisos. Use o Chrome ou instale o app.",
  denied: "Os avisos estão bloqueados. Abra os ajustes do celular, procure Vence em Notificações e permita.",
};

export default function AlertSettings({ alerts, cloud }) {
  const { permission, requestPermission, testSoon, next, mail, setMailState, error } = alerts;
  const [msg, setMsg] = useState("");
  async function toggleMail(on) {
    setMsg("Aguarde...");
    try {
      await syncPush(next, true);
      const r = await setMail(on, on ? await (await cloud.load()).idToken(true) : undefined);
      setMailState((m) => ({ ...m, on: r.email }));
      setMsg(on ? "Pronto. Enviamos um e-mail de confirmação agora; se não achar, olhe no spam." : "E-mail desligado.");
    } catch (e) {
      if (e.status !== 403) return setMsg(e.message);
      const sent = await cloud.load().then((m) => m.verifyEmail()).then(() => true, () => false);
      setMsg(sent ? "Enviamos um link de confirmação para seu e-mail. Toque nele e marque aqui de novo." : "Não consegui enviar o link de confirmação. Tente mais tarde.");
    }
  }
  return (
    <div className="mb-6">
      <p className="text-sm font-semibold text-muted mb-2">Avisos</p>
      {permission === "granted" ? (
        <>
          <p className="text-sm mb-2">Ligados. Cada aviso toca até 3 vezes, de 5 em 5 minutos, e para quando você abre o app.</p>
          {!isNative && <button className="btn-ghost" onClick={() => { testSoon(); setMsg("Feche o app agora. O teste chega em até 2 minutos."); }}><BellRing size={15} /> Testar aviso</button>}
        </>
      ) : HELP[permission] ? <p className="text-sm">{HELP[permission]}</p> : <button className="btn-ghost on" onClick={requestPermission}><BellRing size={15} /> Ativar avisos</button>}
      {mail.available && (cloud.email
        ? <label className="flex items-center gap-2 text-sm mt-3"><input type="checkbox" checked={mail.on} onChange={(e) => toggleMail(e.target.checked)} style={{ width: 22, height: 22 }} /> Avisar também por e-mail</label>
        : <p className="text-sm text-muted mt-3">Para receber também por e-mail, entre na sua conta.</p>)}
      {(msg || error) && <p className="text-sm mt-2" role="status">{msg || error}</p>}
    </div>
  );
}
