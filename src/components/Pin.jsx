import { useState } from "react";
import Field from "./Field.jsx";
import { Logo } from "./Tabs.jsx";
import { hasPin, setPin, checkPin, removePin } from "../utils/pin.js";
import * as vault from "../utils/vault.js";

const Input = ({ value, onChange, label }) => (
  <input type="password" inputMode="numeric" autoComplete="off" maxLength={6} aria-label={label} className="input text-center tracking-[.5em] text-2xl"
    value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))} />
);
const problem = (r) => (r === "wrong" ? "PIN errado." : `Muitas tentativas. Espere ${r} segundos.`);

export function LockScreen({ onOpen, onForgot }) {
  const [pin, set] = useState(""), [msg, setMsg] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (pin.length < 4) return;
    const r = await checkPin(pin);
    set("");
    if (r !== "ok") return setMsg(problem(r));
    if (!(await vault.openWith(pin))) return setMsg("Não consegui abrir seus dados. Tente de novo.");
    onOpen();
  }
  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4">
      <form onSubmit={submit} className="glass glass-strong sheet rounded-[2rem] w-full max-w-sm p-6 text-center">
        <Logo size={72} />
        <h1 className="text-2xl font-bold mt-3 mb-4">Digite seu PIN</h1>
        <Input label="PIN" value={pin} onChange={set} />
        <button className="btn-primary w-full mt-3" disabled={pin.length < 4}>Abrir</button>
        {msg && <p className="text-sm text-urgent mt-2" role="alert">{msg}</p>}
        <button type="button" onClick={onForgot} className="text-sm text-muted underline mt-4">Esqueci o PIN</button>
      </form>
    </div>
  );
}

export function PinSettings() {
  const [on, setOn] = useState(hasPin);
  const [old, setOld] = useState(""), [a, setA] = useState(""), [b, setB] = useState(""), [msg, setMsg] = useState("");
  async function act(remove) {
    if (on) { const r = await checkPin(old); if (r !== "ok") return setMsg(problem(r)); }
    if (remove) { vault.forget(); removePin(); setOn(false); setMsg("PIN removido."); }
    else {
      if (a.length < 4 || a !== b) return setMsg("Digite 4 a 6 números, iguais nos dois campos.");
      await setPin(a); await vault.prime(a); setOn(true); setMsg("PIN salvo. Seus dados passam a ficar cifrados quando o app sai da tela.");
    }
    setOld(""); setA(""); setB("");
  }
  return (
    <div className="mb-6">
      <p className="text-sm font-semibold text-muted mb-2">PIN para abrir o app</p>
      {on && <Field label="PIN atual"><Input label="PIN atual" value={old} onChange={setOld} /></Field>}
      <Field label={on ? "Novo PIN" : "PIN (4 a 6 números)"}><Input label="Novo PIN" value={a} onChange={setA} /></Field>
      <Field label="Repita o PIN"><Input label="Repita o PIN" value={b} onChange={setB} /></Field>
      <div className="flex gap-2 flex-wrap">
        <button type="button" onClick={() => act(false)} className="btn-ghost on">{on ? "Trocar PIN" : "Ativar PIN"}</button>
        {on && <button type="button" onClick={() => act(true)} className="btn-ghost text-urgent">Remover PIN</button>}
      </div>
      {msg && <p className="text-sm mt-2" role="status">{msg}</p>}
    </div>
  );
}
