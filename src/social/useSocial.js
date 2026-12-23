import { useState, useCallback, useEffect, useRef } from "react";

// Ranking entre amigos (opt-in). Envia só apelido, XP e sequência; nunca garantias, valores ou fotos.
const KEY = "vence-social";
const BASE = import.meta.env.VITE_API_BASE || ""; // vazio = mesmo domínio; no app Android aponta para o site
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };

async function call(path, body) {
  const r = await fetch(`${BASE}/api/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Sem conexão. Tente de novo.");
  return j;
}

export function useSocial(progress) {
  const [acc, setAcc] = useState(load);
  const [ranking, setRanking] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const last = useRef(0);

  const save = (a) => { setAcc(a); a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY); };
  const run = async (fn) => { setBusy(true); setError(""); try { return await fn(); } catch (e) { setError(e.message); } finally { setBusy(false); } };

  const sync = useCallback((a = acc) => a && run(async () => {
    const r = await call("sync", { id: a.id, token: a.token, xp: progress.xp, streak: progress.streak });
    setRanking(r.ranking);
  }), [acc, progress.xp, progress.streak]);

  const join = (nick, invite) => run(async () => {
    const r = await call("join", { nick, invite, xp: progress.xp, streak: progress.streak });
    const a = { id: r.id, token: r.token, code: r.code, nick };
    save(a);
    await sync(a);
  });
  const addFriend = (code) => run(async () => { await call("add", { id: acc.id, token: acc.token, code }); await sync(); });
  const leave = () => run(async () => { await call("leave", { id: acc.id, token: acc.token }); save(null); setRanking(null); });

  // Atualiza ao abrir e quando o XP muda (no máximo 1x a cada 20s).
  useEffect(() => {
    if (acc && Date.now() - last.current > 20000) { last.current = Date.now(); sync(); }
  }, [acc, progress.xp]);

  return { acc, ranking, busy, error, join, addFriend, leave, sync };
}
