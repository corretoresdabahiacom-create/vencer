import { useEffect, useRef, useState } from "react";

const KEY = "vence-cloud"; // { uid, last }
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
const ERRORS = {
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/email-already-in-use": "Este e-mail já tem conta. Use Entrar.",
  "auth/weak-password": "A senha precisa de pelo menos 6 caracteres.",
  "auth/invalid-email": "E-mail inválido.",
  "auth/network-request-failed": "Sem internet. Tente de novo.",
  "auth/too-many-requests": "Muitas tentativas. Espere alguns minutos.",
  "auth/operation-not-allowed": "Login por e-mail ainda não foi ativado no Firebase.",
  "permission-denied": "O Firestore recusou. Publique as regras de segurança.",
  unavailable: "Sem internet. Seus dados estão salvos no aparelho.",
};
export const explain = (e) => ERRORS[e?.code] || "Não deu certo. Tente de novo.";

export function useCloud() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const api = useRef(null), timer = useRef(null), busy = useRef(false), user = useRef(null);

  async function run() {
    if (!user.current || busy.current || localStorage.getItem("vence-vault")) return; // cofre fechado: não sincroniza
    busy.current = true;
    try {
      const st = read();
      const r = await api.current.sync(st?.uid === user.current.uid ? st.last : null);
      localStorage.setItem(KEY, JSON.stringify({ uid: user.current.uid, last: r.text }));
      if (r.changed) dispatchEvent(new Event("vence-remote"));
      if (r.again) later();
      setStatus("Sincronizado.");
    } catch (e) { setStatus(explain(e)); }
    busy.current = false;
  }
  const later = () => { clearTimeout(timer.current); timer.current = setTimeout(run, 2000); };

  async function load() {
    if (api.current) return api.current;
    const m = await import("./firebase.js");
    if (api.current) return api.current;
    api.current = m;
    m.onUser((u) => {
      const st = read();
      // Aparelho com itens de outra conta: pergunta antes de juntar.
      if (u && st && st.uid !== u.uid && !confirm("Os itens deste aparelho vieram de outra conta. Juntar a esta?")) return m.logout();
      user.current = u;
      setEmail(u?.email || "");
      if (u) run();
    });
    return m;
  }

  useEffect(() => {
    if (read()) load().catch(() => {});
    const visible = () => document.visibilityState === "visible" && run();
    addEventListener("vence-local", later);
    addEventListener("online", run);
    document.addEventListener("visibilitychange", visible);
    return () => { removeEventListener("vence-local", later); removeEventListener("online", run); document.removeEventListener("visibilitychange", visible); };
  }, []);

  // Sair mantém os itens no aparelho e na nuvem.
  const logout = async () => { user.current = null; clearTimeout(timer.current); await (await load()).logout(); setStatus(""); };
  return { email, status, load, logout, forget: () => localStorage.removeItem(KEY) };
}
