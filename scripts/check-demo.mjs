// Autoteste: node scripts/check-demo.mjs
import assert from "node:assert/strict";
import { removeDemo } from "../src/api/removeDemo.js";
const id = (t) => "abc123" + t.toString(36), T = Date.UTC(2026, 11, 23);
const demo = {
  warranties: [{ id: id(T), name: "Geladeira Brastemp", value: "3200" }, { id: id(T + 3), name: "Notebook Dell", value: "4500" }],
  subs: [{ id: id(T + 5), name: "Netflix", amount: "44,90" }, { id: id(T + 6), name: "Academia", amount: "120" }],
  prazos: [{ id: id(T + 9), name: "CNH", categoria: "CNH" }], money: [{ id: "m" }], tasks: [], accounts: [],
};
const r = removeDemo(demo);
assert.equal(r.warranties.length + r.prazos.length, 0);
assert.deepEqual(r.subs.map((s) => s.name), ["Academia"], "exemplo editado pela pessoa fica");
assert.equal(r.money.length, 1);
const real = { warranties: [], subs: [{ id: id(T), name: "Netflix", amount: "44,90" }, { id: id(T + 60000), name: "Spotify", amount: "21,90" }], prazos: [{ id: id(T + 1), name: "Seguro", categoria: "Outro" }] };
assert.equal(removeDemo(real), null, "itens digitados um a um ficam");
console.log("demo: ok");
