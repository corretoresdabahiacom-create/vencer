# Do Vence web para App Store e Google Play (sem servidor)

Custos: Google Play US$ 25 (uma vez); Apple Developer US$ 99/ano. Para iOS é preciso um Mac com Xcode.

## 0. Já está pronto no repositório
- Pasta `android/` e `capacitor.config.json` (id `com.vence.app`: troque pelo seu em `capacitor.config.json` e `android/app/build.gradle` antes de publicar).
- Avisos com o app fechado: `src/native/notify.js` (agenda 24h, 8h e 17h, mais um lembrete 1h depois de cada, até "Ciente"/"Resolvido").
- APK de teste automático: GitHub > Actions > "APK Android" > Run workflow. Antes, em Settings > Secrets and variables > Actions > Variables, crie `API_BASE` com o endereço do site (ex.: https://vencer.SEU-SUBDOMINIO.workers.dev) para o ranking funcionar dentro do app.
- iPhone: precisa de um Mac com Xcode. `npm i`, `npm run build`, `npx cap add ios`, `npx cap sync ios`, abrir `ios/App/App.xcworkspace`, escolher seu time (Signing) e rodar no iPhone. Sem Mac, dá para usar um serviço de build na nuvem (ex.: Codemagic).

## 1. Empacotar com Capacitor (referência do que foi feito)
```
npm i @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init Vence com.suaempresa.vence --web-dir=dist
npm run build
npx cap add android
npx cap add ios
npx cap sync
```

## 2. Avisos com o app fechado (notificações locais)
```
npm i @capacitor/local-notifications
npx cap sync
```
1. No app, peça permissão: `LocalNotifications.requestPermissions()`.
2. Para cada item, agende os 3 horários (24h antes, 8h e 17h do dia) com `LocalNotifications.schedule({ notifications: [...] })`, usando um `id` numérico estável por item e horário.
3. Ao tocar "Ciente" ou "Resolvido", cancele com `LocalNotifications.cancel({ notifications: [{ id }] })`.
4. Android 12+: adicione a permissão de alarme exato (`SCHEDULE_EXACT_ALARM`) no AndroidManifest.

## 3. Cobrar assinatura pela loja (você não toca em cartão)
Opção simples: RevenueCat (grátis até US$ 2,5 mil/mês de receita).
1. Crie conta em revenuecat.com e um projeto.
2. App Store Connect: crie a assinatura (Subscriptions) e um grupo; Google Play Console: crie a assinatura em Monetizar > Assinaturas.
3. No RevenueCat, conecte as duas lojas e crie o "entitlement" `plus`.
4. `npm i @revenuecat/purchases-capacitor` e `npx cap sync`.
5. No app: `Purchases.configure({ apiKey })`, mostre o botão "Assinar" com `Purchases.getOfferings()` e libere os recursos se `customerInfo.entitlements.active.plus` existir.
6. Regra das lojas: cobrança digital dentro do app usa o sistema delas (Apple 15–30%, Google 15–30%).

## 4. Publicar
- Android: Android Studio > Build > Generate Signed Bundle (.aab) > Play Console > Produção.
- iOS: Xcode > Product > Archive > Distribute > App Store Connect > TestFlight > Revisão.
- Nas duas lojas é obrigatório: política de privacidade com link público, ícones e capturas de tela. Diga "dados armazenados apenas no aparelho".

## 5. Antes de publicar
- Preencha os campos entre colchetes nos Termos e peça revisão de um advogado.
- Teste em aparelho real (iOS e Android) e rode o Lighthouse na versão web.
