# Discover and Documentation: who does what

Since 10/12/2026, the two spaces are separate.

* **Discover (`/decouvrir`)**: the showcase. It says what Classinus is and what you can do with it (the use-case pages `/decouvrir/usages/...`), with a general FAQ. It does not explain feature details. The optional tools (Thonny) and, when visible, Bureau and Concentration still have their `/decouvrir/...` pages.
* **Documentation (`/documentation`)**: the user manual, feature by feature. One chapter per part of the app (Using Classinus, Editor, Community, Higgsfield, Personal space, Dashboard, Settings, Plans, Connect Claude) and one page per sub-part. Each page starts with "This page explains how to..." then details the steps, useful links, and frequently asked questions.

## Where things live

* The Documentation content (French and English) is in Supabase, `articles_blog` table, `documentation` rubric: one chapter per top-level article, one page per sub-article (`parent_id`, a single level). A text is changed there, without touching the code.
* `lib/routesDocumentation.ts`: the only source of documentation addresses in the code ("Learn more" links in info bubbles, buttons on use-case pages).
* `lib/routesDecouvrir.ts`: the Discover addresses (use cases, Thonny, Bureau, Concentration).
* `lib/sectionsDecouvrir.tsx`, `lib/usagesDecouvrir.ts`, `lib/usagesPlateformeDecouvrir.ts`, `lib/questionsDecouvrir.ts`: the cards, use-case pages, and FAQ of Discover.
* `app/sitemap.ts` and `app/llms.txt/route.ts` list Discover and the Documentation (documentation pages are read from Supabase).
* Old `/decouvrir/<section>` addresses (classinus, editeur, communaute, higgsfield, perso, tableau-de-bord, parametres, abonnements, connecter-claude and their sub-pages): permanent redirects to `/documentation/...` in `next.config.mjs`.
* English for the texts that stay in Discover: `lib/i18n/textesDecouvrirUsages.ts` and `lib/i18n/positionnementDecouvrir.ts`, merged into `lib/i18n/interface.ts`.

## Add or change a documentation page

1. First read the matching article of the knowledge base: the page must say what the article says.
2. Write or change the article in Supabase, in French and English, in the `documentation` rubric.
3. For a new feature, also add its address to `lib/routesDocumentation.ts` if a button or info bubble leads there.
