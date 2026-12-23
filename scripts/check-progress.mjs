// Autoteste rápido: node scripts/check-progress.mjs
import assert from "node:assert/strict";
import { applyEvent, initial, levelOf } from "../src/gamification/progress.js";

let s = initial();
s = applyEvent(s, "check", {}, "2026-01-01").state;
assert.equal(s.streak, 1);
assert.equal(applyEvent(s, "check", {}, "2026-01-01").state, s, "segunda revisão no mesmo dia não muda nada");
s = applyEvent(s, "check", {}, "2026-01-02").state;
assert.equal(s.streak, 2);
s = applyEvent(s, "check", {}, "2026-01-04").state; // perdeu 1 dia: a proteção salva
assert.equal(s.streak, 3); assert.equal(s.freezes, 0);
s = applyEvent(s, "check", {}, "2026-01-09").state; // perdeu 4 dias sem proteção
assert.equal(s.streak, 1);

let t = initial();
for (let i = 0; i < 8; i++) t = applyEvent(t, "add", { items: i + 1 }, "2026-02-01").state;
assert.equal(t.xp, 50, "XP de cadastro limitado a 5 por dia");
assert.ok(t.badges.primeiro);
t = applyEvent(t, "cancel", { annual: 1200 }, "2026-02-01").state;
assert.ok(t.badges.cacador && t.badges.eco1000 && t.saved === 1200);
assert.equal(levelOf(0), 1); assert.equal(levelOf(50), 2);
console.log("progress: ok");
