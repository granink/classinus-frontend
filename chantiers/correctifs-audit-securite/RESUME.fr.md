# Correctifs de l'audit de sécurité du 7 décembre 2026

[English version](RESUME.md) · Français

- **Statut** : en cours. Le code est écrit sur la branche. Reste : vérifier le build, validation de Bourama, fusion dans `main`.
- **Dernière mise à jour** : 2026-12-07
- **Dépôts concernés** : classinus-frontend (ce dépôt), classinus-backend (mêmes correctifs, voir son dossier `chantiers/correctifs-audit-securite`), Supabase
- **Branche(s)** : `chantier/correctifs-audit-securite` dans classinus-frontend et classinus-backend

## Le but, en langage clair
Corriger les six premiers risques relevés par l'audit du dépôt. Côté frontend : les en-têtes de sécurité du site (point 5) et la signature des mises à jour de l'appli téléphone (point 6).

## Ce qui est déjà fait
Vérifié dans le code :
- `vercel.json` : en-têtes `Content-Security-Policy` (frame-ancestors, base-uri, object-src), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Mises à jour OTA signées : `lib/signatureOta.mjs`, `scripts/generer-latest-ota.mjs`, `lib/miseAJourOta.ts`, `.github/workflows/ota.yml`. `npm run test:signature-ota` passe.
- Une paire de clés de signature a été générée ; la clé publique est dans `lib/miseAJourOta.ts`. Le secret `OTA_CLE_PRIVEE` n'est PAS encore défini sur GitHub.

## Ce qui reste à faire
0. Définir le secret `OTA_CLE_PRIVEE` du dépôt GitHub avec la clé privée qui correspond à la clé publique embarquée. La clé privée n'est écrite nulle part dans le dépôt ; elle n'existe que dans la session qui a préparé la branche, donc il faudra en générer une nouvelle paire et remplacer `CLE_PUBLIQUE_OTA`. Sans cela, ne PAS fusionner dans `main` : le workflow OTA s'arrêterait et les applis ne recevraient plus de mise à jour.
1. Lancer un vrai build (`npm ci` puis `npx next build` et `npm run build:capacitor`) : non fait ici, les dépendances n'étaient pas installées. Le typage de l'import de `lib/signatureOta.mjs` dans `lib/miseAJourOta.ts` n'a pas été vérifié par le compilateur.
2. Après la fusion dans `main` : vérifier que le workflow OTA publie un `latest.json` avec un champ `signature`, et que l'appli téléphone installe bien la mise à jour (essayer sur un appareil).
3. Vérifier en navigation réelle que les en-têtes ne cassent rien (voix, partage d'écran, aperçus intégrés).
4. Chantier à part : politique `script-src` et `connect-src` complète, en commençant par `Content-Security-Policy-Report-Only`.
5. Valider avec Bourama, fusionner, supprimer les branches et ce dossier.

## Décisions prises par le propriétaire
- 7 décembre : corriger les six premiers points de l'audit, dans une nouvelle branche, sauf justification trouvée dans le dépôt.

## Questions ouvertes et incertitudes
- L'adresse par défaut de `latest.json` pointe vers le compte GitHub `petitboura`, alors que les dépôts publics actuels sont sous `granink` : vérifier à quel compte appartient réellement le dépôt de mises à jour (la variable `OTA_DEPOT` du workflow fait foi pour la publication).
- Le canal de mise à jour de l'appli PC n'a pas été audité ni modifié.

## Instructions pour le prochain relecteur ou la prochaine IA
Vérifier d'abord dans le dépôt réel et sur GitHub l'état de chaque point. Ne jamais écrire la clé privée de signature dans le dépôt ni dans la documentation.
