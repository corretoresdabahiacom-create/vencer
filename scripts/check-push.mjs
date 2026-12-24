// Autoteste dos avisos: node scripts/check-push.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { push, tick, nextAt, plan, validEndpoint } from "../worker/push.js";
import { reminders, dueTasks } from "../src/utils/reminders.js";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../worker/push.sql", import.meta.url), "utf8"));
const DB = { prepare: (s) => ({ bind: (...a) => ({
  first: async () => sql.prepare(s).get(...a) ?? null, all: async () => ({ results: sql.prepare(s).all(...a) }),
  run: async () => ({ meta: { changes: Number(sql.prepare(s).run(...a).changes) } }) }) }) };
const env = { DB, BREVO_API_KEY: "x", MAIL_FROM: "a@b.c" };
const M = 60000, T = 29000001, sent = [];
let status = 201;
const send = async (url, o) => { sent.push([url, o]); return { ok: status < 300, status }; };
const run = async (min) => { sent.length = 0; await tick(env, send, min * M); return sent.map(([u]) => new URL(u).hostname); };
const user = (verified) => async () => ({ uid: "u", email: "p@x.com", verified });

assert.ok(validEndpoint("https://web.push.apple.com/abc") && validEndpoint("https://fcm.googleapis.com/fcm/send/x"));
for (const bad of ["http://fcm.googleapis.com/x", "https://evil.com/x", "https://fcm.googleapis.com.evil.com/x", "https://127.0.0.1/", "https://fcm.googleapis.com:8080/x"]) assert.ok(!validEndpoint(bad), bad);
assert.deepEqual(plan([T + 5, T, T - 1, "x"], T - 1), [[T, 1], [T + 5, 1], [T + 10, 0], [T + 15, 0]]);

const ep = "https://web.push.apple.com/abc";
assert.equal((await push("sync", { endpoint: "https://evil.com/x", times: [] }, env, user(true), 0)).status, 400);
const { id, token } = (await push("sync", { endpoint: ep, times: [T] }, env, user(true), (T - 9) * M)).body;
const sync = (times, min) => push("sync", { id, token, endpoint: ep, times }, env, user(true), min * M);
assert.equal((await push("sync", { id, token: "errado", times: [] }, env, user(true))).status, 401);
assert.equal((await push("email", { id, token, on: true }, env, user(false))).status, 403, "e-mail não confirmado");
status = 401;
assert.equal((await push("email", { id, token, on: true }, env, user(true), T * M, send)).status, 502, "Brevo recusou: não liga");
status = 201;
assert.equal((await push("email", { id, token, on: true }, env, user(true), T * M, send)).status, 200);
assert.deepEqual(JSON.parse(sent.at(-1)[1].body).to, [{ email: "p@x.com" }]);

assert.deepEqual(await run(T - 1), []);
assert.deepEqual((await run(T)).sort(), ["api.brevo.com", "web.push.apple.com"]);
const p = sent.find(([u]) => u === ep)[1];
assert.ok(!p.body && p.headers.authorization.startsWith("vapid t="), "push vai sem conteúdo");
assert.deepEqual(await run(T + 1), []);
assert.deepEqual(await run(T + 5), ["web.push.apple.com"], "repete sem novo e-mail");
assert.deepEqual(await run(T + 10), ["web.push.apple.com"]);
assert.deepEqual(await run(T + 15), [], "só três vezes");

await sync([T + 100], T);
assert.equal((await run(T + 100)).length, 2);
await sync([T + 100], T + 101); // abriu o app
assert.deepEqual(await run(T + 105), [], "abrir o app para as repetições");
assert.equal((await sync([T + 200], T + 101)).next, (T + 200) * M);
assert.equal(await nextAt(env), (T + 200) * M);
status = 410; await run(T + 200);
assert.equal(sql.prepare("SELECT endpoint FROM push_devices").get().endpoint, null, "aparelho que saiu é esquecido");
await push("off", { id, token }, env, user(true));
assert.equal(sql.prepare("SELECT COUNT(*) n FROM push_devices").get().n, 0);
assert.equal(await nextAt(env), null);

const t = { kind: "tarefa", id: "1", name: "Dentista", dueDate: "2026-12-24", time: "15:00" };
assert.equal(reminders([t]).length, 1);
assert.equal(reminders([t])[0].at, new Date(2026, 11, 24, 15).getTime());
assert.equal(reminders([{ ...t, seen: "2026-12-24T15:00" }]).length, 0);
assert.equal(reminders([{ ...t, time: "" }]).length, 3);
const task = { id: "1", date: "2026-12-24", time: "15:00", done: false };
assert.equal(dueTasks([task], new Date(2026, 11, 24, 14, 59)).length, 0);
assert.equal(dueTasks([task], new Date(2026, 11, 24, 15)).length, 1);
assert.equal(dueTasks([{ ...task, seen: "2026-12-24T15:00" }], new Date(2026, 11, 25)).length, 0);

// Service worker: o aviso vazio vira texto do aparelho, número no ícone, e a repetição troca o aviso anterior
const on = {}, shown = []; let badge = 0;
const list = { unseen: 1, list: [{ id: "a", at: Date.now() - 1000, title: "Dentista", body: "b" }, { id: "b", at: Date.now() + 9e6, title: "Futuro", body: "b" }] };
const self = { addEventListener: (k, f) => (on[k] = f), navigator: { setAppBadge: async (n) => (badge = n) }, registration: {
  getNotifications: async () => shown.filter((n) => !n.closed), showNotification: async (title, o) => shown.push({ title, ...o, close() { this.closed = true; } }) } };
let stored = JSON.stringify(list);
const caches = { open: async () => ({ match: async () => (stored ? new Response(stored) : undefined) }) };
new Function("self", "caches", readFileSync(new URL("../public/sw.js", import.meta.url), "utf8"))(self, caches);
const fire = () => new Promise((r) => on.push({ waitUntil: (x) => x.then(r) }));
await fire();
assert.deepEqual(shown.map((n) => n.title), ["Dentista"]);
assert.equal(badge, 2);
await fire();
assert.equal(shown.filter((n) => !n.closed).length, 1, "repetição não acumula");
stored = ""; await fire();
assert.equal(shown.at(-1).title, "Você tem um lembrete", "sem lista ainda mostra algo (o iPhone exige)");
console.log("push: ok");
