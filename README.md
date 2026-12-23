# Vence

Lembretes de garantias, assinaturas e prazos. **Local-first**: não há conta, login nem servidor.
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
