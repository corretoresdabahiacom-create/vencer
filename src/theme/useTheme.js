import { useState, useEffect } from "react";

export const DEFAULTS = { mode: "auto", accent: "#5B6CFF", safe: "#22C58B", warn: "#F5A524", urgent: "#FF5C6C" };
export const PRESETS = [
  ["Violeta", "#6C5CE7"], ["Azul", "#5B6CFF"], ["Verde", "#10B981"],
  ["Rosa", "#EC4899"], ["Laranja", "#F97316"], ["Grafite", "#475569"],
];
const KEY = "vence-settings";
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return DEFAULTS; }
}

export function useTheme() {
  const [s, setS] = useState(load);
  const [sysDark, setSysDark] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);

  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const on = (e) => setSysDark(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const resolved = s.mode === "auto" ? (sysDark ? "dark" : "light") : s.mode;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolved;
    ["accent", "safe", "warn", "urgent"].forEach((k) => root.style.setProperty(`--${k}`, rgb(s[k])));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolved === "dark" ? "#090B1C" : "#EEF0FF");
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem espaço: ignora */ }
  }, [s, resolved]);

  return { settings: s, resolved, set: (patch) => setS((p) => ({ ...p, ...patch })), reset: () => setS(DEFAULTS) };
}
