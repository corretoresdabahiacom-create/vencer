import assert from "node:assert/strict";
import { inMonth, totals, toCsv } from "../src/utils/money.js";
const e = [
  { type: "entrada", title: "Salário", amount: 3000, date: "2026-11-05", monthly: true },
  { type: "saida", title: "=1+1", amount: 100, date: "2026-12-10", category: "Casa" },
];
assert.equal(inMonth(e, "2026-12").length, 2);
assert.equal(inMonth(e, "2026-10").length, 0);
assert.equal(totals(inMonth(e, "2026-12"), 50).balance, 2850);
assert.ok(toCsv(e).includes(`"'=1+1"`));
console.log("money: ok");
