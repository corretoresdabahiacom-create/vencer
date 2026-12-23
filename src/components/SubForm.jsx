import { useState } from "react";
import { X } from "lucide-react";
import Field from "./Field.jsx";
import Disclaimer from "./Disclaimer.jsx";

const inputClass = "input";
const QUICK = ["Netflix", "Spotify", "Disney+", "Prime Video", "YouTube Premium", "Max", "Globoplay", "iCloud", "Academia"];

export default function SubForm({ onSubmit, onClose }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [nextCharge, setNextCharge] = useState(new Date().toISOString().slice(0, 10));
  const [frequency, setFrequency] = useState("mensal");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name || !amount || !nextCharge) return;
        onSubmit({ name, amount, nextCharge, frequency });
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-xl">Nova assinatura</h2>
        <button type="button" onClick={onClose} className="text-muted p-2 -m-2 rounded-full active:scale-90 transition" aria-label="Fechar">
          <X size={22} />
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-3 -mx-1 px-1">
        {QUICK.map((q) => <button type="button" key={q} onClick={() => setName(q)} className={`btn-ghost shrink-0 ${name === q ? "on" : ""}`}>{q}</button>)}
      </div>
      <Field label="Serviço">
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Netflix" />
      </Field>
      <Field label="Valor da cobrança">
        <input className={inputClass} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="R$" />
      </Field>
      <Field label="Próxima cobrança">
        <input type="date" className={inputClass} value={nextCharge} onChange={(e) => setNextCharge(e.target.value)} />
      </Field>
      <Field label="Frequência">
        <select className={inputClass} value={frequency} onChange={(e) => setFrequency(e.target.value)}>
          <option value="mensal">Mensal</option>
          <option value="anual">Anual</option>
        </select>
      </Field>
      <button type="submit" className="btn-primary w-full text-lg mt-2">
        Salvar assinatura
      </button>
      <Disclaimer className="mt-4" />
    </form>
  );
}
