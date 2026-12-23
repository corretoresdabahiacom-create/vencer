# Do Vence web para App Store e Google Play (sem servidor)

Custos: Google Play US$ 25 (uma vez); Apple Developer US$ 99/ano. Para iOS é preciso um Mac com Xcode.

## 1. Empacotar com Capacitor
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
