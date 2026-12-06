> [English version](./PLATEFORMES.md) · **Version française**

# Plateformes Classinus

## Web

Le frontend Web est une application Next.js. Le build standard conserve le fonctionnement serveur de Next.js et constitue la cible Web du dépôt.

Configuration principale : `next.config.mjs`, `package.json` et les variables décrites dans [.env.local.example](../.env.local.example).

## Android et iOS

Les projets natifs Android et iOS sont maintenus dans ce dépôt et utilisent Capacitor pour réutiliser l’interface Web avec les capacités natives propres à chaque système.

La page publique `/telecharger` décrit actuellement l'installation PWA depuis le navigateur sur Android et iPhone ; elle ne propose pas d'APK. Depuis le 25 novembre 2026 (décision du propriétaire), l'APK n'est plus distribué. Le workflow `.github/workflows/publier-android.yml` (déclenché par une étiquette) et `android/app/src/play/.../VerificateurMiseAJour.kt` sont encore dans le dépôt et n'ont pas été retirés.

Le dépôt contient aussi les fichiers du projet natif iOS, mais cet audit du code source ne permet pas d'établir si une version iOS est actuellement publiée ou disponible dans l'App Store.

```bash
npm run build:capacitor
```

Le script génère l’export statique dans `out/`, puis lance `npx cap sync`. Les projets natifs se trouvent dans `android/` et `ios/`.

La compilation finale nécessite les outils de la plateforme : Android Studio pour Android et Xcode sur macOS pour iOS.

Le build de test dédié est `npm run build:capacitor:test`. Il cible l’environnement de test configuré dans `next.config.mjs` et ne doit pas être utilisé pour une publication de production.

## Windows

L’application Windows repose sur Electron. Le projet et son processus principal se trouvent dans `electron/` ; les extensions Capacitor spécifiques au bureau sont dans `packages/`.

La construction et la publication de l’installeur, les mises à jour et le relais téléphone sont documentés dans [Publication et mise à jour de l’application PC](appli-pc-mise-a-jour-et-publication.md).

## Publication mobile

Aucun APK Android n'est distribué depuis le 25 novembre 2026 (décision du propriétaire) ; le workflow déclenché par étiquette reste dans le dépôt mais n'est pas utilisé pour une release. Ce n'a jamais été une publication Google Play. Le statut actuel d'une éventuelle version iOS publiée dans l'App Store n'est pas vérifié ici.

Le suivi de conformité, les permissions et les tâches de publication sont recensés dans [Suivi de soumission aux stores](soumission-stores.fr.md). Ce document est une checklist historique datée, pas une preuve d'acceptation ou de présence actuelle dans un store. Vérifier les consoles Google Play et App Store avant toute affirmation de distribution ou nouvelle soumission.
