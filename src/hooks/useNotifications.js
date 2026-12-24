import { useState, useEffect, useRef } from "react";
import { REPEAT } from "../utils/reminders.js";
import { isNative } from "../native/notify.js";
import { saveLocal, syncPush, pushInfo } from "../native/pushApi.js";

const supported = typeof Notification !== "undefined";
let audio;
// O navegador só libera som depois de um toque na tela.
const unlock = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== "running") audio.resume().catch(() => {}); } catch { /* sem áudio */ } };
function ring() {
  navigator.vibrate?.([500, 200, 500, 200, 500]);
  if (audio?.state !== "running") return;
  for (let i = 0; i < 6; i++) {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.35;
    o.frequency.value = i % 2 ? 660 : 880;
    g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.3);
  }
}

// list = lembretes (utils/reminders.js); unseen = quantos já tocaram e seguem sem confirmação no app.
export function useNotifications(list, unseen, onRing) {
  const [permission, setPermission] = useState(isNative ? "granted" : supported ? Notification.permission : "unsupported");
  const [test, setTest] = useState(null), [opened, setOpened] = useState(0), [mail, setMailState] = useState({ available: false, on: false }), [error, setError] = useState("");
  const [heard, setHeard] = useState([]); // já confirmados na tela: param de tocar
  const all = (test ? [...list, test] : list).filter((r) => !(r.at <= Date.now() && heard.includes(`${r.id}@${r.at}`)));
  const latest = useRef(); latest.current = { all, onRing };
  const title = useRef(document.title);
  const next = all.filter((r) => r.at > Date.now()).sort((a, b) => a.at - b.at).slice(0, 100);

  useEffect(() => {
    const vis = () => document.visibilityState === "visible" && setOpened((x) => x + 1);
    addEventListener("pointerdown", unlock); document.addEventListener("visibilitychange", vis);
    pushInfo().then((r) => setMailState((m) => ({ ...m, available: r.mail }))).catch(() => {});
    return () => { removeEventListener("pointerdown", unlock); document.removeEventListener("visibilitychange", vis); };
  }, []);

  // Com o app aberto: som, vibração e mensagem, repetindo enquanto o lembrete não for confirmado.
  useEffect(() => {
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now(), { all, onRing } = latest.current;
      const hit = document.visibilityState === "visible" ? all.filter((r) => REPEAT.some((d) => r.at + d > last && r.at + d <= now)) : [];
      last = now;
      if (hit.length) { ring(); onRing(hit); }
    }, 5000);
    return () => clearInterval(id);
  }, []);

  // Abrir o app (ou mudar algo) reenvia só os próximos horários: isso para as repetições do que já tocou.
  const sig = JSON.stringify([all.map((r) => [r.id, r.at, r.title]), permission, opened]);
  useEffect(() => {
    if (document.visibilityState !== "visible") return;
    navigator.serviceWorker?.ready.then((r) => r.getNotifications()).then((n) => n.forEach((x) => x.close())).catch(() => {});
    const id = setTimeout(() => syncPush(next).then((r) => { setError(""); if ("email" in r) setMailState((m) => ({ ...m, on: r.email })); }, (e) => setError(e.message)), 1000);
    return () => clearTimeout(id);
  }, [sig]);
  useEffect(() => {
    if (document.visibilityState !== "visible") return;
    (unseen ? navigator.setAppBadge?.(unseen) : navigator.clearAppBadge?.())?.catch(() => {});
    saveLocal(next, unseen).catch(() => {});
  }, [sig, unseen]);

  useEffect(() => {
    if (!unseen) return;
    let flip = false;
    const id = setInterval(() => { flip = !flip; document.title = flip ? `(${unseen}) Lembrete` : title.current; }, 1500);
    return () => { clearInterval(id); document.title = title.current; };
  }, [unseen]);

  return {
    permission, error, mail, setMailState, next,
    confirm: (items) => setHeard((h) => [...h.slice(-100), ...items.map((r) => `${r.id}@${r.at}`)]),
    requestPermission: async () => { if (supported && !isNative) setPermission(await Notification.requestPermission()); },
    testSoon: () => setTest({ id: "teste", at: (Math.floor(Date.now() / 60000) + 2) * 60000, title: "Teste do Vence", body: "Os avisos estão funcionando." }),
  };
}
