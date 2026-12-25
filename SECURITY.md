# Segurança e privacidade do Vence

Documento técnico-jurídico do projeto. Não promete segurança absoluta nem imunidade jurídica:
descreve as medidas adotadas, o que depende de configuração externa e o que ainda é risco residual.
Itens marcados **[você]** dependem de uma ação sua; **[advogado]** precisam de validação jurídica profissional.

## 1. Arquitetura (o que existe de fato)

- **Aplicativo:** React + Vite, PWA e app Android (Capacitor). Funciona offline.
- **Dados do usuário:** ficam no próprio aparelho (localStorage). As **fotos de notas nunca saem do aparelho**
  (`src/cloud/merge.js` → `strip()` remove o campo `photo` antes de qualquer envio).
- **Conta e cópia na nuvem (opcional):** Firebase Authentication (e-mail/senha) + Firestore.
  O Firebase guarda a senha com hash (scrypt) e nós nunca a vemos nem gravamos.
- **Servidor próprio:** um Cloudflare Worker + banco D1, só para três coisas opcionais:
  ranking entre amigos (apelido, XP, sequência), modo família e horários dos avisos.
- **E-mail dos avisos:** enviado pelo Brevo, a partir do servidor, sem o conteúdo do lembrete.
- **Não há:** anúncios, pixels de publicidade, analytics, cookies de rastreamento, venda de dados,
  pagamentos ou processadores de pagamento. Não usamos Supabase nem PostgreSQL/RLS.

## 2. Medidas de segurança implementadas

- **Autenticação:** delegada ao Firebase; senha nunca em texto puro nem em tabela própria.
  Senha fraca ou comum é barrada na criação (`src/utils/password.js`). Mensagem de erro genérica
  no login (não revela se o e-mail existe). Recuperação de senha com resposta genérica.
- **Autorização no servidor:** todo endpoint confere a identidade pelo token (Firebase ID token
  verificado com assinatura RS256, emissor, público e validade em `worker/token.js`; ou par id+token
  com hash). Nunca confia em IDs vindos do navegador.
- **Modo família:** permissões (ver tarefas, ver contas, editar, suspender, bloquear) conferidas
  no servidor a cada ação, a partir do uid do token. Convite de uso único e atômico.
- **Validação de entrada:** tipos, tamanhos e limites no servidor (apelido, valores, datas, tamanho
  do corpo). Consultas sempre parametrizadas (sem SQL injection).
- **SSRF:** o envio de push só aceita servidores oficiais (Apple, Google, Mozilla, Microsoft).
- **Limite de taxa:** por IP, nos endpoints de cadastro, convite e e-mail (Cloudflare Rate Limiting).
- **Cabeçalhos:** CSP, HSTS, X-Content-Type-Options, X-Frame-Options (anti-clickjacking),
  Referrer-Policy, Permissions-Policy (`public/_headers` e respostas da API).
- **CORS restritivo:** só o próprio site e o app instalado. Sem cookies de sessão → sem CSRF.
- **Isolamento na nuvem:** regras do Firestore (`firestore.rules`) deixam cada pessoa ler e gravar
  só o próprio documento, com lista de campos permitidos e limite de tamanho.
- **Segredos:** chave do Brevo e afins ficam como *Secret* no Cloudflare, nunca no repositório.
  A `apiKey` do Firebase é pública por natureza (vai no navegador).
- **PIN local (opcional):** hash PBKDF2 com sal; trava a tela e atrasa após 5 erros. Com o PIN ativo, os
  itens e os tokens do app são **cifrados no aparelho (AES-GCM)** sempre que o app sai da tela.
- **CI:** a cada envio, o GitHub roda os autotestes, o build e `npm audit` (`.github/workflows/ci.yml`);
  o Dependabot abre PRs de atualização semanalmente.

## 3. Testes de invasão executados (evidência)

Rodados contra uma cópia local do servidor (`scripts/check-*.mjs` e ataques diretos):

| Ataque | Resultado |
|---|---|
| Token forjado (alg=none, assinatura trocada, me passando por admin) | Recusado (401) |
| Roubar aparelho/conta de outro sem a chave | Recusado |
| SSRF (endereços falsos, `@evil`, IP interno, porta) | Recusado |
| SQL injection em apelido e código | Sem efeito; texto limpo; tabelas intactas |
| Corpo gigante / lista de horários com lixo | Barrado ou filtrado |
| Método errado (GET/PUT) e CORS de origem estranha | Recusado |
| **40 sincronizações simultâneas no mesmo aparelho** | 1 registro, sem duplicar, 0 erros 5xx |
| **50 cadastros simultâneos (flood)** | Limite de taxa barrou o excedente, sem 5xx |
| **30 ataques mistos simultâneos** | Todos 4xx, servidor íntegro, 0 erros 5xx |
| Varredura de segredos no histórico do Git | Limpo (só a apiKey pública do Firebase) |

## 4. Mapa de dados pessoais (LGPD)

| Dado | Finalidade | Base legal | Onde fica | Retenção | Exclusão |
|---|---|---|---|---|---|
| Itens (garantias, contas, tarefas, valores) | Lembrar vencimentos | Execução do serviço pedido pelo titular | Aparelho; cópia opcional no Firestore | Enquanto usar | "Apagar tudo"; excluir conta |
| Foto da nota | Guardar comprovante | Execução do serviço | **Só no aparelho** | Enquanto usar | Apagar o item |
| E-mail e senha (conta opcional) | Entrar e sincronizar | Execução do serviço | Firebase Auth | Até excluir a conta | "Excluir minha conta" |
| Apelido, XP, sequência (ranking opcional) | Ranking entre amigos | Consentimento | Cloudflare D1 | Até sair | "Sair do ranking" |
| Dados da família (opcional) | Dividir tarefas/contas | Consentimento | Cloudflare D1 | Até sair/excluir | "Sair"/"Excluir família" |
| Horário dos avisos + endereço de push | Avisar com o app fechado | Consentimento | Cloudflare D1 | 180 dias sem uso | Desligar avisos; "Apagar tudo" |
| E-mail (aviso por e-mail, opcional) | Enviar aviso | Consentimento | Cloudflare D1 + Brevo | Até desmarcar | Desmarcar a opção |
| Mês e ano de nascimento | Conferir maioridade (18+) | Obrigação legal (ECA Digital) | Não é salvo | Não é salvo | — |

Operadores (tratam dados a nosso pedido): Google Firebase, Cloudflare, Brevo. **[advogado]** avaliar
contratos de tratamento, papéis de controlador/operador e transferência internacional.

## 5. Plano de resposta a incidentes

1. **Detectar** (relato, alerta ou log anormal) e registrar data/hora.
2. **Conter:** revogar a chave do Brevo no painel e trocar o *Secret* no Cloudflare; se preciso,
   girar a configuração do Firebase e invalidar sessões.
3. **Investigar:** o que vazou, de quantos titulares, por qual caminho; preservar evidências (logs).
4. **Avaliar a comunicação à ANPD e aos titulares.** A Resolução CD/ANPD nº 15/2024 prevê prazo de
   **3 dias úteis** para incidentes que possam gerar risco ou dano relevante. Não esperar o fim da
   investigação se já houver elementos suficientes. **[advogado]** valida o envio.
5. **Recuperar** o serviço e **corrigir a causa raiz** (não só o sintoma).
6. **Registrar** o incidente e guardar por pelo menos 5 anos.

Contato para denúncia de falhas: `public/.well-known/security.txt` **[você]** preencher o e-mail.

## 6. Riscos residuais (aceitos, mas você precisa saber)

- **XP e sequência vêm do aparelho.** O servidor agora limita pela idade da conta (bloqueia valores
  impossíveis), mas não elimina a forja. Serve para competir entre amigos; **não dê prêmios** sem validar no servidor.
- **Idade é autodeclarada.** Não há conteúdo proibido a menores; mesmo assim, o app é 18+.
- **Com o PIN ativo, os dados e tokens ficam cifrados (AES-GCM) quando o app sai da tela.** Sem PIN,
  contam apenas com a cifra do próprio sistema operacional do celular.
- **Tokens no aparelho:** com o PIN, os tokens do app ficam cifrados em repouso. O token da conta
  (Firebase) fica no IndexedDB, gerido pelo SDK — inerente a PWAs.
- **Sem MFA e sem painel de administração** até aqui (não há área administrativa que trate dados de
  clientes). Se um dia existir, exigir MFA e registro de operações privilegiadas.

## 7. Pendências que dependem de você **[você]** / **[advogado]**

- Restringir a `apiKey` do Firebase a domínios seus (Google Cloud → Credenciais).
- Ativar no Firebase: proteção contra enumeração de e-mail e verificação de e-mail.
- Proteger o branch `main` no GitHub (exigir revisão/CI antes de mesclar) e deixar o repositório privado.
- Preencher dados do controlador nos Termos e no `security.txt`.
- **[advogado]** Política de Privacidade e revisão dos Termos; contratos com operadores; estrutura
  societária e de responsabilidade. Este documento não substitui parecer jurídico.
