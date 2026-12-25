import { useState, useEffect } from "react";
import { Plus, Bell, BellOff } from "lucide-react";
import { useVenceData } from "./hooks/useVenceData.js";
import { useNotifications } from "./hooks/useNotifications.js";
import { useTheme } from "./theme/useTheme.js";
import { useCountUp } from "./hooks/useCountUp.js";
import { statusFor, toNumber } from "./utils/dates.js";
import { isNative, ensurePermission, syncNative } from "./native/notify.js";
import { useSocial } from "./social/useSocial.js";
import { useProgress } from "./gamification/useProgress.js";
import { levelOf, levelName } from "./gamification/progress.js";
import { Confetti, Toasts, burst } from "./components/Celebrate.jsx";
import { downloadIcs } from "./utils/ics.js";
import { shareCard } from "./utils/shareCard.js";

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
import QuickAdd from "./components/QuickAdd.jsx";
import { brl, typed, isHidden } from "./utils/brl.js";
import { EyeToggle, ThemeToggle, useHidden } from "./components/Toggles.jsx";
import Login from "./components/Login.jsx";
import Family from "./components/Family.jsx";
import { LockScreen } from "./components/Pin.jsx";
import { hasPin, removePin } from "./utils/pin.js";
import * as vault from "./utils/vault.js";
import { warrantyKit } from "./utils/warrantyKit.js";
import { captureInvite, dropInvite } from "./social/familyApi.js";
import { clearAll } from "./api/client.js";
import Tasks, { TaskForm, TaskRow } from "./components/Tasks.jsx";
import Money, { MoneyForm } from "./components/Money.jsx";
import { readEntries, saveEntry, removeEntry } from "./api/client.js";
import { todayIso } from "./utils/quick.js";
import { openBills, accountBalance, inMonth, totals } from "./utils/money.js";
import { reminders, dueTasks, taskStamp } from "./utils/reminders.js";
import { forgetPush } from "./native/pushApi.js";
import { HELP } from "./components/AlertSettings.jsx";
import AlertPopup from "./components/AlertPopup.jsx";
import { DayCard, Summary } from "./components/Today.jsx";
import { dailyFor } from "./daily.js";
import { useCloud } from "./cloud/useCloud.js";
import TermsGate, { TermsContent } from "./components/TermsGate.jsx";
import { TERMS_VERSION } from "./legal/terms.js";

const TITLES = { painel: "Hoje", dinheiro: "Seu dinheiro", tarefas: "Suas tarefas", garantias: "Suas garantias", assinaturas: "Suas assinaturas", prazos: "Seus prazos" };
const DUE_TABS = [["garantias", "Garantias"], ["assinaturas", "Assinaturas"], ["prazos", "Prazos"]];
const TERMS_KEY = "vence-terms-accepted";
const GUEST_KEY = "vence-guest"; // já passou pela tela de login

function MonthlyCard({ total }) {
  const [run, setRun] = useState(0);
  const v = useCountUp(total, run);
  return (
    <div onPointerDown={() => setRun((x) => x + 1)} className="glass rounded-3xl p-5 mb-4 flex items-center gap-4">
      <Icon3D kind="assinatura" size={52} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-muted">Gasto mensal estimado</p>
        <p className="text-3xl font-bold tabular-nums">{brl(v)}</p>
      </div>
      <EyeToggle />
    </div>
  );
}

export default function App() {
  const theme = useTheme();
  const [locked, setLocked] = useState(hasPin);
  // Volta a pedir o PIN se o app ficar mais de 1 minuto em segundo plano.
  useEffect(() => {
    let left = 0;
    const onVis = async () => {
      if (document.visibilityState === "hidden") { left = Date.now(); await vault.seal(); }
      else if (left && hasPin() && Date.now() - left > 60000) setLocked(true); // a tela de bloqueio decifra
      else if (left && await vault.unseal()) { dispatchEvent(new Event("vence-remote")); dispatchEvent(new Event("vence-local")); }
    };
    document.addEventListener("visibilitychange", onVis);
    addEventListener("pagehide", () => vault.seal());
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  const hidden = useHidden(); // redesenha a tela quando o olhinho muda
  const [entered, setEntered] = useState(() => !!localStorage.getItem(GUEST_KEY));
  const [tab, setTab] = useState("painel");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // { kind, item }
  const [modal, setModal] = useState(() => (captureInvite() ? "family" : null)); // "settings" | "terms" | "family" | null
  const [termsAccepted, setTermsAccepted] = useState(null);

  useEffect(() => {
    try {
      setTermsAccepted(JSON.parse(localStorage.getItem(TERMS_KEY))?.version === TERMS_VERSION);
    } catch { setTermsAccepted(false); }
  }, []);

  // Brilho do vidro acompanha o dedo/mouse
  useEffect(() => {
    const move = (e) => {
      const btn = e.type === "pointerdown" && e.target.closest?.("button, a, label.btn-ghost, [data-press]");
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
  const pr = useProgress();
  const social = useSocial(pr.state);
  const [extra, setExtra] = useState(readEntries);
  const save = (list, item) => setExtra((x) => ({ ...x, [list]: saveEntry(list, item) }));
  const drop = (list, id) => setExtra((x) => ({ ...x, [list]: removeEntry(list, id) }));
  const cloud = useCloud();
  useEffect(() => {
    const reload = () => setExtra(readEntries());
    addEventListener("vence-remote", reload);
    return () => removeEventListener("vence-remote", reload);
  }, []);
  const enter = () => { localStorage.setItem(GUEST_KEY, "1"); setEntered(true); };
  useEffect(() => { if (cloud.email) enter(); }, [cloud.email]);
  const leave = () => { localStorage.removeItem(GUEST_KEY); setModal(null); setEntered(false); };
  const month = todayIso().slice(0, 7);
  const nextMonth = (() => { const n = new Date(); n.setDate(1); n.setMonth(n.getMonth() + 1); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`; })();
  const bills = openBills(extra.money, month, nextMonth);
  const dated = [
    ...extra.tasks.filter((t) => !t.done && t.date).map((t) => ({ kind: "tarefa", id: t.id, name: t.title, dueDate: t.date, time: t.time, seen: t.seen })),
    ...bills.filter((b) => b.type === "saida").map((b) => ({ kind: "conta", id: b.id, name: b.title, dueDate: b.due })),
  ];
  const [opened, setOpened] = useState(0);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const vis = () => { if (document.visibilityState === "visible") { setOpened((x) => x + 1); setNow(Date.now()); } };
    const id = setInterval(() => setNow(Date.now()), 10000);
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", vis); };
  }, []);
  const nativeSig = JSON.stringify([...d.warrantyItems, ...d.subItems, ...d.prazoItems, ...dated].map((i) => [i.kind, i.id, i.name, i.dueDate, i.ack, i.time, i.seen]).concat(pr.state.calm, opened));
  useEffect(() => {
    if (!isNative || !d.loaded) return;
    ensurePermission().then((ok) => ok && syncNative([...d.warrantyItems, ...d.subItems, ...d.prazoItems, ...dated], pr.state.calm ? null : dailyFor)).catch(() => {});
  }, [nativeSig, d.loaded]);
  const [toasts, setToasts] = useState([]);
  const today = new Date().toISOString().slice(0, 10);
  const total = d.warrantyItems.length + d.subItems.length + d.prazoItems.length;

  const toast = (t) => {
    const id = Math.random();
    setToasts((x) => [...x.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 3200);
  };
  // Registra a ação no progresso e celebra (XP, nível, conquista). Em modo calmo não faz nada.
  const act = (type, ctx = {}) => {
    const r = pr.act(type, { items: total, ...ctx });
    r.toasts.filter((t) => !t.quiet).forEach(toast);
    if (r.burst) burst();
  };
  const ringing = dueTasks(extra.tasks, now);
  // Tarefa com horário fica aqui até ser confirmada; os outros avisos entram quando tocam com o app aberto.
  const [rang, setRang] = useState([]);
  const popup = [...ringing.map((t) => ({ id: `tarefa-${t.id}`, at: new Date(taskStamp(t)).getTime(), title: t.title, body: `${new Date(t.date + "T00:00:00").toLocaleDateString("pt-BR")} às ${t.time}`, task: t })), ...rang];
  const alerts = useNotifications(reminders([...d.warrantyItems, ...d.subItems, ...d.prazoItems, ...dated]), Math.max(d.activeAlerts.length + ringing.length, popup.length),
    (hit) => { setNow(Date.now()); setRang((x) => [...x, ...hit.filter((r) => !x.some((y) => y.id === r.id) && !dated.some((t) => t.time && r.id === `tarefa-${t.id}`))]); });
  const closePopup = () => { alerts.confirm(popup); ringing.forEach((t) => save("tasks", { ...t, seen: taskStamp(t) })); setRang([]); };
  const { permission } = alerts;
  const requestPermission = () => (HELP[permission] ? setModal("settings") : alerts.requestPermission());

  function acceptTerms() {
    localStorage.setItem(TERMS_KEY, JSON.stringify({ version: TERMS_VERSION, acceptedAt: new Date().toISOString() }));
    setTermsAccepted(true);
  }

  if (termsAccepted === null) return null;
  if (!termsAccepted) return <><Blobs /><TermsGate onAccept={acceptTerms} /></>;
  // Sem o PIN, a única saída é apagar tudo deste aparelho.
  async function forgotPin() {
    if (!confirm("Apagar TODOS os itens deste aparelho e o PIN? A cópia na nuvem, se houver, continua.")) return;
    try { if (localStorage.getItem("vence-cloud")) await cloud.logout(); } catch { return alert("Sem internet para sair da conta. Tente de novo."); }
    await forgetPush(); cloud.forget(); vault.wipe(); removePin(); clearAll(); dropInvite(); localStorage.removeItem(GUEST_KEY); location.reload();
  }
  if (locked) return <><Blobs /><LockScreen onOpen={() => { setLocked(false); dispatchEvent(new Event("vence-remote")); if (localStorage.getItem("vence-cloud")) cloud.load().catch(() => {}); }} onForgot={forgotPin} /></>;
  // Quem chega por convite cria a conta na própria tela da família.
  if (!entered && modal !== "family" && modal !== "terms") return (
    <>
      <Blobs />
      <Login cloud={cloud} theme={theme} onGuest={enter} onTerms={() => setModal("terms")} />
    </>
  );

  const canAdd = tab !== "painel";
  const isDue = DUE_TABS.some(([id]) => id === tab);
  const closeForm = () => { setShowForm(false); setEditing(null); };
  const submit = (fn) => async (form) => {
    try { await fn(form); act("add", { items: total + 1 }); closeForm(); }
    catch { toast({ icon: "alerta", text: "Sem espaço no aparelho. Tente sem a foto." }); }
  };
  const saveEdit = async (form) => {
    try { await d.updateItem(editing.kind, editing.item.id, form); closeForm(); toast({ icon: "selo", text: "Alterações salvas." }); }
    catch { toast({ icon: "alerta", text: "Não foi possível salvar. Tente sem a foto." }); }
  };
  const saveList = (list) => (item) => {
    try { save(list, item); if (!item.id) act("add"); closeForm(); }
    catch { toast({ icon: "alerta", text: "Sem espaço no aparelho." }); }
  };
  const toggleTask = (t) => { save("tasks", { ...t, done: !t.done }); if (!t.done) act("resolve"); };
  const quickSave = ({ type, title, amount, date, time }) => {
    saveList(type === "tarefa" ? "tasks" : "money")(type === "tarefa" ? { title, date, time, done: false } : { type, title, amount, date, category: "Outros", monthly: false });
    toast({ icon: "selo", text: type === "tarefa" ? "Salvo em Tarefas." : "Salvo em Dinheiro." });
  };
  const todo = extra.tasks.filter((t) => !t.done && (!t.date || t.date <= todayIso()));
  const mine = inMonth(extra.money, month);
  const due = bills.filter((b) => b.type === "saida" && b.month === month);
  const summary = [
    ...(extra.accounts.length ? [["Saldo nas contas", brl(extra.accounts.reduce((s, a) => s + accountBalance(a, extra.money, month), 0)), "dinheiro"]] : []),
    ["Sobra prevista no mês", brl(totals(mine, d.monthlyTotal).balance), "dinheiro"],
    ["Contas a pagar no mês", brl(due.reduce((s, b) => s + b.amount, 0)), "dinheiro"],
    ["Contas atrasadas", bills.filter((b) => b.type === "saida" && b.due < todayIso()).length, "dinheiro", bills.some((b) => b.type === "saida" && b.due < todayIso())],
    ["Compromissos de hoje", extra.tasks.filter((t) => !t.done && t.date === todayIso()).length, "tarefas"],
    ["Tarefas pendentes", extra.tasks.filter((t) => !t.done).length, "tarefas"],
  ];
  const ack = (kind, id, key) => { d.ackCheckpoint(kind, id, key); act("ack"); };
  const resolve = (kind, id) => { d.resolveItem(kind, id); act("resolve"); };
  const keep = (id) => { d.touchLastUsed(id); act("keep"); };
  const cancelSub = (id) => {
    const s = d.subItems.find((x) => x.id === id);
    d.removeItem("assinatura", id);
    act("cancel", { annual: s ? toNumber(s.amount) * (s.frequency === "anual" ? 1 : 12) : 0 });
  };
  const agenda = (item) => { if (!downloadIcs(item)) toast({ icon: "alerta", text: "Esses avisos já passaram." }); };
  const lvl = levelOf(pr.state.xp);
  const share = async () => {
    await shareCard({ streak: pr.state.streak, levelText: `Nível ${lvl} · ${levelName(lvl)}`, saved: isHidden() ? 0 : pr.state.saved, items: total });
    act("share");
  };
  const overdue = [...d.warrantyItems, ...d.subItems, ...d.prazoItems].filter((i) => i.daysLeft < 0).length;
  const score = Math.max(0, 100 - overdue * 25 - d.zombieSubs.length * 10 - d.activeAlerts.length * 10);

  return (
    <div className="min-h-screen md:pl-[16.5rem]">
      <Blobs />
      <main className="w-full max-w-md md:max-w-3xl mx-auto px-4 sm:px-5 md:px-8 pt-8 md:pt-9 md:!pb-16" style={{ paddingBottom: `calc(var(--nav-gap) + ${canAdd ? 10 : 6}rem)` }}>
        <header className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3 min-w-0">
            <span className="md:hidden"><Logo /></span>
            <div className="min-w-0">
              <h1 className="text-lg min-[360px]:text-xl md:text-3xl font-bold tracking-tight leading-tight" key={tab}><span className="rise inline-block">{TITLES[tab]}</span></h1>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle theme={theme} />
            <button onClick={requestPermission} className={`btn-ghost ${permission === "granted" ? "on" : ""}`} style={permission === "granted" ? { background: "rgb(var(--safe))" } : undefined}>
              {permission === "granted" ? <Bell size={16} /> : <BellOff size={16} />}
              <span className="hidden sm:inline">{permission === "granted" ? "Avisos ativos" : "Ativar avisos"}</span>
            </button>
            <button onClick={() => setModal("settings")} aria-label="Ajustes" className="md:hidden active:scale-90 transition"><Icon3D kind="config" size={38} /></button>
          </div>
        </header>

        {permission !== "granted" && (
          <p className="text-sm mb-4 text-muted">{HELP[permission] || "Toque no sino para receber avisos com o app fechado."}</p>
        )}

        <AlertBanner alerts={d.activeAlerts} onAck={ack} onResolve={resolve} />

        <div key={tab} className="fade">
          {tab === "painel" && (
            <>
              <p className="text-base mb-4"><b>O Vence lembra você antes de perder dinheiro ou prazo.</b> Anote contas, tarefas, assinaturas e garantias; ele mostra o que fazer hoje.</p>
              <QuickAdd onSave={quickSave} />
              <Summary onGo={setTab} rows={summary} />
              <button onClick={() => setModal("family")} className="glass rounded-3xl p-4 mb-4 w-full text-left"><b>Modo família</b><span className="block text-sm text-muted">Divida tarefas e contas com quem você convidar.</span></button>
              <DayCard calm={pr.state.calm} done={pr.state.daily.date === today && !!pr.state.daily.done.desafio} onDone={() => act("desafio")} />
              {todo.length > 0 && (
                <section className="glass rounded-3xl p-5 mb-4">
                  <h2 className="font-semibold mb-3">Para fazer hoje ({todo.length})</h2>
                  <div className="flex flex-col gap-3">{todo.map((t) => <TaskRow key={t.id} t={t} onToggle={toggleTask} />)}</div>
                </section>
              )}
            <Dashboard warrantyItems={d.warrantyItems} subItems={d.subItems} prazoItems={d.prazoItems}
              monthlyTotal={d.monthlyTotal} onGo={setTab}
              progress={pr.state} social={social} hero={{ score, canCheck: d.activeAlerts.length === 0, today, onCheck: () => act("check"), onShare: share }} />
            </>
          )}

          {isDue && (
            <div className="flex gap-2 mb-4" role="group" aria-label="Tipo de vencimento">
              {DUE_TABS.map(([id, label]) => <button key={id} onClick={() => setTab(id)} className={`btn-ghost flex-1 justify-center !px-2 ${tab === id ? "on" : ""}`}>{label}</button>)}
            </div>
          )}
          {tab === "tarefas" && <Tasks tasks={extra.tasks} onToggle={toggleTask} onDelete={(id) => drop("tasks", id)}
            onEdit={(item) => setEditing({ kind: "tarefa", item })} onCalendar={(t) => agenda({ kind: "tarefa", id: t.id, name: t.title, dueDate: t.date })} />}
          {tab === "dinheiro" && <Money entries={extra.money} accounts={extra.accounts} onPay={(e) => saveList("money")(e)}
            onAccount={saveList("accounts")} onDeleteAccount={(id) => drop("accounts", id)} subsMonthly={d.monthlyTotal}
            due={[...d.warrantyItems, ...d.prazoItems].map((i) => ({ key: `${i.kind}-${i.id}`, name: i.name, date: i.expiryDate || i.dataVencimento }))} onDelete={(id) => drop("money", id)} onEdit={(item) => setEditing({ kind: "lancamento", item })} />}

          {tab === "assinaturas" && d.subItems.length > 0 && <MonthlyCard total={d.monthlyTotal} />}
          {tab === "assinaturas" && (
            <>
              <ZombieBanner zombies={d.zombieSubs} onKeep={keep} onCancel={cancelSub} />
              <CleanStreakBanner cleanStreak={d.cleanStreak} />
            </>
          )}

          <div className="flex flex-col gap-3">
            {tab === "garantias" &&
              (d.warrantyItems.length === 0 ? (
                <EmptyState kind="garantia" text="Nenhuma garantia ainda. Toque em Adicionar para cadastrar o produto e a data da compra." />
              ) : d.warrantyItems.map((w, i) => (
                <Card key={w.id} index={i} item={{ ...w, status: statusFor(w.daysLeft) }}
                  subtitle={`Vence em ${new Date(w.expiryDate + "T00:00:00").toLocaleDateString("pt-BR")}${w.value ? ` · ${typed(w.value)}` : ""}`} money={!!w.value}
                  onKit={() => warrantyKit(w).catch(() => toast({ icon: "alerta", text: "Não consegui montar o kit." }))}
                  onEdit={() => setEditing({ kind: "garantia", item: w })} onCalendar={() => agenda(w)} onDelete={() => d.removeItem("garantia", w.id)} />
              )))}

            {tab === "assinaturas" &&
              (d.subItems.length === 0 ? (
                <EmptyState kind="assinatura" text="Nenhuma assinatura ainda. Toque em Adicionar para cadastrar uma cobrança recorrente." />
              ) : d.subItems.map((s, i) => (
                <Card key={s.id} index={i} item={{ ...s, status: statusFor(s.daysLeft) }}
                  tag={s.confirmacoes > 0 ? `confirmado ${s.confirmacoes}x` : null}
                  money subtitle={`${typed(s.amount)} · próxima cobrança ${new Date(s.nextCharge + "T00:00:00").toLocaleDateString("pt-BR")}`}
                  onEdit={() => setEditing({ kind: "assinatura", item: s })} onCalendar={() => agenda(s)} onDelete={() => d.removeItem("assinatura", s.id)} />
              )))}

            {tab === "prazos" &&
              (d.prazoItems.length === 0 ? (
                <EmptyState kind="prazo" text="Nenhum prazo ainda. Toque em Adicionar para cadastrar seguro, IPVA, vacina do pet, CNH e outros." />
              ) : d.prazoItems.map((p, i) => (
                <Card key={p.id} index={i} item={{ ...p, status: statusFor(p.daysLeft) }} tag={p.categoria}
                  subtitle={`Vence em ${new Date(p.dataVencimento + "T00:00:00").toLocaleDateString("pt-BR")}${p.notas ? ` · ${p.notas}` : ""}`}
                  onEdit={() => setEditing({ kind: "prazo", item: p })} onCalendar={() => agenda(p)} onDelete={() => d.removeItem("prazo", p.id)} />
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
          style={{ bottom: "calc(var(--nav-gap) + 5.75rem)" }}>
          <Plus size={22} /> Adicionar
        </button>
      )}

      <Confetti />
      <Toasts items={toasts} />
      <Tabs active={tab} onChange={setTab} onSettings={() => setModal("settings")} />

      {editing && (
        <Modal onClose={closeForm}>
          {editing.kind === "tarefa" && <TaskForm initial={editing.item} onSubmit={saveList("tasks")} />}
          {editing.kind === "lancamento" && <MoneyForm accounts={extra.accounts} initial={editing.item} onSubmit={saveList("money")} />}
          {editing.kind === "garantia" && <WarrantyForm initial={editing.item} onSubmit={saveEdit} onClose={closeForm} />}
          {editing.kind === "assinatura" && <SubForm initial={editing.item} onSubmit={saveEdit} onClose={closeForm} />}
          {editing.kind === "prazo" && <PrazoForm initial={editing.item} onSubmit={saveEdit} onClose={closeForm} />}
        </Modal>
      )}

      {showForm && (
        <Modal onClose={closeForm}>
          {tab === "tarefas" && <TaskForm onSubmit={saveList("tasks")} />}
          {tab === "dinheiro" && <MoneyForm accounts={extra.accounts} onSubmit={saveList("money")} />}
          {tab === "garantias" && <WarrantyForm onSubmit={submit(d.addWarranty)} onClose={closeForm} />}
          {tab === "assinaturas" && <SubForm onSubmit={submit(d.addSub)} onClose={closeForm} />}
          {tab === "prazos" && <PrazoForm onSubmit={submit(d.addPrazo)} onClose={closeForm} />}
        </Modal>
      )}

      {popup.length > 0 && <AlertPopup items={popup} onDone={toggleTask} onOk={closePopup} />}

      {modal === "settings" && (
        <Modal onClose={() => setModal(null)}>
          <SettingsModal alerts={alerts} onLogout={leave} cloud={cloud} theme={theme} progress={pr} onClose={() => setModal(null)} onTerms={() => setModal("terms")} />
        </Modal>
      )}

      {modal === "family" && (
        <Modal onClose={() => setModal(null)}>
          <Family cloud={cloud} onClose={() => setModal(null)} onTerms={() => setModal("terms")} />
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
      <div className="top-shade" />
      <div className="blob b1" /><div className="blob b2" /><div className="blob b3" />
    </div>
  );
}
