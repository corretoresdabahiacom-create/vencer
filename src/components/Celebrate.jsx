import { useEffect, useRef } from "react";
import Icon3D from "./Icon3D.jsx";

// Confete: só roda quando uma conquista acontece (evento "vence:confetti"). Respeita "reduzir movimento".
export function Confetti() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    let parts = [], raf;
    const colors = ["--accent", "--safe", "--warn", "--urgent"].map((v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim().replace(/ /g, ","));
    const loop = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.vy += 0.25; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 1;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.fillStyle = `rgb(${p.c})`; ctx.fillRect(-4, -2, 8, 4); ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(loop) : 0;
    };
    const fire = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      cv.width = innerWidth; cv.height = innerHeight;
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * Math.PI - Math.PI, sp = 6 + Math.random() * 9;
        parts.push({ x: cv.width / 2, y: cv.height * 0.55, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 0, vr: (Math.random() - 0.5) * 0.4, life: 90 + Math.random() * 50, c: colors[i % 4] });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };
    addEventListener("vence:confetti", fire);
    return () => { removeEventListener("vence:confetti", fire); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 pointer-events-none z-[60]" />;
}

export const burst = () => dispatchEvent(new Event("vence:confetti"));

export function Toasts({ items }) {
  return (
    <div className="fixed top-3 left-0 right-0 z-[70] flex flex-col items-center gap-2 pointer-events-none px-4" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className="glass glass-strong sheet rounded-2xl pl-2 pr-4 py-2 flex items-center gap-2 text-sm font-medium">
          <Icon3D kind={t.icon} size={28} /> {t.text}
        </div>
      ))}
    </div>
  );
}
