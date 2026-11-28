# What remains

**English version** · [Version française](RESTE_A_FAIRE.fr.md)

[Back to the workstream](README.md)

## 0. Bring the branch up to date with `main` (do this first)

At push time, `main` was 15 commits ahead of the branch starting point (`ce9d8c3`, `main` at `c79f2f8`): tool wheel, waiting message, chat docked to the right, model in the header, tables. Nothing was merged or rewritten.

A trial merge gives two conflicts, `components/AppSidebar.tsx` and `components/MenuGroupeRail.tsx`. `components/EspaceBibliotheque.tsx`, `components/chat/ChatIA.tsx` and both documentation indexes merge on their own and need a read through. Keep both pieces of work, then run the checks again and verify that the hidden menu still holds in the new sidebar.

## 1. English translations (mandatory)

Add to `lib/i18n/interface.ts` (exact French key), list taken on 28 November 2026, to be checked again:

* Éditeur
* Communauté
* Documents
* Skills
* Appli MCP
* Personnalisés
* Articles
* Produits
* Bientôt
* Cette section arrive bientôt
* Relie tes applications et tes serveurs MCP à Classinus
* Thème, relances proactives et démarrage avec Windows
* à tes applications MCP
* Écris et lance du code, avec tes fichiers sous la main
* Les articles de la communauté
* Les produits de la communauté
* Crée des procédures, règles, comportements et styles pour guider les réponses de Classinus. Chaque type a son propre format ; active les éléments utiles.
* La Configuration regroupe quatre types d'éléments [...] Tu peux créer ou modifier ces éléments et activer ceux dont tu as besoin. (full text in `lib/aideSections.tsx`)
* Crée et modifie tes consignes personnelles pour adapter les réponses de Classinus.
* Tes consignes perso pour Classinus. Tu peux en ajouter plusieurs, clique sur l'une d'elles pour l'ouvrir en grand et la modifier tranquillement.

Also check composed texts, which this list does not cover: "Connecte-toi ou crée un compte pour gérer tes applications MCP." and the command palette labels "Aller à ...".

## 2. Découvrir pages and SEO (not started)

Files: `app/decouvrir/**`, `components/*Decouvrir*.tsx`, `lib/sectionsDecouvrir.tsx`, `lib/questionsDecouvrir.ts`, `lib/usagesDecouvrir.ts`, `lib/usagesPlateformeDecouvrir.ts`, `lib/ctaDecouvrir.ts`, `app/llms.txt/route.ts`, `app/sitemap.ts`, `app/robots.ts`, `lib/i18n/positionnementDecouvrir.ts`, `lib/i18n/interface.ts`.

Claude's proposal (not approved by Bourama):

* Pages that only describe hidden parts (Bureau except the editor, the three Concentration pages, `/decouvrir/bibliotheque/telephone`) leave every list and redirect elsewhere with `redirect()` (as `app/mon-espace` does), conditional on `MASQUAGE`, with no deletion.
* The `/decouvrir/bureau/editeur` page stays, presented as the standalone editor (same address).
* Remove or condition every mention of hidden parts; apply the new names and paths; introduce Community.
* Sitemap: drop schools, replace `/bibliotheque` with `/bibliotheque/publique`.
* `robots.ts`: add `/communaute` to the private pages.
* `ctaDecouvrir`: check the "Open X in Y" labels with the new groups.

## 3. Server (nothing is disabled)

See the folder of the same name in `classinus-backend`. Until it is done, the AI can still schedule reminders and use codes and the hidden tools, and files received through a code still show in the dashboard's recent activity.

## 4. Verification

* Screenshots and trials on phone and desktop: overflow, clicks, back button, bottom bar, floating chat windows, drawer, old addresses, light and dark themes, English interface.
* Check the PC app and the mobile app (static export).
* Independent review.
* Update the general documentation (`docs/ARCHITECTURE`, `docs/CARTOGRAPHIE_TECHNIQUE`, README) in French and English.

## 5. To confirm with Bourama

* Sub tab names "Applications" and "Personnalisés".
* Update card visible only in the installed phone app.
* "I am a teacher" setting hidden.
* Configuration elements set to "recipients only": without codes they no longer apply to anyone and their owner can no longer change that choice. Count the cases in Supabase before deciding.
