// Criptografa no aparelho os itens e os tokens, com chave derivada do PIN (AES-GCM + PBKDF2).
// Enquanto o app sai da tela, esses dados ficam cifrados; sem o PIN não dá para ler o armazenamento.
// shortcut: não cobre o token do Firebase (IndexedDB, gerido pelo SDK) nem o instante em que o app é
// encerrado à força direto do primeiro plano. Para cobrir tudo, usar armazenamento nativo cifrado.
const KEYS = ["vence-data-v2", "vence-push", "vence-cloud"];
const VAULT = "vence-vault", SALT = "vence-vks";
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
let key = null; // CryptoKey em memória após destravar; some quando a página morre

function salt() {
  let s = localStorage.getItem(SALT);
  if (!s) { s = b64(crypto.getRandomValues(new Uint8Array(16))); localStorage.setItem(SALT, s); }
  return unb64(s);
}
async function derive(pin) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt(), iterations: 150000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export const isSealed = () => !!localStorage.getItem(VAULT);
export const prime = async (pin) => { key = await derive(pin); };
export const forget = () => { key = null; };

// Cifra os campos sensíveis e apaga o texto puro. Chamado quando o app sai da tela.
export async function seal() {
  if (!key || isSealed()) return;
  const data = {};
  for (const k of KEYS) { const v = localStorage.getItem(k); if (v != null) data[k] = v; }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(data)));
  localStorage.setItem(VAULT, JSON.stringify({ v: 1, iv: b64(iv), ct: b64(ct) }));
  for (const k of KEYS) localStorage.removeItem(k); // só depois de gravar o cofre
}

// Decifra e restaura. Com chave errada ou dado adulterado NÃO apaga nada e devolve false.
export async function unseal() {
  if (!isSealed()) return true;
  if (!key) return false;
  try {
    const { iv, ct } = JSON.parse(localStorage.getItem(VAULT));
    const txt = new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, key, unb64(ct)));
    const data = JSON.parse(txt);
    for (const k of KEYS) if (k in data) localStorage.setItem(k, data[k]);
    localStorage.removeItem(VAULT); // só depois de restaurar o texto puro
    return true;
  } catch { return false; }
}

// Ao digitar o PIN na tela de bloqueio: deriva a chave e tenta abrir. false = PIN errado/dado corrompido.
export async function openWith(pin) {
  await prime(pin);
  if (await unseal()) return true;
  key = null;
  return false;
}
export const wipe = () => { key = null; localStorage.removeItem(VAULT); localStorage.removeItem(SALT); };
