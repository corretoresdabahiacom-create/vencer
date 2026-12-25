// Barra senhas fracas na criação de conta (o Firebase grátis não checa senha vazada).
// shortcut: lista curta das mais comuns; para checagem contra bases de vazamento, usar k-anonymity do HaveIBeenPwned.
const COMMON = new Set(["12345678", "123456789", "1234567890", "senha123", "password", "qwertyui", "11111111", "00000000", "abc12345", "iloveyou", "princesa", "brasil123", "123123123"]);

export function weakPassword(pass, email = "") {
  const p = String(pass);
  if (p.length < 8) return "Use uma senha com 8 ou mais caracteres.";
  if (COMMON.has(p.toLowerCase())) return "Essa senha é muito comum. Escolha outra.";
  if (/^(.)\1+$/.test(p)) return "Não repita o mesmo caractere. Escolha outra.";
  if (/^(0123456789|1234567890|abcdefgh)/.test(p.toLowerCase())) return "Sequência fácil de adivinhar. Escolha outra.";
  const user = String(email).split("@")[0].toLowerCase();
  if (user.length >= 3 && p.toLowerCase().includes(user)) return "A senha não pode conter seu e-mail.";
  return "";
}
