import { useState } from "react";
import { X, Camera } from "lucide-react";
import Field from "./Field.jsx";
import Disclaimer from "./Disclaimer.jsx";

const inputClass = "input";

// Reduz a foto para ~100 KB (JPEG, lado maior 900px) para caber no armazenamento do aparelho.
function compress(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = img.width * k; cv.height = img.height * k;
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL("image/jpeg", 0.65));
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function WarrantyForm({ onSubmit, onClose, initial }) {
  const [name, setName] = useState(initial?.name || "");
  const [purchaseDate, setPurchaseDate] = useState(initial?.purchaseDate || new Date().toISOString().slice(0, 10));
  const [months, setMonths] = useState(String(initial?.months || "12"));
  const [value, setValue] = useState(initial?.value || "");
  const [photo, setPhoto] = useState(initial?.photo || "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name || !purchaseDate) return;
        onSubmit({ name, purchaseDate, months, value, photo });
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-xl">{initial ? "Editar garantia" : "Nova garantia"}</h2>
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
      <Field label="Foto da nota fiscal (opcional)">
        {photo ? (
          <div className="flex items-center gap-3">
            <img src={photo} alt="Nota fiscal" className="w-16 h-16 rounded-xl object-cover" />
            <button type="button" onClick={() => setPhoto("")} className="btn-ghost">Remover</button>
          </div>
        ) : (
          <label className="btn-ghost cursor-pointer !rounded-2xl w-full justify-center py-3">
            <Camera size={18} /> Tirar foto ou escolher
            <input type="file" accept="image/*" capture="environment" hidden onChange={async (e) => { const f = e.target.files[0]; if (f) setPhoto(await compress(f)); }} />
          </label>
        )}
      </Field>
      <button type="submit" className="btn-primary w-full text-lg mt-2">
        {initial ? "Salvar alterações" : "Salvar garantia"}
      </button>
      <Disclaimer className="mt-4" />
    </form>
  );
}
