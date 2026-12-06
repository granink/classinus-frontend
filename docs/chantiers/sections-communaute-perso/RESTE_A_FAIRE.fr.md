# Ce qui reste à faire

[English version](RESTE_A_FAIRE.md) · **Version française**

[Retour au chantier](README.fr.md)

Les étapes « rattraper `main` », « traductions anglaises » et « serveur » sont faites (29 novembre 2026). Refaire `git fetch` et fusionner `main` s'il a encore avancé.

## 2. Pages Découvrir et référencement (fait le 04/12/2026, voir docs/DECOUVRIR_GUIDES.fr.md)

Fichiers : `app/decouvrir/**`, `components/*Decouvrir*.tsx`, `lib/sectionsDecouvrir.tsx`, `lib/questionsDecouvrir.ts`, `lib/usagesDecouvrir.ts`, `lib/usagesPlateformeDecouvrir.ts`, `lib/ctaDecouvrir.ts`, `app/llms.txt/route.ts`, `app/sitemap.ts`, `app/robots.ts`, `lib/i18n/positionnementDecouvrir.ts`, `lib/i18n/interface.ts`.

Proposition de Claude (non validée par Bourama) :

* Les pages qui ne décrivent que des parties masquées (Bureau sauf l'éditeur, les trois pages Concentration, `/decouvrir/bibliotheque/telephone`) sortent de toutes les listes et renvoient ailleurs avec `redirect()` (comme `app/mon-espace`), sous condition de `MASQUAGE`, sans suppression.
* L'éditeur a son guide `/decouvrir/editeur` (l'ancienne adresse `/decouvrir/bureau/editeur` redirige).
* Retirer ou conditionner toute mention des parties masquées ; appliquer les nouveaux noms et chemins ; présenter Communauté.
* Plan du site : établissements et `/bibliotheque` déjà retirés ; `/communaute/bibliotheque` et `/communaute/skills` y figurent (29 novembre).
* `robots.ts` : `/perso` ajouté (29 novembre). `/communaute` reste autorisé, son catalogue est public.
* Pages Découvrir : décidé le 04/12/2026, elles suivent l'organisation de la base de connaissance (`/decouvrir/perso/...`, `/decouvrir/communaute/...`) et les anciennes adresses redirigent.
* `ctaDecouvrir` : vérifier les libellés « Ouvrir X dans Y » avec les nouveaux groupes.

## 3. Base de connaissances (à la mise en ligne)

Voir « À prévoir à la mise en ligne » dans le dossier du même nom de `classinus-backend`.

## 4. Vérifications

Fait le 29 novembre 2026, après fusion de `main` :

* `npm run build` et vérification des types réussis. Les 7 scripts `tests/verifier-*.mjs` déjà en échec sur `main` le restent.
* Essais avec un compte factice (réponses du serveur simulées), ordinateur et téléphone : nouvelles pages, anciennes adresses, clics, retour, tiroir, fenêtre du chat, thème sombre, interface en anglais.
* Corrigé : sur téléphone, l'onglet ouvert reste visible dans la rangée d'onglets ; l'accent d'« Éditeur » n'est plus rogné dans la barre du bas.
* Plan du site : les établissements et `/bibliotheque` en sont retirés.

À faire :

* Relecture indépendante (lancée deux fois, interrompue avant tout résultat).
* Essais avec un vrai compte et le vrai serveur.
* Vérifier l'application PC et l'application mobile (export statique).
* Mettre à jour la documentation générale (`docs/ARCHITECTURE`, `docs/CARTOGRAPHIE_TECHNIQUE`, README) en français et en anglais.

Remarqué pendant les essais, sans correction : sur téléphone, le bouton « Télécharger l'appli » recouvre le bouton « + » du chat ; en anglais, le champ du chat affiche encore « Pose ta question... ». Vérifier si `main` fait de même.

## 5. Points à confirmer avec Bourama

* Noms des sous onglets « Applications » et « Personnalisés ».
* Carte de mise à jour visible seulement dans l'application installée sur téléphone.
* Réglage « Je suis prof » masqué.
* Sort des éléments de Configuration réglés sur « destinataires seulement » : sans codes, ils ne s'appliquent plus à personne et leur propriétaire ne peut plus changer ce choix. Compter les cas dans Supabase avant de décider.
