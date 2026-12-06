> [English version](./README-SIGNATURE.md) · **Version française**

# Signature des APK Android et canaux de publication

> Statut : aucun APK n'est distribué depuis le 25 novembre 2026 (décision du propriétaire). La signature et le workflow décrits ci-dessous sont encore dans le dépôt et n'ont pas été retirés.

Ce document décrit la configuration de signature Android présente actuellement dans ce dépôt. Il remplace les anciennes instructions qui renvoyaient au projet précédent `clovis-mobile` et à l'ancien identifiant d'application `com.clovis.app`.

## Variantes Android et identifiants d'application

Le fichier Gradle `android/app/build.gradle` définit deux flavors :

| Flavor | Identifiant d'application | Capacités natives | Distribution décrite par le code |
|---|---|---|---|
| `play` | `com.classinus.app` | Application Android de base ; n'intègre pas le service Accessibilité | APK construit par le workflow ci-dessous ; non distribué depuis le 25 novembre 2026 (décision du propriétaire). Le commentaire source du 9 septembre 2026 indique que la publication Google Play a été abandonnée. |
| `externe` | `com.classinus.app.externe` | Intègre le service Accessibilité et son vérificateur de mises à jour distinct | Distribution hors Google Play. |

Le nom du flavor `play` est historique. Il ne signifie **pas** que l'APK actuel est publié sur Google Play.

## Fonctionnement de la signature

Les deux flavors utilisent la configuration de signature Gradle nommée `externe` lorsque `android/keystore.properties` existe. Ils utilisent le même keystore manuel afin que les releases d'un même identifiant d'application conservent le même certificat de signature.

Le workflow GitHub Actions `.github/workflows/publier-android.yml` :
1. Lit le matériel de signature dans les secrets GitHub Actions.
2. Crée `android/keystore.properties` pour le build.
3. Construit `assemblePlayRelease`.
4. Vérifie que l'APK est signé et contient la version de `android/version-app.properties`.
5. Compare l'empreinte du certificat avec celle de la GitHub Release précédente et refuse une clé différente.
6. Exige que `versionCode` augmente, puis publie l'APK dans les GitHub Releases de ce dépôt.

Ce workflow utilise la clé de signature manuelle du dépôt. Il n'utilise **pas** Google Play App Signing.

Le vérificateur de mises à jour Android dans `android/app/src/play/.../VerificateurMiseAJour.kt` consulte les GitHub Releases et ouvre la page de la release lorsqu'une version plus récente existe. Il n'installe pas silencieusement une mise à jour. La page `/telecharger` est distincte : elle propose l'installation PWA depuis le navigateur et ne fournit pas le téléchargement de l'APK.

## Configuration de signature locale

Pour un build local de release qui doit être signé :

1. Copier `android/keystore.properties.example` vers `android/keystore.properties`.
2. Renseigner `storeFile`, `storePassword`, `keyAlias` et `keyPassword` avec les vraies valeurs de la clé de signature.
3. Ne jamais ajouter `android/keystore.properties` ni le fichier `.jks` à Git. Le fichier de propriétés est ignoré par `.gitignore`.

Ne pas générer une nouvelle clé pour un canal de publication Classinus existant. Un certificat différent empêche Android d'installer une mise à jour par-dessus une installation existante ayant le même identifiant d'application. Si la clé de signature Classinus existante est introuvable, interrompre la publication et récupérer l'accès à la clé d'origine avant de continuer. Ne pas supposer qu'une clé de l'ancien projet `clovis-mobile` est la bonne simplement parce que son nom apparaît dans d'anciens commentaires.

## Numérotation des versions

La source unique est `android/version-app.properties` :

- `versionName` est la version lisible et doit correspondre au tag de release sans le `v` initial.
- `versionCode` est un entier qui doit augmenter à chaque publication d'APK.

Le workflow vérifie les deux valeurs avant la publication.
