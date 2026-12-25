import { DurableObject } from "cloudflare:workers";
import { family } from "./family.js";
import { verify } from "./token.js";
import { push, tick, nextAt } from "./push.js";
import { capProgress } from "./progress.js";
// API social do Vence (opt-in): só apelido, XP e sequência. Nunca recebe garantias, assinaturas, valores ou fotos.
// shortcut: XP vem do aparelho (dá para forjar); serve para ranking entre amigos, não para prêmios. Se houver prêmio, validar no servidor.

// O site usa o mesmo domínio; só o app instalado (Capacitor) precisa de CORS.
const APP_ORIGINS = ["https://localhost", "capacitor://localhost"];
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff", "strict-transport-security": "max-age=31536000", "referrer-policy": "no-referrer" } });
const cors = (res, origin) => {
  if (APP_ORIGINS.includes(origin)) {
    res.headers.set("access-control-allow-origin", origin);
    res.headers.set("access-control-allow-headers", "content-type");
    res.headers.set("access-control-allow-methods", "POST, OPTIONS");
    res.headers.set("vary", "origin");
  }
  return res;
};
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O/1/I
const rand = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => ALPHA[b % ALPHA.length]).join("");
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const clean = (n) => String(n ?? "").replace(/[^\p{L}\p{N} ._-]/gu, "").trim().slice(0, 20);
const int = (n, max) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)));

async function auth(env, b) {
  if (!b.id || !b.token) return null;
  const p = await env.DB.prepare("SELECT * FROM players WHERE id=?").bind(String(b.id)).first();
  return p && p.token_hash === (await sha(String(b.token))) ? p : null;
}

async function link(env, a, b) {
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO friends (a,b) VALUES (?,?)").bind(a, b),
    env.DB.prepare("INSERT OR IGNORE INTO friends (a,b) VALUES (?,?)").bind(b, a),
  ]);
}

async function route(path, b, env) {
  if (path === "/api/join") {
    const nick = clean(b.nick);
    if (nick.length < 2) return json({ error: "Escolha um apelido com 2 ou mais letras." }, 400);
    const id = crypto.randomUUID(), token = crypto.randomUUID(), code = rand(6), now = Date.now();
    const cap = capProgress(b.xp, b.streak, now, now);
    await env.DB.prepare("INSERT INTO players (id,token_hash,nick,code,xp,streak,created,updated) VALUES (?,?,?,?,?,?,?,?)")
      .bind(id, await sha(token), nick, code, cap.xp, cap.streak, now, now).run();
    if (b.invite) {
      const f = await env.DB.prepare("SELECT id FROM players WHERE code=?").bind(String(b.invite).toUpperCase().trim()).first();
      if (f) await link(env, id, f.id);
    }
    return json({ id, token, code });
  }
  const me = await auth(env, b);
  if (!me) return json({ error: "Sessão inválida." }, 401);
  if (path === "/api/add") {
    const f = await env.DB.prepare("SELECT id,nick FROM players WHERE code=?").bind(String(b.code || "").toUpperCase().trim()).first();
    if (!f) return json({ error: "Código não encontrado." }, 404);
    if (f.id === me.id) return json({ error: "Esse é o seu próprio código." }, 400);
    await link(env, me.id, f.id);
    return json({ ok: true, nick: f.nick });
  }
  if (path === "/api/sync") {
    const cap = capProgress(b.xp, b.streak, me.created, Date.now());
    await env.DB.prepare("UPDATE players SET xp=?, streak=?, updated=? WHERE id=?").bind(cap.xp, cap.streak, Date.now(), me.id).run();
    const { results } = await env.DB.prepare(
      "SELECT p.id,p.nick,p.xp,p.streak FROM players p WHERE p.id=? OR p.id IN (SELECT b FROM friends WHERE a=?) ORDER BY p.xp DESC LIMIT 50"
    ).bind(me.id, me.id).all();
    return json({ code: me.code, ranking: results.map((r) => ({ nick: r.nick, xp: r.xp, streak: r.streak, me: r.id === me.id })) });
  }
  if (path === "/api/leave") { // direito de eliminação (LGPD)
    await env.DB.batch([
      env.DB.prepare("DELETE FROM friends WHERE a=? OR b=?").bind(me.id, me.id),
      env.DB.prepare("DELETE FROM players WHERE id=?").bind(me.id),
    ]);
    return json({ ok: true });
  }
  return json({ error: "Não encontrado." }, 404);
}

async function handle(req, env, path) {
  if (req.method === "OPTIONS") return new Response(null, { status: 204 });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);
  // Criar jogador e adicionar por código: limite por IP contra spam e tentativa de adivinhar código.
  if (["/api/join", "/api/add", "/api/family/join", "/api/family/preview", "/api/family/create", "/api/family/invite", "/api/push/email"].includes(path) && env.LIMITER) {
    const { success } = await env.LIMITER.limit({ key: req.headers.get("cf-connecting-ip") || "?" });
    if (!success) return json({ error: "Muitas tentativas. Espere um minuto." }, 429);
  }
  const text = await req.text();
  if (text.length > (path === "/api/push/sync" ? 4000 : 2000)) return json({ error: "Pedido grande demais." }, 413);
  let body;
  try { body = JSON.parse(text); } catch { body = null; }
  if (!body || typeof body !== "object") return json({ error: "Pedido inválido." }, 400);
  try {
    if (path.startsWith("/api/push/")) {
      if (!body.id && path === "/api/push/sync" && env.LIMITER && !(await env.LIMITER.limit({ key: req.headers.get("cf-connecting-ip") || "?" })).success) return json({ error: "Muitas tentativas. Espere um minuto." }, 429);
      const r = await push(path.slice("/api/push/".length), body, env, verify);
      if (r.next) await env.CLOCK.get(env.CLOCK.idFromName("main")).wake(r.next);
      return json(r.body, r.status);
    }
    if (!path.startsWith("/api/family/")) return await route(path, body, env);
    const user = await verify(body.idToken);
    if (!user) return json({ error: "Entre na sua conta de novo." }, 401);
    const r = await family(path.slice("/api/family/".length), body, env.DB, user);
    return json(r.body, r.status);
  }
  catch { return json({ error: "Erro no servidor. Tente de novo." }, 500); }
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(req);
    return cors(await handle(req, env, path), req.headers.get("origin"));
  },
};

// Despertador dos avisos: acorda só no horário do próximo. (A conta já usa todas as tarefas agendadas do plano grátis.)
export class Clock extends DurableObject {
  async wake(at) {
    const cur = await this.ctx.storage.getAlarm();
    if (!cur || at < cur) await this.ctx.storage.setAlarm(at);
  }
  async alarm() {
    let at;
    try { await tick(this.env); at = await nextAt(this.env); }
    catch (e) { console.error("despertador", e?.message); at = Date.now() + 60000; }
    if (at) await this.wake(Math.max(at, Date.now() + 2000));
  }
}
