// Limpa os itens do antigo botão "Ver com dados de exemplo". Só apaga se nome e valor forem idênticos E dois ou mais
// tiverem sido criados quase juntos (o id termina com a hora de criação): item digitado pela pessoa nunca atende às duas.
// shortcut: exemplo editado, ou que sobrou sozinho, fica; apagar pelo botão Excluir.
const DEMO = {
  warranties: { "Geladeira Brastemp": "3200", "Notebook Dell": "4500" },
  subs: { Netflix: "44,90", Spotify: "21,90", Academia: "99,90" },
  prazos: { "IPVA do Onix": "IPVA", "Vacina da Mel": "Vacina de pet", CNH: "CNH" },
};
const born = (i) => parseInt(String(i.id).slice(-8), 36);

export function removeDemo(data) {
  const hits = Object.entries(DEMO).flatMap(([list, names]) =>
    (data[list] || []).filter((i) => Object.hasOwn(names, i.name) && names[i.name] === (i.value ?? i.amount ?? i.categoria)));
  const ids = new Set(hits.filter((i) => hits.some((o) => o !== i && Math.abs(born(o) - born(i)) < 2000)).map((i) => i.id));
  if (!ids.size) return null;
  return { ...data, ...Object.fromEntries(Object.keys(DEMO).map((l) => [l, (data[l] || []).filter((i) => !ids.has(i.id))])) };
}
