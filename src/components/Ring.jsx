import { useState, useEffect } from "react";

const TONE = { safe: "--safe", warn: "--warn", urgent: "--urgent" };

// Anel parado no valor real; ao pressionar o cartão (play muda) ele esvazia e preenche de novo.
export default function Ring({ fraction, tone, size = 64, play = 0, children }) {
  const target = Math.max(0, Math.min(1, fraction));
  const [f, setF] = useState(target);
  useEffect(() => {
    if (!play) return setF(target);
    setF(0);
    const t = setTimeout(() => setF(target), 60);
    return () => clearTimeout(t);
  }, [play, target]);
  const color = `rgb(var(${TONE[tone] || TONE.safe}))`;
  const r = (size - 10) / 2, c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgb(var(--text) / .1)" strokeWidth="6" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="6" fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - f)}
          style={{ transition: f ? "stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)" : "none", filter: `drop-shadow(0 0 5px ${color})` }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}
