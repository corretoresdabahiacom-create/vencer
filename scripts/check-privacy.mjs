// Autoteste: node scripts/check-privacy.mjs
import assert from "node:assert/strict";
import { brl, brl0, typed, setHidden } from "../src/utils/brl.js";
import { ageCheck } from "../src/utils/age.js";

assert.match(brl(44.9), /44,90/);
setHidden(true);
for (const s of [brl(44.9), brl0(1000), typed("44,90")]) assert.equal(s, "R$ ••••");
setHidden(false);
assert.equal(typed("44,90"), "R$ 44,90");

const hoje = new Date(2026, 11, 23);
assert.equal(ageCheck("11", "2008", hoje), "adult", "fez 18 no mês passado");
assert.equal(ageCheck("12", "2008", hoje), "wait", "faz 18 neste mês");
assert.equal(ageCheck("1", "2009", hoje), "minor");
assert.equal(ageCheck("", "1990", hoje), null);
assert.equal(ageCheck("5", "", hoje), null);
assert.equal(ageCheck("1", "2030", hoje), null, "data no futuro");
console.log("ok");
