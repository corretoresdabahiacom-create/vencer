import { useState, useRef, useCallback } from "react";
import { initial, applyEvent } from "./progress.js";

const KEY = "vence-progress";
const load = () => { try { return { ...initial(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return initial(); } };

export function useProgress() {
  const [state, setState] = useState(load);
  const ref = useRef(state);
  const commit = (s) => { ref.current = s; setState(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem espaço */ } };

  // Registra uma ação do usuário; devolve { toasts, burst } para a tela celebrar.
  const act = useCallback((type, ctx = {}) => {
    if (ref.current.calm) return { toasts: [], burst: false };
    const today = new Date().toISOString().slice(0, 10);
    const r = applyEvent(ref.current, type, ctx, today);
    commit(r.state);
    return r;
  }, []);

  const setCalm = (calm) => commit({ ...ref.current, calm });
  return { state, act, setCalm };
}
