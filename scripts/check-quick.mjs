import assert from "node:assert/strict";
import { parseQuick } from "../src/utils/quick.js";
const now = new Date(2026, 11, 23);
assert.deepEqual(parseQuick("luz 120 dia 10", now), { type: "saida", title: "Luz", amount: 120, date: "2027-01-10" });
assert.deepEqual(parseQuick("recebi salário R$ 2.500,50 hoje", now), { type: "entrada", title: "Recebi salário", amount: 2500.5, date: "2026-12-23" });
assert.deepEqual(parseQuick("ligar pro médico amanhã", now), { type: "tarefa", title: "Ligar pro médico", amount: 0, date: "2026-12-24" });
assert.equal(parseQuick("pagar aluguel 31/12", now).date, "2026-12-31");
assert.equal(parseQuick("comprar pão", now).date, "");
console.log("quick: ok");
