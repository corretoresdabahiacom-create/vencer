import { useState, useEffect, useRef } from "react";

const NAG_INTERVAL_MS = 15 * 60 * 1000; // reenvia a cada 15min enquanto não confirmado

export function useNotifications(activeAlerts) {
  const [permission, setPermission] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );
  const lastNagRef = useRef({});
  const originalTitle = useRef(typeof document !== "undefined" ? document.title : "Vence");
  const flashRef = useRef(null);

  function requestPermission() {
    if (typeof Notification === "undefined") return;
    Notification.requestPermission().then((result) => {
      setPermission(result);
    });
  }

  // Dispara notificação do navegador, no máximo 1x a cada 15min por checkpoint
  useEffect(() => {
    if (permission !== "granted") return;
    activeAlerts.forEach((item) => {
      item.pending.forEach((cp) => {
        const nagKey = `${item.kind}-${item.id}-${cp.key}`;
        const last = lastNagRef.current[nagKey] || 0;
        if (Date.now() - last >= NAG_INTERVAL_MS) {
          try {
            new Notification(`Vence: ${item.name}`, {
              body: `${cp.label}. Confirme "Ciente" ou "Resolvido" no app para parar o aviso.`,
              tag: nagKey,
            });
            lastNagRef.current[nagKey] = Date.now();
          } catch {
            // Notification pode falhar em contextos restritos; ignoramos.
          }
        }
      });
    });
  }, [activeAlerts, permission]);

  // Título da aba pisca enquanto houver alerta pendente
  useEffect(() => {
    if (activeAlerts.length === 0) {
      clearInterval(flashRef.current);
      document.title = originalTitle.current;
      return;
    }
    let flip = false;
    flashRef.current = setInterval(() => {
      document.title = flip ? originalTitle.current : `⚠️ ${activeAlerts.length} vencimento(s)!`;
      flip = !flip;
    }, 1500);
    return () => clearInterval(flashRef.current);
  }, [activeAlerts.length]);

  return { permission, requestPermission };
}
