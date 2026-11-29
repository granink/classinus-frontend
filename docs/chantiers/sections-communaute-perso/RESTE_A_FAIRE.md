# What remains

**English version** · [Version française](RESTE_A_FAIRE.fr.md)

[Back to the workstream](README.md)

The "catch up with `main`", "English translations" and "server" steps are done (29 November 2026). Run `git fetch` again and merge `main` if it has moved.

## 2. Découvrir pages and SEO (not started)

Files: `app/decouvrir/**`, `components/*Decouvrir*.tsx`, `lib/sectionsDecouvrir.tsx`, `lib/questionsDecouvrir.ts`, `lib/usagesDecouvrir.ts`, `lib/usagesPlateformeDecouvrir.ts`, `lib/ctaDecouvrir.ts`, `app/llms.txt/route.ts`, `app/sitemap.ts`, `app/robots.ts`, `lib/i18n/positionnementDecouvrir.ts`, `lib/i18n/interface.ts`.

Claude's proposal (not approved by Bourama):

* Pages that only describe hidden parts (Bureau except the editor, the three Concentration pages, `/decouvrir/bibliotheque/telephone`) leave every list and redirect elsewhere with `redirect()` (as `app/mon-espace` does), conditional on `MASQUAGE`, with no deletion.
* The `/decouvrir/bureau/editeur` page stays, presented as the standalone editor (same address).
* Remove or condition every mention of hidden parts; apply the new names and paths; introduce Community.
* Sitemap: drop schools, replace `/bibliotheque` with `/bibliotheque/publique`.
* `robots.ts`: add `/communaute` to the private pages.
* `ctaDecouvrir`: check the "Open X in Y" labels with the new groups.

## 3. Knowledge base (at deployment)

See "To plan for deployment" in the folder of the same name in `classinus-backend`.

## 4. Verification

* Run `npm run build` again.
* Screenshots and trials on phone and desktop: overflow, clicks, back button, bottom bar, floating chat windows, drawer, old addresses, light and dark themes, English interface.
* Check the PC app and the mobile app (static export).
* Independent review.
* Update the general documentation (`docs/ARCHITECTURE`, `docs/CARTOGRAPHIE_TECHNIQUE`, README) in French and English.

## 5. To confirm with Bourama

* Sub tab names "Applications" and "Personnalisés".
* Update card visible only in the installed phone app.
* "I am a teacher" setting hidden.
* Configuration elements set to "recipients only": without codes they no longer apply to anyone and their owner can no longer change that choice. Count the cases in Supabase before deciding.
