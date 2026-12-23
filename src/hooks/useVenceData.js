import { useState, useEffect } from "react";
import * as api from "../api/client.js";
import { daysBetween, addMonths, rollForward, pendingCheckpoints, defaultAck, toNumber } from "../utils/dates.js";

const ZOMBIE_THRESHOLD_DAYS = 60;

export function useVenceData() {
  const [warranties, setWarranties] = useState([]);
  const [subs, setSubs] = useState([]);
  const [prazos, setPrazos] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.fetchItems();
        setWarranties((data.warranties || []).map((w) => ({ ack: defaultAck(), ...w })));
        setSubs(
          (data.subs || []).map((s) => {
            const rolled = rollForward(s.nextCharge, s.frequency);
            const ack = rolled !== s.nextCharge ? defaultAck() : s.ack || defaultAck();
            return { ack: defaultAck(), ultimoUso: s.ultimoUso || s.nextCharge, ...s, nextCharge: rolled, ack };
          })
        );
        setPrazos(
          (data.prazos || []).map((p) => {
            if (p.recorrencia === "nenhuma") return { ack: defaultAck(), ...p };
            const rolled = rollForward(p.dataVencimento, p.recorrencia === "anual" ? "anual" : "mensal");
            const ack = rolled !== p.dataVencimento ? defaultAck() : p.ack || defaultAck();
            return { ack: defaultAck(), ...p, dataVencimento: rolled, ack };
          })
        );
      } catch (e) {
        setError("Não foi possível carregar seus dados.");
      }
      setLoaded(true);
    };
    load();
    addEventListener("vence-remote", load);
    return () => removeEventListener("vence-remote", load);
  }, []);

  // Recalcula alertas a cada 30s enquanto o app está aberto
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  const warrantyItems = warranties
    .map((w) => {
      const daysLeft = daysBetween(today, w.expiryDate);
      const totalDays = daysBetween(w.purchaseDate, w.expiryDate) || 1;
      const pending = pendingCheckpoints(w, w.expiryDate, now);
      return { ...w, kind: "garantia", dueDate: w.expiryDate, daysLeft, fraction: daysLeft / totalDays, pending };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const subItems = subs
    .map((s) => {
      const daysLeft = daysBetween(today, s.nextCharge);
      const cycle = s.frequency === "anual" ? 365 : 30;
      const pending = pendingCheckpoints(s, s.nextCharge, now);
      const daysSinceUse = daysBetween(s.ultimoUso || s.nextCharge, today);
      return {
        ...s,
        kind: "assinatura",
        dueDate: s.nextCharge,
        daysLeft,
        fraction: daysLeft / cycle,
        pending,
        daysSinceUse,
        isZombie: daysSinceUse >= ZOMBIE_THRESHOLD_DAYS,
      };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const prazoItems = prazos
    .map((p) => {
      const daysLeft = daysBetween(today, p.dataVencimento);
      const totalDays =
        p.recorrencia === "nenhuma"
          ? daysBetween(p.createdAt || today, p.dataVencimento) || 1
          : p.recorrencia === "anual"
          ? 365
          : 30;
      const pending = pendingCheckpoints(p, p.dataVencimento, now);
      return { ...p, kind: "prazo", dueDate: p.dataVencimento, daysLeft, fraction: daysLeft / totalDays, pending };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const activeAlerts = [...warrantyItems, ...subItems, ...prazoItems].filter((i) => i.pending.length > 0);
  const zombieSubs = subItems.filter((s) => s.isZombie);

  // "Selo de assinatura enxuta": aparece quando não há nenhuma zumbi agora
  // e pelo menos uma assinatura já foi confirmada em uso alguma vez —
  // transforma a fricção do "ainda uso" numa pequena recompensa.
  const confirmedSubs = subItems.filter((s) => (s.confirmacoes || 0) > 0);
  const totalConfirmations = confirmedSubs.reduce((sum, s) => sum + (s.confirmacoes || 0), 0);
  const cleanStreak = {
    ready: zombieSubs.length === 0 && confirmedSubs.length > 0,
    confirmedCount: confirmedSubs.length,
    totalConfirmations,
  };

  const monthlyTotal = subs.reduce((sum, s) => {
    const v = toNumber(s.amount);
    return sum + (s.frequency === "anual" ? v / 12 : v);
  }, 0);

  async function addWarranty(form) {
    const expiryDate = addMonths(form.purchaseDate, Number(form.months));
    const item = await api.createWarranty({ ...form, expiryDate });
    setWarranties((prev) => [...prev, item]);
  }

  async function addSub(form) {
    const item = await api.createSubscription(form);
    setSubs((prev) => [...prev, item]);
  }

  async function addPrazo(form) {
    const item = await api.createPrazo(form);
    setPrazos((prev) => [...prev, item]);
  }

  async function updateItem(kind, id, form) {
    const patch = kind === "garantia" ? { ...form, expiryDate: addMonths(form.purchaseDate, Number(form.months)) } : form;
    const item = await api.updateItem(kind, id, patch);
    const set = kind === "garantia" ? setWarranties : kind === "assinatura" ? setSubs : setPrazos;
    set((prev) => prev.map((x) => (x.id === id ? item : x)));
  }

  async function removeItem(kind, id) {
    await api.deleteItem(kind, id);
    if (kind === "garantia") setWarranties((prev) => prev.filter((w) => w.id !== id));
    else if (kind === "assinatura") setSubs((prev) => prev.filter((s) => s.id !== id));
    else setPrazos((prev) => prev.filter((p) => p.id !== id));
  }

  async function ackCheckpoint(kind, id, key) {
    await api.ackCheckpoint(kind, id, key);
    const updater = (list) =>
      list.map((it) => (it.id === id ? { ...it, ack: { ...(it.ack || defaultAck()), [key]: true } } : it));
    if (kind === "garantia") setWarranties(updater);
    else if (kind === "assinatura") setSubs(updater);
    else setPrazos(updater);
  }

  async function resolveItem(kind, id) {
    if (kind === "garantia") {
      await api.resolveItem(kind, id);
      setWarranties((prev) => prev.filter((w) => w.id !== id));
    } else if (kind === "assinatura") {
      const advance = (s) => ({
        ...s,
        nextCharge: addMonths(s.nextCharge, s.frequency === "anual" ? 12 : 1),
        ack: defaultAck(),
      });
      await api.resolveItem(kind, id, advance);
      setSubs((prev) => prev.map((s) => (s.id === id ? advance(s) : s)));
    } else {
      const item = prazos.find((p) => p.id === id);
      if (item && item.recorrencia !== "nenhuma") {
        const advance = (p) => ({
          ...p,
          dataVencimento: addMonths(p.dataVencimento, p.recorrencia === "anual" ? 12 : 1),
          ack: defaultAck(),
        });
        await api.resolveItem(kind, id, advance);
        setPrazos((prev) => prev.map((p) => (p.id === id ? advance(p) : p)));
      } else {
        await api.resolveItem(kind, id);
        setPrazos((prev) => prev.filter((p) => p.id !== id));
      }
    }
  }

  async function touchLastUsed(id) {
    const updated = await api.touchLastUsed(id);
    setSubs((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, ultimoUso: new Date().toISOString().slice(0, 10), confirmacoes: updated?.confirmacoes ?? (s.confirmacoes || 0) + 1 }
          : s
      )
    );
  }

  return {
    loaded,
    error,
    warrantyItems,
    subItems,
    prazoItems,
    activeAlerts,
    zombieSubs,
    cleanStreak,
    monthlyTotal,
    addWarranty,
    addSub,
    addPrazo,
    removeItem,
    updateItem,
    ackCheckpoint,
    resolveItem,
    touchLastUsed,
  };
}
