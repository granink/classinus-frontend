# What remains

**English version** · [Version française](RESTE_A_FAIRE.fr.md)

[Back to the workstream](README.md)

The "catch up with `main`", "English translations" and "server" steps are done (29 November 2026). Run `git fetch` again and merge `main` if it has moved.

## 2. Discover pages and SEO (done on 04/12/2026, see docs/DECOUVRIR_GUIDES.md)

Files: `app/decouvrir/**`, `components/*Decouvrir*.tsx`, `lib/sectionsDecouvrir.tsx`, `lib/questionsDecouvrir.ts`, `lib/usagesDecouvrir.ts`, `lib/usagesPlateformeDecouvrir.ts`, `lib/ctaDecouvrir.ts`, `app/llms.txt/route.ts`, `app/sitemap.ts`, `app/robots.ts`, `lib/i18n/positionnementDecouvrir.ts`, `lib/i18n/interface.ts`.

Claude's proposal (not approved by Bourama):

* Pages that only describe hidden parts (Bureau except the editor, the three Concentration pages, `/decouvrir/bibliotheque/telephone`) leave every list and redirect elsewhere with `redirect()` (as `app/mon-espace` does), conditional on `MASQUAGE`, with no deletion.
* The editor has its own guide `/decouvrir/editeur` (the old `/decouvrir/bureau/editeur` address redirects).
* Remove or condition every mention of hidden parts; apply the new names and paths; introduce Community.
* Sitemap: schools and `/bibliotheque` already removed; `/communaute/bibliotheque` and `/communaute/skills` are listed (29 November).
* `robots.ts`: `/perso` added (29 November). `/communaute` stays allowed, its catalogue is public.
* Discover pages: decided on 04/12/2026, they follow the organization of the knowledge base (`/decouvrir/perso/...`, `/decouvrir/communaute/...`) and the old addresses redirect.
* `ctaDecouvrir`: check the "Open X in Y" labels with the new groups.

## 3. Knowledge base (at deployment)

See "To plan for deployment" in the folder of the same name in `classinus-backend`.

## 4. Verification

Done on 29 November 2026, after merging `main`:

* `npm run build` and type check pass. The 7 `tests/verifier-*.mjs` scripts already failing on `main` still fail.
* Trials with a fake account (simulated server answers), desktop and phone: new pages, old addresses, clicks, back, drawer, chat window, dark theme, English interface.
* Fixed: on phones, the open tab stays visible in the tab row; the accent of "Éditeur" is no longer clipped in the bottom bar.
* Sitemap: schools and `/bibliotheque` removed.

To do:

* Independent review (started twice, interrupted before any result).
* Trials with a real account and the real server.
* Check the PC app and the mobile app (static export).
* Update the general documentation (`docs/ARCHITECTURE`, `docs/CARTOGRAPHIE_TECHNIQUE`, README) in French and English.

Noticed during trials, not fixed: on phones, the "Télécharger l'appli" button covers the chat "+" button; in English, the chat field still shows "Pose ta question...". Check whether `main` does the same.

## 5. To confirm with Bourama

* Sub tab names "Applications" and "Personnalisés".
* Update card visible only in the installed phone app.
* "I am a teacher" setting hidden.
* Configuration elements set to "recipients only": without codes they no longer apply to anyone and their owner can no longer change that choice. Count the cases in Supabase before deciding.
