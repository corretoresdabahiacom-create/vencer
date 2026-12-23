// Cartão de progresso para compartilhar (imagem 1080x1350). Só mostra números do próprio usuário.
export async function shareCard({ streak, levelText, saved, items }) {
  const W = 1080, H = 1350, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d"), acc = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().replace(/ /g, ",");
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, `rgb(${acc})`); g.addColorStop(1, "#1b1740");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.roundRect(70, 160, W - 140, 1010, 60); c.fill();
  c.fillStyle = "#fff"; c.textAlign = "center";
  c.font = "700 64px system-ui, sans-serif"; c.fillText("Vence", W / 2, 110);
  c.font = "220px system-ui, sans-serif"; c.fillText("🔥", W / 2, 420);
  c.font = "800 190px system-ui, sans-serif"; c.fillText(String(streak), W / 2, 640);
  c.font = "600 54px system-ui, sans-serif"; c.fillText(streak === 1 ? "dia seguido" : "dias seguidos", W / 2, 720);
  c.font = "700 60px system-ui, sans-serif"; c.fillText(levelText, W / 2, 850);
  c.font = "500 52px system-ui, sans-serif";
  c.fillText(`${items} itens sob controle`, W / 2, 950);
  if (saved > 0) c.fillText(`R$ ${Math.round(saved).toLocaleString("pt-BR")} poupados por ano`, W / 2, 1030);
  c.font = "500 42px system-ui, sans-serif"; c.fillStyle = "rgba(255,255,255,.85)";
  c.fillText("Garantias, assinaturas e prazos sem susto", W / 2, 1250);
  const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
  const file = new File([blob], "meu-vence.png", { type: "image/png" });
  const text = "Meu progresso no Vence" + (location.protocol.startsWith("http") ? ` — ${location.origin}` : "");
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text }); return "shared"; } catch { return "cancelled"; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "meu-vence.png"; a.click(); URL.revokeObjectURL(a.href);
  return "downloaded";
}
