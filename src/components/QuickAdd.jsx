import { useState } from "react";
import { parseQuick, todayIso } from "../utils/quick.js";
import { brl } from "../utils/brl.js";
import When, { isPast } from "./When.jsx";

const LABEL = { tarefa: "Tarefa", saida: "Gasto", entrada: "Ganho" };

// Mostra o que entendeu antes de salvar, para a pessoa conferir.
export default function QuickAdd({ onSave }) {
  const [text, setText] = useState("");
  const [type, setType] = useState("");
  const p = text.trim() ? parseQuick(text) : null;
  const kind = type || p?.type;
  const [picked, setPicked] = useState({}); // o que a pessoa escolheu vale mais que o que foi lido do texto
  const date = picked.date || p?.date || todayIso(), time = picked.time ?? p?.time ?? "";
  const past = kind === "tarefa" && isPast(date, time);
  const needsAmount = p && kind !== "tarefa" && !p.amount;
  return (
    <form className="glass rounded-3xl p-5 mb-4" onSubmit={(e) => {
      e.preventDefault();
      if (!p?.title || needsAmount || past) return;
      onSave({ ...p, type: kind, date, time });
      setText(""); setType(""); setPicked({});
    }}>
      <label className="font-semibold block mb-2" htmlFor="quick">Anotar rápido</label>
      <input id="quick" className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex: luz 120 dia 10" />
      {!p && <p className="text-sm text-muted mt-2">Escreva (ou fale pelo microfone do teclado) um gasto, um ganho ou algo a fazer.</p>}
      {p && (
        <>
          <div className="flex gap-2 mt-3" role="group" aria-label="Tipo">
            {Object.entries(LABEL).map(([k, l]) => <button type="button" key={k} onClick={() => setType(k)} className={`btn-ghost flex-1 justify-center ${kind === k ? "on" : ""}`}>{l}</button>)}
          </div>
          <When date={date} time={time} onDate={(d) => setPicked({ ...picked, date: d })} onTime={kind === "tarefa" ? (t) => setPicked({ ...picked, time: t }) : undefined} />
          <p className="text-sm mt-3 break-words">Vou salvar: <b>{p.title || "(sem nome)"}</b>{kind !== "tarefa" && ` · ${brl(p.amount)}`}{` · ${new Date(date + "T00:00:00").toLocaleDateString("pt-BR")}`}{kind === "tarefa" && time && ` às ${time}`}</p>
          {needsAmount && <p className="text-sm text-urgent mt-1">Escreva o valor, por exemplo: 50</p>}
          <button type="submit" className="btn-primary w-full mt-3" disabled={!p.title || needsAmount || past}>Adicionar {LABEL[kind].toLowerCase()}</button>
        </>
      )}
    </form>
  );
}
