import { useState, useEffect } from "react";
import { Plus, Bell, BellOff } from "lucide-react";
import { useVenceData } from "./hooks/useVenceData.js";
import { useNotifications } from "./hooks/useNotifications.js";
import { useTheme } from "./theme/useTheme.js";
import { useCountUp } from "./hooks/useCountUp.js";
import { statusFor } from "./utils/dates.js";

import Tabs, { TABS, Logo } from "./components/Tabs.jsx";
import Dashboard from "./components/Dashboard.jsx";
import AlertBanner from "./components/AlertBanner.jsx";
import ZombieBanner from "./components/ZombieBanner.jsx";
import CleanStreakBanner from "./components/CleanStreakBanner.jsx";
import Card from "./components/Card.jsx";
import EmptyState from "./components/EmptyState.jsx";
import Modal from "./components/Modal.jsx";
import Icon3D from "./components/Icon3D.jsx";
import Disclaimer from "./components/Disclaimer.jsx";
import SettingsModal from "./components/SettingsModal.jsx";
import WarrantyForm from "./components/WarrantyForm.jsx";
import SubForm from "./components/SubForm.jsx";
import PrazoForm from "./components/PrazoForm.jsx";
import TermsGate, { TermsContent } from "./components/TermsGate.jsx";
import { TERMS_VERSION } from "./legal/terms.js";

const TITLES = { painel: "Seu painel", garantias: "Suas garantias", assinaturas: "Suas assinaturas", prazos: "Seus prazos" };
const TERMS_KEY = "vence-terms-accepted";
const off = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);

function MonthlyCard({ total }) {
  const [run, setRun] = useState(0);
  const v = useCountUp(total, run);
  return (
    <div onPointerDown={() => setRun((x) => x + 1)} className="glass rounded-3xl p-5 mb-4 flex items-center gap-4">
      <Icon3D kind="assinatura" size={52} />
      <div>
        <p className="text-sm text-muted">Gasto mensal estimado</p>
        <p className="text-3xl font-bold tabular-nums">{v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>
      </div>
    </div>
  );
}

export default function App() {
  const theme = useTheme();
  const [tab, setTab] = useState("painel");
  const [showForm, setShowForm] = useState(false);
  const [modal, setModal] = useState(null); // "settings" | "terms" | null
  const [termsAccepted, setTermsAccepted] = useState(null);

  useEffect(() => {
    try {
      setTermsAccepted(JSON.parse(localStorage.getItem(TERMS_KEY))?.version === TERMS_VERSION);
    } catch { setTermsAccepted(false); }
  }, []);

  // Brilho do vidro acompanha o dedo/mouse
  useEffect(() => {
    const move = (e) => {
      const btn = e.type === "pointerdown" && e.target.closest?.("button, label.btn-ghost");
      if (btn) { btn.classList.remove("tap"); void btn.offsetWidth; btn.classList.add("tap"); }
      const g = e.target.closest?.(".glass");
      if (!g) return;
      const r = g.getBoundingClientRect();
      g.style.setProperty("--mx", `${e.clientX - r.left}px`);
      g.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", move, { passive: true });
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerdown", move); };
  }, []);

  const d = useVenceData();
  const { permission, requestPermission } = useNotifications(d.activeAlerts);

  function acceptTerms() {
    localStorage.setItem(TERMS_KEY, JSON.stringify({ version: TERMS_VERSION, acceptedAt: new Date().toISOString() }));
    setTermsAccepted(true);
  }

  async function loadDemo() {
    await d.addWarranty({ name: "Geladeira Brastemp", purchaseDate: off(-330), months: "12", value: "3200" });
    await d.addWarranty({ name: "Notebook Dell", purchaseDate: off(-60), months: "24", value: "4500" });
    await d.addSub({ name: "Netflix", amount: "44,90", nextCharge: off(5), frequency: "mensal" });
    await d.addSub({ name: "Spotify", amount: "21,90", nextCharge: off(12), frequency: "mensal" });
    await d.addSub({ name: "Academia", amount: "99,90", nextCharge: off(20), frequency: "mensal", ultimoUso: off(-75) });
    await d.addPrazo({ name: "IPVA do Onix", categoria: "IPVA", dataVencimento: off(2), recorrencia: "anual", notas: "" });
    await d.addPrazo({ name: "Vacina da Mel", categoria: "Vacina de pet", dataVencimento: off(34), recorrencia: "anual", notas: "" });
    await d.addPrazo({ name: "CNH", categoria: "CNH", dataVencimento: off(150), recorrencia: "nenhuma", notas: "" });
  }

  if (termsAccepted === null) return null;
  if (!termsAccepted) return <><Blobs /><TermsGate onAccept={acceptTerms} /></>;

  const canAdd = tab !== "painel";
  const closeForm = () => setShowForm(false);
  const submit = (fn) => (form) => { fn(form); closeForm(); };

  return (
    <div className="min-h-screen md:pl-[16.5rem]">
      <Blobs />
      <main className="w-full max-w-md md:max-w-3xl mx-auto px-4 sm:px-5 md:px-8 pt-6 md:pt-9 pb-40 md:pb-16">
        <header className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3 min-w-0">
            <span className="md:hidden"><Logo /></span>
            <div className="min-w-0">
              <h1 className="text-xl md:text-3xl font-bold tracking-tight truncate" key={tab}><span className="rise inline-block">{TITLES[tab]}</span></h1>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={requestPermission} className={`btn-ghost ${permission === "granted" ? "on" : ""}`} style={permission === "granted" ? { background: "rgb(var(--safe))" } : undefined}>
              {permission === "granted" ? <Bell size={16} /> : <BellOff size={16} />}
              <span className="hidden sm:inline">{permission === "granted" ? "Avisos ativos" : "Ativar avisos"}</span>
            </button>
            <button onClick={() => setModal("settings")} aria-label="Ajustes" className="md:hidden active:scale-90 transition"><Icon3D kind="config" size={38} /></button>
          </div>
        </header>

        {permission !== "granted" && (
          <p className="text-sm mb-4 text-muted">Sem notificações ativas, os avisos só aparecem com esta tela aberta.</p>
        )}

        <AlertBanner alerts={d.activeAlerts} onAck={d.ackCheckpoint} onResolve={d.resolveItem} />

        <div key={tab} className="fade">
          {tab === "painel" && (
            <Dashboard warrantyItems={d.warrantyItems} subItems={d.subItems} prazoItems={d.prazoItems}
              monthlyTotal={d.monthlyTotal} onGo={setTab} onDemo={loadDemo} />
          )}

          {tab === "assinaturas" && d.subItems.length > 0 && <MonthlyCard total={d.monthlyTotal} />}
          {tab === "assinaturas" && (
            <>
              <ZombieBanner zombies={d.zombieSubs} onKeep={d.touchLastUsed} onCancel={(id) => d.removeItem("assinatura", id)} />
              <CleanStreakBanner cleanStreak={d.cleanStreak} />
            </>
          )}

          <div className="flex flex-col gap-3">
            {tab === "garantias" &&
              (d.warrantyItems.length === 0 ? (
                <EmptyState kind="garantia" text="Nenhuma garantia ainda. Toque em Adicionar para cadastrar o produto e a data da compra." />
              ) : d.warrantyItems.map((w, i) => (
                <Card key={w.id} index={i} item={{ ...w, status: statusFor(w.daysLeft) }}
                  subtitle={`Vence em ${new Date(w.expiryDate + "T00:00:00").toLocaleDateString("pt-BR")}${w.value ? ` · R$ ${w.value}` : ""}`}
                  onDelete={() => d.removeItem("garantia", w.id)} />
              )))}

            {tab === "assinaturas" &&
              (d.subItems.length === 0 ? (
                <EmptyState kind="assinatura" text="Nenhuma assinatura ainda. Toque em Adicionar para cadastrar uma cobrança recorrente." />
              ) : d.subItems.map((s, i) => (
                <Card key={s.id} index={i} item={{ ...s, status: statusFor(s.daysLeft) }}
                  tag={s.confirmacoes > 0 ? `confirmado ${s.confirmacoes}x` : null}
                  subtitle={`R$ ${s.amount} · próxima cobrança ${new Date(s.nextCharge + "T00:00:00").toLocaleDateString("pt-BR")}`}
                  onDelete={() => d.removeItem("assinatura", s.id)} />
              )))}

            {tab === "prazos" &&
              (d.prazoItems.length === 0 ? (
                <EmptyState kind="prazo" text="Nenhum prazo ainda. Toque em Adicionar para cadastrar seguro, IPVA, vacina do pet, CNH e outros." />
              ) : d.prazoItems.map((p, i) => (
                <Card key={p.id} index={i} item={{ ...p, status: statusFor(p.daysLeft) }} tag={p.categoria}
                  subtitle={`Vence em ${new Date(p.dataVencimento + "T00:00:00").toLocaleDateString("pt-BR")}${p.notas ? ` · ${p.notas}` : ""}`}
                  onDelete={() => d.removeItem("prazo", p.id)} />
              )))}
          </div>
        </div>

        {d.error && <p className="text-sm mt-3 text-urgent">{d.error}</p>}
        {!d.loaded && <p className="text-sm mt-3 text-muted">Carregando...</p>}

        <Disclaimer className="mt-8" />
        <button onClick={() => setModal("terms")} className="text-sm text-muted underline mt-3 mb-2 block">Termos e Condições</button>
      </main>

      {canAdd && (
        <button onClick={() => setShowForm(true)} className="btn-primary fixed z-40 right-5 md:right-10 !rounded-full !pl-4 !pr-5"
          style={{ bottom: "calc(98px + env(safe-area-inset-bottom, 0px))" }}>
          <Plus size={22} /> Adicionar
        </button>
      )}

      <Tabs active={tab} onChange={setTab} onSettings={() => setModal("settings")} />

      {showForm && (
        <Modal onClose={closeForm}>
          {tab === "garantias" && <WarrantyForm onSubmit={submit(d.addWarranty)} onClose={closeForm} />}
          {tab === "assinaturas" && <SubForm onSubmit={submit(d.addSub)} onClose={closeForm} />}
          {tab === "prazos" && <PrazoForm onSubmit={submit(d.addPrazo)} onClose={closeForm} />}
        </Modal>
      )}

      {modal === "settings" && (
        <Modal onClose={() => setModal(null)}>
          <SettingsModal theme={theme} onClose={() => setModal(null)} onTerms={() => setModal("terms")} />
        </Modal>
      )}

      {modal === "terms" && (
        <Modal onClose={() => setModal(null)}>
          <h2 className="font-bold text-xl mb-4">Termos e Condições</h2>
          <TermsContent />
          <button onClick={() => setModal(null)} className="btn-primary w-full text-lg mt-5">Fechar</button>
        </Modal>
      )}
    </div>
  );
}

function Blobs() {
  return (
    <div aria-hidden="true">
      <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
    </div>
  );
}
