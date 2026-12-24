import Modal from "./Modal.jsx";
import Icon3D from "./Icon3D.jsx";

// Aviso que ocupa a tela em qualquer aba. Só fecha pelo botão, para não sumir com um toque sem querer.
export default function AlertPopup({ items, onDone, onOk }) {
  return (
    <Modal onClose={() => {}}>
      <div role="alert" className="flex flex-col items-center text-center mb-4">
        <span className="shake"><Icon3D kind="alerta" size={72} /></span>
        <h2 className="text-2xl font-bold mt-3">{items.length > 1 ? `${items.length} lembretes` : "Lembrete"}</h2>
      </div>
      {items.map((r) => (
        <div key={r.id} className="rounded-2xl p-4 mb-3 bg-[var(--field)] border border-[var(--glass-border)]">
          <p className="font-semibold text-lg break-words">{r.title}</p>
          <p className="text-sm text-muted">{r.body}</p>
          {r.task && <button className="btn-ghost on mt-3" style={{ background: "rgb(var(--safe))" }} onClick={() => onDone(r.task)}>Já fiz</button>}
        </div>
      ))}
      <button className="btn-primary w-full text-lg" onClick={onOk}>Entendi</button>
    </Modal>
  );
}
