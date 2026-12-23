// Autoteste do modo família e do token: node scripts/check-family.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { family } from "../worker/family.js";
import { verify } from "../worker/token.js";

const sql = new DatabaseSync(":memory:");
sql.exec(readFileSync(new URL("../worker/family.sql", import.meta.url), "utf8"));
const db = {
  prepare: (s) => ({ bind: (...a) => ({
    first: async () => sql.prepare(s).get(...a) ?? null,
    all: async () => ({ results: sql.prepare(s).all(...a) }),
    run: async () => ({ meta: { changes: Number(sql.prepare(s).run(...a).changes) } }),
  }) }),
  batch: async (list) => { for (const x of list) await x.run(); },
};
const u = (id) => ({ uid: id, email: `${id}@x.com` });
const go = (who, action, b = {}) => family(action, b, db, u(who));
const is = async (p, status) => assert.equal((await p).status, status);
const me = async (who) => (await go(who, "me")).body;
const tok = async () => (await go("ana", "invite")).body.token;

await is(go("ana", "create", { family: "Silva", name: "Ana" }), 200);
const t1 = await tok();
await is(go("bia", "join", { token: "errado", name: "Bia" }), 404);
await is(go("bia", "join", { token: t1, name: "Bia" }), 200);
await is(go("caio", "join", { token: t1, name: "Caio" }), 404); // uso único
await is(go("bia", "invite"), 403); // só o dono convida
await is(go("bia", "manage", { uid: "ana", status: "blocked" }), 403);
await is(go("ana", "manage", { uid: "ana", status: "blocked" }), 404);
await is(go("zeca", "add", { kind: "tarefa", title: "x" }), 403); // fora da família

await is(go("ana", "add", { kind: "conta", title: "Luz", amount: 120 }), 200);
await is(go("ana", "add", { kind: "tarefa", title: "Mercado" }), 200);
assert.deepEqual((await me("bia")).items.map((i) => i.title), ["Mercado"], "contas escondidas por padrão");
assert.equal((await me("bia")).members[0].email, undefined, "membro não vê e-mails");
const luz = (await me("ana")).items.find((i) => i.title === "Luz").id;
await is(go("bia", "toggle", { id: luz }), 404);
await is(go("bia", "add", { kind: "conta", title: "x" }), 403);

await go("ana", "manage", { uid: "bia", see_bills: true, can_edit: false });
assert.equal((await me("bia")).items.length, 2);
await is(go("bia", "delete", { id: luz }), 403);
await go("ana", "manage", { uid: "bia", status: "suspended" });
assert.equal((await me("bia")).items.length, 0);
await is(go("bia", "add", { kind: "tarefa", title: "x" }), 403);
await go("ana", "manage", { uid: "bia", status: "blocked" });
assert.equal((await me("bia")).family, null);
await is(go("bia", "join", { token: await tok(), name: "Bia" }), 403);
await is(go("bia", "create", { family: "Outra", name: "Bia" }), 200); // bloqueada lá, livre para o resto
await is(go("ana", "leave"), 200);
assert.equal((await me("ana")).family, null);
assert.equal(sql.prepare("SELECT COUNT(*) n FROM fitems").get().n, 0);

// token
const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", publicKey)), kid: "k1" };
const b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
const sign = async (body, head = { alg: "RS256", kid: "k1" }) => {
  const data = `${b64(head)}.${b64(body)}`;
  return `${data}.${Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, new TextEncoder().encode(data))).toString("base64url")}`;
};
const good = { aud: "vence-73b74", iss: "https://securetoken.google.com/vence-73b74", sub: "u1", email: "a@b.com", iat: 1000, exp: 5000 };
const keys = async () => [jwk];
assert.equal((await verify(await sign(good), keys, 2000)).uid, "u1");
assert.equal(await verify(await sign(good), keys, 6000), null, "vencido");
assert.equal(await verify(await sign({ ...good, aud: "outro" }), keys, 2000), null);
assert.equal(await verify(await sign(good, { alg: "none", kid: "k1" }), keys, 2000), null);
const forged = (await sign(good)).split("."); forged[1] = b64({ ...good, sub: "admin" });
assert.equal(await verify(forged.join("."), keys, 2000), null, "assinatura adulterada");
console.log("family: ok");
