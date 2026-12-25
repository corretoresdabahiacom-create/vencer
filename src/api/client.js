// Camada de dados do Vence — 100% local: tudo fica no aparelho (localStorage).
// Sair do aparelho só se a pessoa criar conta (src/cloud).
// shortcut: localStorage limpa se o usuário apagar os dados do navegador; por isso há backup (exportData).

const STORAGE_KEY = "vence-data-v2";
const LIST_KEY = { garantia: "warranties", assinatura: "subs", prazo: "prazos" };
const defaultAck = () => ({ "24h": false, "8h": false, "17h": false });
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36);
const today = () => new Date().toISOString().slice(0, 10);

function readLocal() {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { warranties: d.warranties || [], subs: d.subs || [], prazos: d.prazos || [], money: d.money || [], tasks: d.tasks || [], accounts: d.accounts || [] };
  } catch {
    return { warranties: [], subs: [], prazos: [], money: [], tasks: [], accounts: [] };
  }
}
const sealed = () => !!localStorage.getItem("vence-vault"); // cofre do PIN fechado: não sobrescrever
const writeLocal = (d) => { if (sealed()) return; localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); globalThis.dispatchEvent?.(new Event("vence-local")); };
export const readAll = readLocal;
export const writeAll = (d) => { if (sealed()) return; localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); }; // sincronização: não avisa de volta

function add(list, item) {
  const data = readLocal();
  data[list].push(item);
  writeLocal(data);
  return item;
}

export const fetchItems = async () => readLocal();
export const createWarranty = async (p) => add("warranties", { id: uid(), ack: defaultAck(), ...p });
export const createSubscription = async (p) =>
  add("subs", { id: uid(), ack: defaultAck(), ultimoUso: today(), confirmacoes: 0, ...p });
export const createPrazo = async (p) => add("prazos", { id: uid(), ack: defaultAck(), createdAt: today(), ...p });

export async function deleteItem(kind, id) {
  const data = readLocal(), key = LIST_KEY[kind];
  data[key] = data[key].filter((i) => i.id !== id);
  writeLocal(data);
}

// Edita um item; se a data de vencimento mudou, os avisos "Ciente" voltam a valer.
export async function updateItem(kind, id, patch) {
  const data = readLocal(), list = data[LIST_KEY[kind]], i = list.findIndex((x) => x.id === id);
  if (i < 0) throw new Error("Item não encontrado.");
  const dateKey = { garantia: "expiryDate", assinatura: "nextCharge", prazo: "dataVencimento" }[kind];
  const old = list[i];
  list[i] = { ...old, ...patch, ...(patch[dateKey] !== undefined && patch[dateKey] !== old[dateKey] && { ack: defaultAck() }) };
  writeLocal(data);
  return list[i];
}

export async function ackCheckpoint(kind, id, checkpointKey) {
  const data = readLocal();
  const item = data[LIST_KEY[kind]].find((i) => i.id === id);
  if (item) item.ack = { ...(item.ack || defaultAck()), [checkpointKey]: true };
  writeLocal(data);
}

// Sem advanceFn remove o item; com advanceFn avança para o próximo ciclo (recorrentes).
export async function resolveItem(kind, id, advanceFn) {
  const data = readLocal(), key = LIST_KEY[kind];
  data[key] = advanceFn ? data[key].map((i) => (i.id === id ? advanceFn(i) : i)) : data[key].filter((i) => i.id !== id);
  writeLocal(data);
}

export async function touchLastUsed(id) {
  const data = readLocal();
  const item = data.subs.find((s) => s.id === id);
  if (item) {
    item.ultimoUso = today();
    item.confirmacoes = (item.confirmacoes || 0) + 1;
  }
  writeLocal(data);
  return item;
}

// Dinheiro, tarefas e contas: list = "money" | "tasks" | "accounts". Com id atualiza, sem id cria.
export function saveEntry(list, item) {
  const data = readLocal();
  const saved = item.id ? item : { ...item, id: uid() };
  data[list] = item.id ? data[list].map((x) => (x.id === item.id ? saved : x)) : [...data[list], saved];
  writeLocal(data);
  return data[list];
}
export function removeEntry(list, id) {
  const data = readLocal();
  data[list] = data[list].filter((x) => x.id !== id);
  writeLocal(data);
  return data[list];
}
export const readEntries = () => readLocal();

// Backup / restauração / apagar tudo (direito de eliminação da LGPD, sem depender de ninguém)
export const exportData = () => JSON.stringify({ app: "vence", version: 2, ...readLocal() }, null, 2);

export function importData(text) {
  const d = JSON.parse(text);
  if (d.app !== "vence" || !Array.isArray(d.warranties) || !Array.isArray(d.subs) || !Array.isArray(d.prazos))
    throw new Error("Arquivo de backup inválido.");
  writeLocal({ warranties: d.warranties, subs: d.subs, prazos: d.prazos, money: Array.isArray(d.money) ? d.money : [], tasks: Array.isArray(d.tasks) ? d.tasks : [], accounts: Array.isArray(d.accounts) ? d.accounts : [] });
}

export const clearAll = () => localStorage.removeItem(STORAGE_KEY);
