// Só mês e ano (dado mínimo). No mês do aniversário de 18 não dá para saber o dia: espera o mês seguinte.
// Devolve "adult", "wait", "minor" ou null se faltar algo.
export function ageCheck(month, year, today = new Date()) {
  const m = Number(month), y = Number(year);
  if (!(m >= 1 && m <= 12) || !(y >= 1900)) return null;
  const months = (today.getFullYear() - y) * 12 + (today.getMonth() + 1 - m);
  if (months < 0) return null;
  return months > 216 ? "adult" : months === 216 ? "wait" : "minor";
}
