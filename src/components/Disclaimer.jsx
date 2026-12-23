import { Info } from "lucide-react";

// Aviso fixo: o Vence é lembrete, não fonte oficial.
export default function Disclaimer({ className = "" }) {
  return (
    <p className={`flex items-start gap-2 text-xs text-muted leading-relaxed ${className}`}>
      <Info size={14} className="shrink-0 mt-0.5" />
      <span>O Vence só lembra o que você digitou. Confira sempre o documento oficial (nota fiscal, apólice, fatura, guia do órgão).</span>
    </p>
  );
}
