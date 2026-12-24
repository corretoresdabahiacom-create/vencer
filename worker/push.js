// Avisos com o app fechado. O servidor guarda só os HORÁRIOS (em minutos) e para onde avisar: nunca o nome do item.
// O push vai vazio; o texto é montado no próprio aparelho (public/sw.js).
const HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
const SITE = "https://vencer.corretoresdabahia-com.workers.dev";
const REPEAT = [0, 5, 10]; // minutos: toca 3 vezes até a pessoa abrir o app
const enc = new TextEncoder();
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const fail = (error, status = 400) => ({ status, body: { error } });
const ok = (body = { ok: true }) => ({ status: 200, body });

// Só servidores de push conhecidos: sem isso o Worker poderia ser usado para chamar qualquer endereço.
export function validEndpoint(e) {
  try { const u = new URL(e); return u.protocol === "https:" && !u.port && HOSTS.test(u.hostname) && e.length < 1000; } catch { return false; }
}
// [[minuto, 1 = primeiro aviso | 0 = repetição], ...] só do que ainda vai acontecer.
export function plan(times, now) {
  const m = new Map();
  for (const t of (Array.isArray(times) ? times : []).filter((x) => Number.isInteger(x) && x > now && x < now + 1100000).sort((a, b) => a - b).slice(0, 100))
    for (const r of REPEAT) m.set(t + r, Math.max(m.get(t + r) || 0, r ? 0 : 1));
  return [...m].sort((a, b) => a[0] - b[0]);
}

// A chave é criada uma vez e fica no D1 (fora do repositório).
async function vapid(db) {
  const get = () => db.prepare("SELECT value FROM app_keys WHERE name=?").bind("vapid").first();
  let row = await get();
  if (!row) {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    await db.prepare("INSERT OR IGNORE INTO app_keys (name,value) VALUES ('vapid',?)").bind(JSON.stringify(await crypto.subtle.exportKey("jwk", k.privateKey))).run();
    row = await get();
  }
  const jwk = JSON.parse(row.value), raw = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  return { jwk, pub: b64(new Uint8Array([4, ...raw(jwk.x), ...raw(jwk.y)])) };
}
async function authorization(endpoint, { jwk, pub }, now) {
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const j = (o) => b64(enc.encode(JSON.stringify(o)));
  const data = `${j({ typ: "JWT", alg: "ES256" })}.${j({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 43200, sub: SITE })}`;
  return `vapid t=${data}.${b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(data)))}, k=${pub}`;
}

export async function push(action, b, env, verify, now = Date.now(), send = (...a) => fetch(...a)) {
  const db = env.DB, q = (sql, ...a) => db.prepare(sql).bind(...a), mail = !!(env.BREVO_API_KEY && env.MAIL_FROM);
  if (action === "key") return ok({ key: (await vapid(db)).pub, mail });
  if (b.endpoint && !validEndpoint(b.endpoint)) return fail("Endereço de aviso inválido.");
  const list = plan(b.times, Math.floor(now / 60000)), next = list[0]?.[0] ?? null;

  if (action === "sync" && !b.id) {
    const id = crypto.randomUUID(), token = crypto.randomUUID();
    await q("INSERT INTO push_devices (id,token_hash,endpoint,times,next,updated) VALUES (?,?,?,?,?,?)", id, await sha(token), b.endpoint || null, JSON.stringify(list), next, now).run();
    return { ...ok({ id, token }), next: next && next * 60000 };
  }
  const dev = await q("SELECT * FROM push_devices WHERE id=?", String(b.id || "")).first();
  if (!dev || dev.token_hash !== (await sha(String(b.token || "")))) return fail("Aparelho não encontrado.", 401);
  // O app sincroniza ao ser aberto: a lista nova só tem o futuro, então as repetições do que já tocou param aqui.
  if (action === "sync") {
    await q("UPDATE push_devices SET endpoint=?, times=?, next=?, updated=? WHERE id=?", b.endpoint || null, JSON.stringify(list), next, now, dev.id).run();
    return { ...ok({ email: !!dev.email }), next: next && next * 60000 };
  }
  if (action === "off") { await q("DELETE FROM push_devices WHERE id=?", dev.id).run(); return ok(); }
  if (action === "email") {
    if (!b.on) { await q("UPDATE push_devices SET email=NULL WHERE id=?", dev.id).run(); return ok({ email: false }); }
    if (!mail) return fail("O envio por e-mail ainda não foi ativado.");
    const user = await verify(b.idToken);
    if (!user?.email) return fail("Entre na sua conta de novo.", 401);
    if (!user.verified) return fail("Confirme seu e-mail primeiro.", 403); // senão daria para mandar aviso para o e-mail de outra pessoa
    if (!(await email(env, user.email, "Avisos por e-mail ligados", "Pronto! Você vai receber um e-mail quando um lembrete tocar no Vence:", send))) return fail("O Brevo recusou o envio. Confira a chave, o remetente e o bloqueio de IP.", 502);
    await q("UPDATE push_devices SET email=? WHERE id=?", user.email, dev.id).run();
    return ok({ email: true });
  }
  return fail("Não encontrado.", 404);
}

// E-mail pelo Brevo. Nunca leva o conteúdo do lembrete. Devolve se foi aceito.
async function email(env, to, subject, line, send) {
  try {
    const res = await send("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "Vence", email: env.MAIL_FROM }, to: [{ email: to }], subject,
        textContent: `${line}\n${SITE}\n\nPor privacidade, o e-mail não mostra o conteúdo.\nPara parar: Ajustes > Avisos > desmarque "Avisar também por e-mail".` }) });
    if (!res.ok) console.error("email", res.status);
    return res.ok;
  } catch { console.error("email falhou"); return false; }
}

export async function nextAt(env) {
  const { t } = await env.DB.prepare("SELECT MIN(next) AS t FROM push_devices WHERE next>?").bind(0).first();
  return t && t * 60000;
}

// shortcut: 20 aparelhos por vez, a cada 2 s (limite de chamadas do plano grátis); com milhares no mesmo horário, usar Queues.
export async function tick(env, send = (...a) => fetch(...a), now = Date.now()) {
  const db = env.DB, q = (sql, ...a) => db.prepare(sql).bind(...a), min = Math.floor(now / 60000);
  if (min % 60 === 0) await q("DELETE FROM push_devices WHERE updated<?", now - 180 * 864e5).run();
  const { results } = await q("SELECT * FROM push_devices WHERE next<=? ORDER BY next LIMIT 20", min).all();
  if (!results.length) return;
  const keys = await vapid(db), mailed = new Set();
  await Promise.all(results.map(async (d) => {
    const all = JSON.parse(d.times), due = all.filter(([m]) => m <= min), rest = all.filter(([m]) => m > min);
    const r = await q("UPDATE push_devices SET times=?, next=? WHERE id=? AND next=?", JSON.stringify(rest), rest[0]?.[0] ?? null, d.id, d.next).run();
    if (r.meta.changes !== 1 || !due.some(([m]) => m > min - 60)) return;
    if (d.endpoint) try {
      const res = await send(d.endpoint, { method: "POST", headers: { authorization: await authorization(d.endpoint, keys, now), ttl: "600", urgency: "high" } });
      if (res.status === 404 || res.status === 410) await q("UPDATE push_devices SET endpoint=NULL WHERE id=? AND endpoint=?", d.id, d.endpoint).run();
      else if (!res.ok) console.error("push", res.status);
    } catch { console.error("push falhou"); }
    // E-mail só no primeiro aviso, e um por pessoa mesmo com dois aparelhos.
    if (d.email && env.BREVO_API_KEY && due.some(([, first]) => first) && !mailed.has(d.email)) {
      mailed.add(d.email);
      await email(env, d.email, "Você tem um lembrete no Vence", "Há um lembrete marcado para agora. Abra o Vence para ver:", send);
    }
  }));
}
