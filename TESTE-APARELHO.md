# Roteiro de teste em aparelho real (Android e iPhone)

Eu não tenho celular aqui, então estes testes são seus. Marque cada item.

## A. Instalar
- [ ] Android: Chrome > abrir o link do app > menu ⋮ > "Instalar app" (ou o banner do app).
- [ ] iPhone: Safari (precisa ser o Safari) > Compartilhar > "Adicionar à Tela de Início".
- [ ] APK (Android): GitHub > Actions > "APK Android" > Run workflow > baixar o artefato `vence-debug-apk` > abrir no celular (permitir "fontes desconhecidas").

## B. Dados e telas (web e APK)
- [ ] Aceitar os Termos; fechar e abrir o app: continua aceito.
- [ ] Cadastrar garantia com foto da nota (câmera abre?). Cadastrar assinatura e prazo.
- [ ] Editar cada um (lápis no cartão): nome, data, valor. Conferir que o cartão atualiza.
- [ ] Fechar o app totalmente e abrir de novo: os itens continuam lá.
- [ ] Modo noite e modo claro; trocar cores em Ajustes.
- [ ] Gira o celular (vertical/horizontal): nada corta.
- [ ] Letras e botões legíveis para uma pessoa idosa (peça a alguém para tentar).

## C. Avisos com o app fechado (SÓ no APK/app de loja; no site/PWA não funciona)
- [ ] Ao abrir o APK, aceitar a permissão de notificações.
- [ ] Android 12+: Ajustes do celular > Apps > Vence > "Alarmes e lembretes" ligado.
- [ ] Cadastrar um prazo para HOJE. Fechar o app. Aguardar 8h/17h (ou pedir a data de amanhã e conferir o aviso de 24h).
- [ ] Teste rápido: cadastrar um prazo para hoje, e conferir se o aviso "Ainda pendente" chega 1h depois do horário.
- [ ] Tocar "Ciente" no app: os avisos desse horário param.
- [ ] Reiniciar o celular: os avisos continuam agendados.
- [ ] Economia de bateria do fabricante (Xiaomi, Samsung, Motorola): se os avisos atrasarem, tirar o Vence da otimização de bateria.

## D. Ranking e convite
- [ ] Entrar no ranking com um apelido. Convidar um amigo (botão compartilha o código e o link).
- [ ] No outro celular: abrir o link do convite, entrar no ranking: os dois se veem.
- [ ] Revisar o dia: o XP sobe e aparece no ranking do amigo ao atualizar.
- [ ] "Sair e apagar meus dados do ranking": some do ranking do amigo.

## E. Agenda (.ics)
- [ ] Botão de calendário no cartão: o celular oferece abrir na Agenda e cria 3 eventos com alarme.
