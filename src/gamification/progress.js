import { brl0 } from "../utils/brl.js";
// Lógica pura do progresso (XP, nível, sequência, conquistas). Sem React, fácil de testar.
export const LEVELS = ["Iniciante", "Atento", "Organizado", "Prevenido", "Guardião", "Mestre dos Prazos", "Lenda do Vence"];
export const levelOf = (xp) => Math.floor(Math.sqrt(xp / 50)) + 1;
export const levelName = (l) => LEVELS[Math.min(l, LEVELS.length) - 1];
export const levelFloor = (l) => 50 * (l - 1) ** 2;

const XP = { add: 10, ack: 5, resolve: 20, keep: 5, cancel: 30, check: 10, share: 10, desafio: 10 };
const DAILY_CAP = 5; // evita "farmar" XP cadastrando e apagando
const PRAISE = ["Mandou bem!", "Boa!", "Isso aí!", "Tudo sob controle!", "Show!", "Caprichou!"];
const pick = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];

export const BADGES = [
  { id: "primeiro", kind: "garantia", title: "Primeiro passo", desc: "Cadastre seu primeiro item", test: (s) => s.counters.add >= 1 },
  { id: "casa", kind: "painel", title: "Casa organizada", desc: "Tenha 10 itens cadastrados", test: (s, c) => (c.items || 0) >= 10 },
  { id: "resolvedor", kind: "prazo", title: "Resolvedor", desc: "Resolva 5 vencimentos", test: (s) => s.counters.resolve >= 5 },
  { id: "enxuta", kind: "assinatura", title: "Assinatura enxuta", desc: "Confirme 3 assinaturas que você usa", test: (s) => s.counters.keep >= 3 },
  { id: "cacador", kind: "zumbi", title: "Caçador de zumbis", desc: "Cancele uma assinatura esquecida", test: (s) => s.counters.cancel >= 1 },
  { id: "fogo7", kind: "chama", title: "7 dias seguidos", desc: "Revise seu dia 7 vezes seguidas", test: (s) => s.streak >= 7 },
  { id: "fogo30", kind: "chama", title: "30 dias seguidos", desc: "Um mês de revisão diária", test: (s) => s.streak >= 30 },
  { id: "eco100", kind: "selo", title: "R$ 100 poupados", desc: "Economize R$ 100 por ano cancelando", test: (s) => s.saved >= 100 },
  { id: "eco1000", kind: "estrela", title: "R$ 1.000 poupados", desc: "Economize R$ 1.000 por ano", test: (s) => s.saved >= 1000 },
  { id: "embaixador", kind: "alerta", title: "Embaixador", desc: "Compartilhe seu progresso", test: (s) => s.counters.share >= 1 },
];

export const initial = () => ({
  xp: 0, streak: 0, best: 0, lastCheck: null, freezes: 1, saved: 0,
  counters: {}, daily: { date: null, counts: {}, done: {} }, badges: {}, calm: false,
});

const dayDiff = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5);

// Devolve { state, toasts, burst }. Nunca pune a sequência em risco sem aviso: dias perdidos gastam "proteções".
export function applyEvent(prev, type, ctx = {}, today) {
  const s = structuredClone(prev), toasts = [];
  let burst = false;
  if (s.daily.date !== today) s.daily = { date: today, counts: {}, done: {} };
  if (type === "check" && s.lastCheck === today) return { state: prev, toasts, burst };

  s.counters[type] = (s.counters[type] || 0) + 1;
  const level0 = levelOf(s.xp);
  let gain = 0;
  if ((s.daily.counts[type] || 0) < DAILY_CAP) { gain += XP[type] || 0; s.daily.counts[type] = (s.daily.counts[type] || 0) + 1; }

  if (type === "check") {
    const gap = s.lastCheck ? dayDiff(s.lastCheck, today) : null;
    if (gap === 1) s.streak += 1;
    else if (gap > 1 && gap - 1 <= s.freezes) { s.freezes -= gap - 1; s.streak += 1; toasts.push({ icon: "escudo", text: "Sua proteção manteve a sequência!" }); }
    else s.streak = 1;
    s.best = Math.max(s.best, s.streak);
    s.lastCheck = today;
    s.daily.done.check = true;
    toasts.push({ icon: "chama", text: `${s.streak} dia${s.streak > 1 ? "s" : ""} seguido${s.streak > 1 ? "s" : ""}. ${pick()}` });
    if (s.streak % 7 === 0 && s.freezes < 2) { s.freezes += 1; toasts.push({ icon: "escudo", text: "Você ganhou uma proteção de sequência." }); }
    burst = s.streak % 7 === 0;
  }
  if (type === "desafio") s.daily.done.desafio = true;
  if (type === "add" || type === "resolve" || type === "ack") s.daily.done.act = true;
  if (type === "cancel") { s.saved += ctx.annual || 0; toasts.push({ icon: "selo", text: `Você vai poupar ${brl0(ctx.annual || 0)} por ano!` }); burst = true; }
  if (type === "resolve") { burst = true; toasts.push({ icon: "selo", text: pick() }); }
  if (s.daily.done.check && s.daily.done.act && !s.daily.done.bonus) {
    s.daily.done.bonus = true; gain += 15; burst = true;
    toasts.push({ icon: "estrela", text: "Missões do dia completas! +15 XP" });
  }

  s.xp += gain;
  if (gain) toasts.push({ icon: "estrela", text: `+${gain} XP`, quiet: true });
  const level1 = levelOf(s.xp);
  if (level1 > level0) { burst = true; toasts.push({ icon: "selo", text: `Nível ${level1}: ${levelName(level1)}!` }); }

  for (const b of BADGES) {
    if (!s.badges[b.id] && b.test(s, ctx)) {
      s.badges[b.id] = today; burst = true;
      toasts.push({ icon: b.kind, text: `Conquista: ${b.title}` });
    }
  }
  return { state: s, toasts, burst };
}
