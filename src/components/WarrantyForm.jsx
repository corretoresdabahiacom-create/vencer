import { useState } from "react";
import { X } from "lucide-react";
import Field from "./Field.jsx";
import Disclaimer from "./Disclaimer.jsx";

const inputClass = "input";

export default function WarrantyForm({ onSubmit, onClose }) {
  const [name, setName] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [months, setMonths] = useState("12");
  const [value, setValue] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name || !purchaseDate) return;
        onSubmit({ name, purchaseDate, months, value });
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-xl">Nova garantia</h2>
        <button type="button" onClick={onClose} className="text-muted p-2 -m-2 rounded-full active:scale-90 transition" aria-label="Fechar">
          <X size={22} />
        </button>
      </div>
      <Field label="Produto">
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Geladeira Brastemp" />
      </Field>
      <Field label="Data da compra">
        <input type="date" className={inputClass} value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
      </Field>
      <Field label="Garantia (meses)">
        <select className={inputClass} value={months} onChange={(e) => setMonths(e.target.value)}>
          {[3, 6, 12, 18, 24, 36].map((m) => (
            <option key={m} value={m}>
              {m} meses
            </option>
          ))}
        </select>
      </Field>
      <Field label="Valor pago (opcional)">
        <input className={inputClass} value={value} onChange={(e) => setValue(e.target.value)} placeholder="R$" />
      </Field>
      <button type="submit" className="btn-primary w-full text-lg mt-2">
        Salvar garantia
      </button>
      <Disclaimer className="mt-4" />
    </form>
  );
}
