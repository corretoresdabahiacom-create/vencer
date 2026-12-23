// Modo família. Só o que é anotado aqui é compartilhado; os itens pessoais nunca passam por este arquivo.
// Toda permissão é conferida no servidor, a partir do uid do token (nunca do corpo do pedido).
const DAY = 864e5, MAX_MEMBERS = 10, MAX_ITEMS = 500;
const clean = (n, max = 20) => String(n ?? "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, max);
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const random = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
const fail = (error, status = 400) => ({ status, body: { error } });
const ok = (body = { ok: true }) => ({ status: 200, body });

export async function family(action, b, db, user) {
  const q = (sql, ...a) => db.prepare(sql).bind(...a);
  const me = await q("SELECT * FROM members WHERE uid=? AND status!='blocked'", user.uid).first();
  const owner = me?.role === "owner";

  const invite = async () => {
    const row = await q("SELECT i.*, f.name AS family FROM invites i JOIN families f ON f.id=i.family_id WHERE token_hash=?", await sha(String(b.token || ""))).first();
    return row && !row.used_by && row.expires > Date.now() ? row : null;
  };

  if (action === "me") {
    if (!me) return ok({ family: null });
    const fam = await q("SELECT name FROM families WHERE id=?", me.family_id).first();
    const out = { family: fam.name, role: me.role, status: me.status, see_tasks: !!me.see_tasks, see_bills: !!me.see_bills, can_edit: !!me.can_edit, members: [], items: [] };
    if (me.status !== "active") return ok(out);
    const { results: members } = await q("SELECT uid,name,email,role,status,see_tasks,see_bills,can_edit FROM members WHERE family_id=? ORDER BY role DESC, name", me.family_id).all();
    out.members = owner ? members : members.filter((m) => m.status === "active").map((m) => ({ name: m.name, role: m.role }));
    const { results: items } = await q("SELECT id,kind,title,amount,date,done,author FROM fitems WHERE family_id=? ORDER BY done, date", me.family_id).all();
    out.items = items.filter((i) => (i.kind === "tarefa" ? me.see_tasks : me.see_bills));
    return ok(out);
  }

  if (action === "create") {
    if (me) return fail("Você já participa de uma família.");
    const name = clean(b.family, 30), mine = clean(b.name);
    if (name.length < 2 || mine.length < 2) return fail("Preencha o nome da família e o seu.");
    const id = crypto.randomUUID();
    await db.batch([
      q("INSERT INTO families (id,name,created) VALUES (?,?,?)", id, name, Date.now()),
      q("INSERT INTO members (family_id,uid,name,email,role,see_bills) VALUES (?,?,?,?,'owner',1)", id, user.uid, mine, user.email),
    ]);
    return ok();
  }

  if (action === "preview") {
    const row = await invite();
    return row ? ok({ family: row.family }) : fail("Convite inválido, usado ou vencido. Peça um novo.", 404);
  }

  if (action === "join") {
    if (me) return fail("Você já participa de uma família. Saia dela antes.");
    const row = await invite(), mine = clean(b.name);
    if (!row) return fail("Convite inválido, usado ou vencido. Peça um novo.", 404);
    if (mine.length < 2) return fail("Diga seu nome.");
    if (await q("SELECT 1 FROM members WHERE family_id=? AND uid=?", row.family_id, user.uid).first()) return fail("Seu acesso a esta família foi bloqueado.", 403);
    const { n } = await q("SELECT COUNT(*) AS n FROM members WHERE family_id=? AND status!='blocked'", row.family_id).first();
    if (n >= MAX_MEMBERS) return fail("A família está cheia.");
    const used = await q("UPDATE invites SET used_by=? WHERE token_hash=? AND used_by IS NULL", user.uid, row.token_hash).run();
    if (used.meta.changes !== 1) return fail("Este convite já foi usado.", 404);
    await q("INSERT INTO members (family_id,uid,name,email,role) VALUES (?,?,?,?,'member')", row.family_id, user.uid, mine, user.email).run();
    return ok();
  }

  if (!me) return fail("Você não participa de uma família.", 403);

  if (action === "leave") {
    if (owner) await db.batch(["fitems", "invites", "members"].map((t) => q(`DELETE FROM ${t} WHERE family_id=?`, me.family_id)).concat(q("DELETE FROM families WHERE id=?", me.family_id)));
    else await q("DELETE FROM members WHERE family_id=? AND uid=?", me.family_id, user.uid).run();
    return ok();
  }

  if (action === "invite" || action === "manage") {
    if (!owner) return fail("Só quem criou a família pode fazer isso.", 403);
    if (action === "invite") {
      const token = random();
      await db.batch([
        q("DELETE FROM invites WHERE family_id=? AND (used_by IS NOT NULL OR expires<?)", me.family_id, Date.now()),
        q("INSERT INTO invites (token_hash,family_id,expires) VALUES (?,?,?)", await sha(token), me.family_id, Date.now() + 2 * DAY),
      ]);
      return ok({ token });
    }
    const t = await q("SELECT * FROM members WHERE family_id=? AND uid=?", me.family_id, String(b.uid || "")).first();
    if (!t || t.role === "owner") return fail("Pessoa não encontrada.", 404);
    if (b.remove) await q("DELETE FROM members WHERE family_id=? AND uid=?", me.family_id, t.uid).run();
    else {
      const status = ["active", "suspended", "blocked"].includes(b.status) ? b.status : t.status;
      const flag = (k) => (typeof b[k] === "boolean" ? Number(b[k]) : t[k]);
      await q("UPDATE members SET status=?, see_tasks=?, see_bills=?, can_edit=? WHERE family_id=? AND uid=?", status, flag("see_tasks"), flag("see_bills"), flag("can_edit"), me.family_id, t.uid).run();
    }
    return ok();
  }

  if (me.status !== "active") return fail("Seu acesso está suspenso.", 403);
  if (!me.can_edit) return fail("Você só pode ver.", 403);
  const allowed = (kind) => (kind === "tarefa" ? me.see_tasks : kind === "conta" ? me.see_bills : 0);

  if (action === "add") {
    const title = clean(b.title, 80), amount = Math.max(0, Math.min(1e9, Number(b.amount) || 0));
    const date = /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : "";
    if (!allowed(b.kind)) return fail("Sem permissão.", 403);
    if (!title) return fail("Escreva o que é.");
    const { n } = await q("SELECT COUNT(*) AS n FROM fitems WHERE family_id=?", me.family_id).first();
    if (n >= MAX_ITEMS) return fail("A lista está cheia. Apague itens antigos.");
    await q("INSERT INTO fitems (id,family_id,kind,title,amount,date,author,created) VALUES (?,?,?,?,?,?,?,?)", crypto.randomUUID(), me.family_id, b.kind, title, amount, date, me.name, Date.now()).run();
    return ok();
  }

  if (action === "toggle" || action === "delete") {
    const item = await q("SELECT * FROM fitems WHERE id=? AND family_id=?", String(b.id || ""), me.family_id).first();
    if (!item || !allowed(item.kind)) return fail("Item não encontrado.", 404);
    await (action === "delete" ? q("DELETE FROM fitems WHERE id=?", item.id) : q("UPDATE fitems SET done=? WHERE id=?", item.done ? 0 : 1, item.id)).run();
    return ok();
  }
  return fail("Não encontrado.", 404);
}
