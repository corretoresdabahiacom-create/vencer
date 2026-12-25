// PIN do app. Guarda só o hash (PBKDF2 com sal).
// shortcut: trava a tela, não criptografa os dados; quem tiver acesso técnico ao aparelho lê o armazenamento. Cifrar os itens se isso passar a importar.
const KEY = "vence-pin", TRY = "vence-pin-tries";
const hex = (b) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");

async function derive(pin, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 150000, hash: "SHA-256" }, base, 256));
}
export const hasPin = () => !!localStorage.getItem(KEY);
export const removePin = () => { localStorage.removeItem(KEY); localStorage.removeItem(TRY); localStorage.removeItem("vence-vault"); localStorage.removeItem("vence-vks"); };
export async function setPin(pin) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  localStorage.setItem(KEY, JSON.stringify({ salt, hash: await derive(pin, salt) }));
  localStorage.removeItem(TRY);
}
// A cada 5 erros espera 1 minuto. Devolve "ok", "wrong" ou os segundos de espera.
export async function checkPin(pin, now = Date.now()) {
  const t = JSON.parse(localStorage.getItem(TRY) || '{"n":0,"until":0}');
  if (t.until > now) return Math.ceil((t.until - now) / 1000);
  const { salt, hash } = JSON.parse(localStorage.getItem(KEY));
  if ((await derive(pin, salt)) === hash) { localStorage.removeItem(TRY); return "ok"; }
  const n = t.n + 1;
  localStorage.setItem(TRY, JSON.stringify({ n, until: n % 5 === 0 ? now + 60000 : 0 }));
  return n % 5 === 0 ? 60 : "wrong";
}
