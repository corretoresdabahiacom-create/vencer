// Autoteste do PIN: node scripts/check-pin.mjs
import assert from "node:assert/strict";
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
const { setPin, checkPin, hasPin, removePin } = await import("../src/utils/pin.js");

await setPin("4821");
assert.ok(hasPin());
assert.ok(!store.get("vence-pin").includes("4821"), "PIN não fica em texto");
assert.equal(await checkPin("4821", 0), "ok");
for (let i = 0; i < 4; i++) assert.equal(await checkPin("0000", 0), "wrong");
assert.equal(await checkPin("0000", 0), 60);
assert.equal(await checkPin("4821", 1000), 59, "nem o PIN certo passa durante a espera");
assert.equal(await checkPin("4821", 61000), "ok");
removePin();
assert.ok(!hasPin());
console.log("pin: ok");
