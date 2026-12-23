import { useState } from "react";
import { X } from "lucide-react";
import Field from "./Field.jsx";
import Disclaimer from "./Disclaimer.jsx";

const inputClass = "input";

const CATEGORIAS = [
  "Seguro do carro",
  "IPVA",
  "Revisão veicular",
  "Vacina de pet",
  "CNH",
  "Plano de saúde",
  "Outro",
];

export default function PrazoForm({ onSubmit, onClose, initial }) {
  const [nome, setNome] = useState(initial?.name || "");
  const [categoria, setCategoria] = useState(initial?.categoria || CATEGORIAS[0]);
  const [dataVencimento, setDataVencimento] = useState(initial?.dataVencimento || new Date().toISOString().slice(0, 10));
  const [recorrencia, setRecorrencia] = useState(initial?.recorrencia || "anual");
  const [notas, setNotas] = useState(initial?.notas || "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!nome || !dataVencimento) return;
        onSubmit({ name: nome, categoria, dataVencimento, recorrencia, notas });
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-xl">{initial ? "Editar prazo" : "Novo prazo"}</h2>
        <button type="button" onClick={onClose} className="text-muted p-2 -m-2 rounded-full active:scale-90 transition" aria-label="Fechar">
          <X size={22} />
        </button>
      </div>
      <Field label="O que é">
        <input className={inputClass} value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Seguro do Onix" />
      </Field>
      <Field label="Categoria">
        <select className={inputClass} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          {CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Data de vencimento">
        <input
          type="date"
          className={inputClass}
          value={dataVencimento}
          onChange={(e) => setDataVencimento(e.target.value)}
        />
      </Field>
      <Field label="Se repete">
        <select className={inputClass} value={recorrencia} onChange={(e) => setRecorrencia(e.target.value)}>
          <option value="nenhuma">Não, é único</option>
          <option value="anual">Sim, todo ano</option>
          <option value="mensal">Sim, todo mês</option>
        </select>
      </Field>
      <Field label="Observações (opcional)">
        <input className={inputClass} value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Ex: apólice nº 123" />
      </Field>
      <button type="submit" className="btn-primary w-full text-lg mt-2">
        {initial ? "Salvar alterações" : "Salvar prazo"}
      </button>
      <Disclaimer className="mt-4" />
    </form>
  );
}
