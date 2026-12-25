// Autoteste do cofre: node scripts/check-vault.mjs
import assert from "node:assert/strict";
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const v = await import("../src/utils/vault.js");

store.set("vence-data-v2", '{"warranties":[{"id":"1","name":"Geladeira"}]}');
store.set("vence-push", '{"id":"d","token":"t"}');
store.set("vence-settings", '{"mode":"dark"}'); // não sensível: continua em texto puro

await v.prime("4821");
await v.seal();
assert.ok(v.isSealed(), "selou");
assert.equal(store.get("vence-data-v2"), undefined, "texto puro sumiu");
assert.equal(store.get("vence-push"), undefined, "token sumiu");
assert.equal(store.get("vence-settings"), '{"mode":"dark"}', "não sensível fica");
assert.ok(!JSON.stringify([...store]).includes("Geladeira"), "nada de texto puro no armazenamento");

// PIN errado não abre e não destrói
v.forget();
assert.equal(await v.openWith("0000"), false, "PIN errado falha");
assert.ok(v.isSealed(), "continua selado após PIN errado");
assert.equal(store.get("vence-data-v2"), undefined, "não restaurou com PIN errado");

// PIN certo restaura
assert.equal(await v.openWith("4821"), true, "PIN certo abre");
assert.ok(!v.isSealed(), "cofre removido após abrir");
assert.equal(store.get("vence-data-v2"), '{"warranties":[{"id":"1","name":"Geladeira"}]}', "dado restaurado igual");
assert.equal(store.get("vence-push"), '{"id":"d","token":"t"}', "token restaurado");

// Dado adulterado não abre
await v.seal();
const box = JSON.parse(store.get("vence-vault")); box.ct = box.ct.slice(0, -4) + "AAAA"; store.set("vence-vault", JSON.stringify(box));
assert.equal(await v.openWith("4821"), false, "adulterado falha (AES-GCM autentica)");
assert.ok(v.isSealed(), "mantém selado");

// Abrir quando não está selado: qualquer PIN "abre" (a verificação real é o checkPin do pin.js)
v.wipe(); store.set("vence-data-v2", "{}");
assert.equal(await v.openWith("qualquer"), true, "sem cofre, não bloqueia");
console.log("vault: ok");
