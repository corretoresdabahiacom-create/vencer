// Junta aparelho e nuvem sem perder item. Foto da nota não sobe (limite de 1 MB por documento).
// shortcut: se os DOIS lados mudaram desde a última sincronização, um item apagado em um deles volta; usar marcação de exclusão se incomodar.
const LISTS = ["warranties", "subs", "prazos", "money", "tasks", "accounts"];
export const strip = (d) => JSON.stringify(Object.fromEntries(LISTS.map((k) => [k, (d[k] || []).map(({ photo, ...i }) => i)])));

export function merge(local, cloudText, lastText) {
  if (!cloudText) return local;
  const cloud = JSON.parse(cloudText), mine = strip(local);
  if (cloudText === lastText) return local; // só o aparelho mudou
  const takeCloud = mine === lastText; // só a nuvem mudou: exclusões valem
  return Object.fromEntries(LISTS.map((k) => {
    const byId = new Map((local[k] || []).map((i) => [i.id, i]));
    const theirs = (cloud[k] || []).map((i) => (byId.get(i.id)?.photo ? { ...i, photo: byId.get(i.id).photo } : i));
    if (takeCloud) return [k, theirs];
    return [k, [...new Map([...theirs.map((i) => [i.id, i]), ...byId]).values()]];
  }));
}
