// Kit garantia: uma imagem com os dados e a foto da nota, para mostrar ou enviar à loja.
const br = (d) => new Date(d + "T00:00:00").toLocaleDateString("pt-BR");

export async function warrantyKit(w) {
  const photo = w.photo ? await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = w.photo; }) : null;
  const W = 1080, top = 560, ph = photo ? Math.min(1400, Math.round((photo.height / photo.width) * 920)) : 0;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = top + (ph ? ph + 80 : 0) + 80;
  const c = cv.getContext("2d");
  c.fillStyle = "#fff"; c.fillRect(0, 0, W, cv.height);
  c.fillStyle = "#1c192d";
  c.font = "700 56px system-ui, sans-serif"; c.fillText("Dados para garantia", 80, 110);
  c.font = "600 44px system-ui, sans-serif"; c.fillText(w.name, 80, 200, 920);
  c.font = "400 38px system-ui, sans-serif";
  const lines = [
    w.purchaseDate && `Data da compra: ${br(w.purchaseDate)}`,
    w.months && `Prazo informado: ${w.months} meses`,
    w.expiryDate && `Garantia até: ${br(w.expiryDate)}`,
    w.value && `Valor: R$ ${w.value}`,
  ].filter(Boolean);
  lines.forEach((t, i) => c.fillText(t, 80, 280 + i * 60));
  if (photo) c.drawImage(photo, 80, top, 920, (photo.height / photo.width) * 920);
  c.fillStyle = "#60627d"; c.font = "400 28px system-ui, sans-serif";
  c.fillText("Datas digitadas pelo usuário. Vale o que está na nota fiscal e no termo de garantia.", 80, cv.height - 40, 920);
  const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
  const file = new File([blob], "kit-garantia.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch { /* cancelado */ } return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); URL.revokeObjectURL(a.href);
}
