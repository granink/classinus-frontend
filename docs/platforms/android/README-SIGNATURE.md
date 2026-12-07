# Android APK signing and release channels

> Status: no APK is distributed since 25 November 2026 (owner decision). The signing setup and the workflow described below are still in the repository and have not been removed.

[English version] · [Français](README-SIGNATURE.fr.md)

This document describes the Android signing configuration currently present in this repository. It replaces older instructions that referred to the previous `clovis-mobile` project and the old `com.clovis.app` application ID.

## Android variants and application IDs

The Gradle file `android/app/build.gradle` defines two product flavors:

| Flavor | Application ID | Native capabilities | Distribution described by the source |
|---|---|---|---|
| `play` | `com.classinus.app` | Base Android app; does not include the AccessibilityService | APK built by the workflow below; not distributed since 25 November 2026 (owner decision). The source comment dated 9 September 2026 says publication to Google Play was abandoned. |
| `externe` | `com.classinus.app.externe` | Includes the AccessibilityService and its separate update checker | Distributed outside Google Play. |

The flavor name `play` is historical. It does **not** mean the current APK is published on Google Play.

## How signing works

Both flavors use the Gradle signing configuration named `externe` when `android/keystore.properties` exists. They use the same manual keystore so releases of a given application ID retain the same signing certificate.

The GitHub Actions workflow `.github/workflows/publier-android.yml`:
1. Reads the signing material from GitHub Actions secrets.
2. Creates `android/keystore.properties` for the build.
3. Builds `assemblePlayRelease`.
4. Verifies that the APK is signed and contains the version from `android/version-app.properties`.
5. Compares the certificate fingerprint with the previous GitHub Release and rejects a different key.
6. Requires `versionCode` to increase, then publishes the APK to this repository's GitHub Releases.

This workflow uses the repository's manual signing key. It does **not** use Google Play App Signing.

The Android update-checker in `android/app/src/play/.../VerificateurMiseAJour.kt` checks GitHub Releases and opens the release page when a newer version is found. It does not silently install an update. The `/telecharger` page is separate: it offers browser-based PWA installation and does not provide the APK download.

## Local signing configuration

For a local release build that needs signing:

1. Copy `android/keystore.properties.example` to `android/keystore.properties`.
2. Set `storeFile`, `storePassword`, `keyAlias`, and `keyPassword` to the real signing-key values.
3. Keep `android/keystore.properties` and the `.jks` file out of Git. The properties file is ignored by `.gitignore`.

Do not generate a new key for an existing Classinus release channel. A different certificate prevents Android from installing an update over an existing installation with the same application ID. If the existing Classinus signing key is unavailable, stop and resolve access to the original key before publishing. Do not infer that a key from the older `clovis-mobile` project is correct merely because that project appears in old comments.

## Versioning

The single source of truth is `android/version-app.properties`:

- `versionName` is the human-readable version, and must match the release tag without the leading `v`.
- `versionCode` is an integer that must increase for every APK release.

The workflow checks both values before publishing.
