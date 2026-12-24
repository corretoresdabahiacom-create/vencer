import { Calendar } from "./Calendar.jsx";
import Field from "./Field.jsx";
import { todayIso } from "../utils/quick.js";

export const isPast = (date, time) => !!date && (time ? new Date(`${date}T${time}`) <= new Date() : date < todayIso());

// Escolha do dia e, para tarefas, do horário do aviso.
export default function When({ date, time, onDate, onTime }) {
  return (
    <div className="mt-3">
      <p className="text-sm font-semibold mb-1">{onTime ? "Que dia?" : "Data"}</p>
      <Calendar key={date.slice(0, 7)} tasks={[]} day={date} onDay={(d) => onDate(d || date)} plain />
      {onTime && (
        <div className="mt-3">
          <Field label="Que horas avisar?"><input type="time" className="input" value={time} onChange={(e) => onTime(e.target.value)} /></Field>
          <p className={`text-sm ${isPast(date, time) ? "text-urgent" : "text-muted"}`}>
            {isPast(date, time) ? "Esse dia ou horário já passou. Escolha outro." : time ? "Toca até 3 vezes, de 5 em 5 minutos." : "Sem horário, avisamos às 8h e às 17h do dia."}
          </p>
        </div>
      )}
    </div>
  );
}
