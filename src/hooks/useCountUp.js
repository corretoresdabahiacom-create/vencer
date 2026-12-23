import { useState, useEffect } from "react";

// Mostra o valor final parado; ao pressionar (run > 0) conta de 0 até ele.
export function useCountUp(target, run = 0, ms = 800) {
  const [v, setV] = useState(target);
  useEffect(() => {
    if (!run || matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(target);
    let raf, t0;
    const step = (t) => {
      t0 ??= t;
      const p = Math.min(1, (t - t0) / ms);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, run, ms]);
  return v;
}
