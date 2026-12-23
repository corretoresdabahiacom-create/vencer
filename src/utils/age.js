// Idade em anos completos a partir de "AAAA-MM-DD"; null se a data não serve.
export function ageFrom(iso, today = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number), b = new Date(y, mo - 1, d);
  if (y < 1900 || b > today || b.getMonth() !== mo - 1 || b.getDate() !== d) return null;
  const before = today.getMonth() < mo - 1 || (today.getMonth() === mo - 1 && today.getDate() < d);
  return today.getFullYear() - y - (before ? 1 : 0);
}
