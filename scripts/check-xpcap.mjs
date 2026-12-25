// Autoteste do limite de XP: node scripts/check-xpcap.mjs
import assert from "node:assert/strict";
import { capProgress } from "../worker/progress.js";
const DAY = 864e5, now = 1e12;
// conta de 1 dia não pode ter XP nem sequência enormes
assert.deepEqual(capProgress(9999999, 3650, now - 1000, now), { xp: 600, streak: 1 });
// conta de 10 dias: teto proporcional
assert.deepEqual(capProgress(9999999, 100, now - 10 * DAY, now), { xp: 6600, streak: 11 });
// valores normais passam intactos
assert.deepEqual(capProgress(300, 5, now - 10 * DAY, now), { xp: 300, streak: 5 });
// conta antiga sem data: só tetos absolutos
assert.deepEqual(capProgress(2e7, 9999, 0, now), { xp: 1e7, streak: 3650 });
// lixo vira zero
assert.deepEqual(capProgress("x", null, now - DAY, now), { xp: 0, streak: 0 });
console.log("xpcap: ok");
