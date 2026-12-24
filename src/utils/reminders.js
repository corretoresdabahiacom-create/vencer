import { getCheckpoints, defaultAck } from "./dates.js";

export const REPEAT = [0, 5, 10].map((m) => m * 60000); // toca 3 vezes, de 5 em 5 minutos
export const taskStamp = (t) => `${t.date || t.dueDate}T${t.time}`;
// Tarefa com horário que já tocou e ninguém confirmou: fica no app até tocar em "Vi o aviso".
export const dueTasks = (tasks, now) => tasks.filter((t) => !t.done && t.date && t.time && t.seen !== taskStamp(t) && new Date(taskStamp(t)).getTime() <= now);

const HOW = { tarefa: "Marque como feita no Vence.", conta: "Marque como paga no Vence." };
// Tarefa com horário avisa na hora escolhida. O resto avisa 24h antes, às 8h e às 17h do dia, até "Ciente"/"Resolvido".
export function reminders(items) {
  return items.flatMap((it) => {
    if (it.time) return it.seen === taskStamp(it) ? [] : [{ id: `${it.kind}-${it.id}`, at: new Date(taskStamp(it)).getTime(), title: it.name, body: `Lembrete das ${it.time}.` }];
    const ack = it.ack || defaultAck();
    return Object.entries(getCheckpoints(it.dueDate)).filter(([k]) => !ack[k])
      .map(([k, cp]) => ({ id: `${it.kind}-${it.id}-${k}`, at: cp.time, title: it.name, body: `${k === "24h" ? "É amanhã" : "É hoje"}. ${HOW[it.kind] || 'Toque em "Ciente" ou "Resolvido" no Vence.'}` }));
  }).sort((a, b) => a.at - b.at);
}
