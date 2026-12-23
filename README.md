# Vence

Lembretes de garantias, assinaturas e prazos. **Local-first**: a conta é opcional (Firebase, veja abaixo).
Tudo que o usuário digita fica no aparelho (localStorage). Você não armazena dado de ninguém.

## Rodar

```
npm install
npm run dev        # http://localhost:5173
npm run build      # gera dist/ (publicar em qualquer hospedagem estática)
```

## O que tem

- Painel interativo (donut, barras por mês, custo por assinatura, filtros que se cruzam)
- Garantias, Assinaturas (detector de "esquecida" + selo "Assinatura enxuta") e Prazos
- Alertas 24h antes, 8h e 17h do dia, até tocar em "Ciente" ou "Resolvido"
- Visual liquid glass, modo Claro/Noite/Auto, cores editáveis (Ajustes)
- Backup (exportar/importar) e "Apagar tudo" em Ajustes
- Aviso fixo "confira sempre o documento oficial" e Termos v2.0 (sem IA, sem servidor)

## Engajamento saudável

- Revisão do dia, sequência com proteções (nunca zera por um dia perdido), XP, níveis, missões e 10 conquistas
- Economia real: ao cancelar uma assinatura esquecida, o app soma quanto você poupa por ano
- Cartão de progresso para compartilhar (imagem)
- "Adicionar à agenda": gera .ics com os avisos de 24h, 8h e 17h; a agenda do celular avisa com o app fechado
- Foto da nota fiscal, atalhos de serviços e convite para instalar o app
- **Modo calmo** (Ajustes) desliga toda a gamificação. Mantido de propósito: a proposta europeia de Digital Fairness Act mira streaks e design viciante
- Autoteste da lógica: `node scripts/check-progress.mjs`

## Servidor (só o ranking, opcional)

- `worker/index.js`: Cloudflare Worker com banco D1 `vencer-social`. Recebe só apelido, XP e sequência. Rotas: `/api/join`, `/api/add`, `/api/sync`, `/api/leave`.
- O resto do app continua 100% no aparelho. Esquema do banco em `worker/schema.sql`.
- Teste local: `npx wrangler d1 execute vencer-social --local --file worker/schema.sql` e `npx wrangler dev --local`.
- Teste em aparelho real: ver `TESTE-APARELHO.md`.

## Funções

- **Início:** o que fazer hoje e "Anotar rápido" (ex.: `luz 120 dia 10`), sem IA e sem servidor.
- **Dinheiro:** ganhos, gastos, repetição mensal, resumo por mês e categoria, CSV (planejado no LifeFlow).
- **Tarefas:** com data, agenda .ics e aviso no app Android (planejado no LifeFlow).
- **Vencimentos:** garantias, assinaturas e prazos.

Ficou de fora de propósito: a escuta/análise emocional e demais funções de IA da ANA (dado sensível pela LGPD e exige servidor e chave paga).

Autotestes: `node scripts/check-quick.mjs`, `check-money.mjs`, `check-progress.mjs`.

## Estrutura

```
src/api/client.js        dados locais + backup
src/theme/useTheme.js    modo e cores (variáveis CSS)
src/hooks/               dados, notificações, count-up
src/components/          Dashboard, Icon3D, Card, Tabs, Ajustes...
src/legal/terms.js       Termos (preencher [NOME DA EMPRESA], [CNPJ], [CIDADE/UF], [E-MAIL])
```

## Limite importante

Na web/PWA os avisos só disparam com o app aberto (o navegador não agenda notificação local).
Para avisar com o app fechado, sem servidor, empacote com Capacitor e use notificações locais.
Passo a passo em `GUIA-LOJA.md`.

## Conta opcional (Firebase)

Projeto `vence-73b74`: login por e-mail e senha, um documento por pessoa em `users/{uid}` (sem as fotos).
No console: ativar Authentication > E-mail/senha, criar o Firestore e publicar `firestore.rules`.
Testes: `node scripts/check-money.mjs` (contas e sincronização).
