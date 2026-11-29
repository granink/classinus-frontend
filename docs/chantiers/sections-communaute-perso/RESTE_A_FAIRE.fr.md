# Ce qui reste à faire

[English version](RESTE_A_FAIRE.md) · **Version française**

[Retour au chantier](README.fr.md)

Les étapes « rattraper `main` », « traductions anglaises » et « serveur » sont faites (29 novembre 2026). Refaire `git fetch` et fusionner `main` s'il a encore avancé.

## 2. Pages Découvrir et référencement (rien n'est commencé)

Fichiers : `app/decouvrir/**`, `components/*Decouvrir*.tsx`, `lib/sectionsDecouvrir.tsx`, `lib/questionsDecouvrir.ts`, `lib/usagesDecouvrir.ts`, `lib/usagesPlateformeDecouvrir.ts`, `lib/ctaDecouvrir.ts`, `app/llms.txt/route.ts`, `app/sitemap.ts`, `app/robots.ts`, `lib/i18n/positionnementDecouvrir.ts`, `lib/i18n/interface.ts`.

Proposition de Claude (non validée par Bourama) :

* Les pages qui ne décrivent que des parties masquées (Bureau sauf l'éditeur, les trois pages Concentration, `/decouvrir/bibliotheque/telephone`) sortent de toutes les listes et renvoient ailleurs avec `redirect()` (comme `app/mon-espace`), sous condition de `MASQUAGE`, sans suppression.
* La page `/decouvrir/bureau/editeur` reste, présentée comme l'éditeur seul (adresse inchangée).
* Retirer ou conditionner toute mention des parties masquées ; appliquer les nouveaux noms et chemins ; présenter Communauté.
* Plan du site : retirer les établissements, remplacer `/bibliotheque` par `/bibliotheque/publique`.
* `robots.ts` : ajouter `/communaute` aux pages privées.
* `ctaDecouvrir` : vérifier les libellés « Ouvrir X dans Y » avec les nouveaux groupes.

## 3. Base de connaissances (à la mise en ligne)

Voir « À prévoir à la mise en ligne » dans le dossier du même nom de `classinus-backend`.

## 4. Vérifications

* Relancer `npm run build`.
* Captures et essais sur téléphone et ordinateur : débordements, clics, bouton retour, barre du bas, fenêtres flottantes du chat, tiroir, anciennes adresses, thèmes clair et sombre, interface en anglais.
* Vérifier l'application PC et l'application mobile (export statique).
* Relecture indépendante.
* Mettre à jour la documentation générale (`docs/ARCHITECTURE`, `docs/CARTOGRAPHIE_TECHNIQUE`, README) en français et en anglais.

## 5. Points à confirmer avec Bourama

* Noms des sous onglets « Applications » et « Personnalisés ».
* Carte de mise à jour visible seulement dans l'application installée sur téléphone.
* Réglage « Je suis prof » masqué.
* Sort des éléments de Configuration réglés sur « destinataires seulement » : sans codes, ils ne s'appliquent plus à personne et leur propriétaire ne peut plus changer ce choix. Compter les cas dans Supabase avant de décider.
