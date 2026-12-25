// Limita XP e sequência que o aparelho manda, para dificultar a forja no ranking.
// Não elimina a forja (o cliente ainda informa), mas impede valores impossíveis para a idade da conta.
// shortcut: ranking entre amigos, sem prêmio; para prêmio, derivar XP de eventos verificados no servidor.
const DAY = 864e5, MAX_XP_DIA = 600; // teto diário folgado: uso normal rende bem menos

export function capProgress(xp, streak, created, now = Date.now()) {
  const x = Math.max(0, Math.min(1e7, Math.floor(Number(xp) || 0)));
  const s = Math.max(0, Math.min(3650, Math.floor(Number(streak) || 0)));
  if (!created) return { xp: x, streak: s }; // conta antiga sem data: só os tetos absolutos
  const dias = Math.floor((now - created) / DAY) + 1;
  return { xp: Math.min(x, dias * MAX_XP_DIA), streak: Math.min(s, dias) };
}
