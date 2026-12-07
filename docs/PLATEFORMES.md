# Classinus platforms

[English version] · [Français](PLATEFORMES.fr.md)

## Web

The web frontend is a Next.js application. The standard build retains Next.js server behavior and is the web target of this repository.

Main configuration: `next.config.mjs`, `package.json`, and the variables listed in [.env.local.example](../.env.local.example).

## Android and iOS

The Android and iOS native projects are maintained in this repository and use Capacitor to reuse the web interface with platform-specific native capabilities.

The public `/telecharger` page currently documents browser-based PWA installation on Android and iPhone; it does not offer an APK. Since 25 November 2026 (owner decision) the APK is no longer distributed. The workflow `.github/workflows/publier-android.yml` (tag-triggered) and `android/app/src/play/.../VerificateurMiseAJour.kt` are still in the repository and have not been removed.

The repository also contains iOS native project files, but this source audit does not establish whether an iOS App Store build is currently published or available to users.

```bash
npm run build:capacitor
```

The script generates the static export in `out/` and then runs `npx cap sync`. The native projects are in `android/` and `ios/`.

Final compilation requires the platform tools: Android Studio for Android and Xcode on macOS for iOS.

The dedicated test build is `npm run build:capacitor:test`. It targets the test environment configured in `next.config.mjs` and must not be used for a production release.

## Windows

The Windows app is built with Electron. The project and its main process are in `electron/`; desktop-specific Capacitor extensions are in `packages/`.

The installer build and release process, updates, and phone relay are documented in [Windows app publishing and updates](appli-pc-mise-a-jour-et-publication.md).

## Mobile release

No Android APK is distributed since 25 November 2026 (owner decision); the tag-triggered workflow is kept in the repository but not used for a release. It was never a Google Play release. The current publication status of any iOS App Store build is not verified here.

Compliance, permissions, and release tasks are tracked in [Store submission tracking](soumission-stores.md). This is a dated historical checklist, not proof that a store has accepted or currently lists the app. Verify the live Google Play and App Store consoles before making a distribution claim or submitting a new build.
