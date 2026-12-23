// Autoteste: node scripts/check-privacy.mjs
import assert from "node:assert/strict";
import { brl, brl0, typed, setHidden } from "../src/utils/brl.js";
import { ageFrom } from "../src/utils/age.js";

assert.match(brl(44.9), /44,90/);
setHidden(true);
for (const s of [brl(44.9), brl0(1000), typed("44,90")]) assert.equal(s, "R$ ••••");
setHidden(false);
assert.equal(typed("44,90"), "R$ 44,90");

const hoje = new Date(2026, 11, 23);
assert.equal(ageFrom("2008-12-23", hoje), 18, "faz 18 hoje");
assert.equal(ageFrom("2008-12-24", hoje), 17, "faz 18 amanhã");
assert.equal(ageFrom("", hoje), null);
assert.equal(ageFrom("2030-01-01", hoje), null, "data no futuro");
assert.equal(ageFrom("1800-01-01", hoje), null);
assert.equal(ageFrom("2001-02-31", hoje), null, "data que não existe");
console.log("ok");
