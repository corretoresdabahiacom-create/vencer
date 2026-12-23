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

import { accountBalance, openBills, setPaid } from "../src/utils/money.js";
import { merge, strip } from "../src/cloud/merge.js";
const acc = { id: "a", initial: 100 }, bill = { id: "b", type: "saida", amount: 30, date: "2026-10-31", monthly: true, paidMonths: [], accountId: "a" };
assert.equal(accountBalance(acc, [bill], "2026-12"), 100);
assert.equal(accountBalance(acc, [setPaid(bill, "2026-12", true)], "2026-12"), 70);
assert.equal(accountBalance({ id: "c" }, [{ type: "transf", accountId: "a", toId: "c", amount: 5, date: "2026-12-01" }], "2026-12"), 5);
assert.deepEqual(openBills([bill], "2027-02", "2027-03").map((x) => x.due), ["2027-02-28", "2027-03-31"]);
const L = (ids) => ({ tasks: ids.map((id) => ({ id })), warranties: [{ id: "w", photo: "x" }] });
const base = strip(L(["1", "2"])), ids = (d) => d.tasks.map((t) => t.id).join();
assert.equal(ids(merge(L(["1", "2"]), strip(L(["1"])), base)), "1");          // apagado em outro aparelho
assert.equal(ids(merge(L(["1"]), base, base)), "1");                          // apagado aqui
assert.equal(ids(merge(L(["3"]), strip(L(["1"])), null)), "1,3");             // primeiro login junta
assert.equal(merge(L(["1", "2"]), strip(L(["9"])), base).warranties[0].photo, "x");
assert.ok(!base.includes("photo"));
console.log("contas e sincronização: ok");
