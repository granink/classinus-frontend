# Discover pages (`/decouvrir`): how they are built

Since 04/12/2026 the public Discover pages follow the organization of the knowledge base (the `documents` table in Supabase, agent `clovis`), which is the source of truth for what the app does.

> **10/12/2026: these guides no longer have a `/decouvrir/...` page.** Their content (French and English) lives in Supabase, `articles_blog` table, `documentation` rubric (one chapter per top-level guide, one page per sub-guide); the old addresses redirect to `/documentation/...` (`next.config.mjs`). The `lib/guidesDecouvrir/` folder is now only used to look up the title and app section of an address; remove it once those last uses point to the Documentation. The `app/decouvrir/[...guide]` route and `PageGuideDecouvrir` were deleted.

## Structure

Classinus, Editor, Community, Higgsfield, Personal space, Dashboard, Settings, Plans, External connections (Connect Claude, Thonny). The usage pages (`/decouvrir/usages/...`) stay. Bureau, sharing codes, and conversation modes are hidden by default; Bureau, codes, and conversation modes can reappear for a person who enables the personal Pedagogical mode. Concentration stays hidden (`lib/sectionsMasquees.ts`).

## Where things live

* `lib/guidesDecouvrir/` : one file per family (`classinus`, `communaute`, `perso`, `parametres`, `autres`). Each guide has a title, a card summary, page title, description, introduction, sections, optional links and questions. `types.ts` describes the shape, `index.ts` assembles the guides and gives them an order and an icon.
* `app/decouvrir/[...guide]/page.tsx` : the single page that renders every guide (`components/PageGuideDecouvrir.tsx`). Static pages (`usages`, `thonny`, `bureau`, `concentration`) keep priority over it.
* `lib/routesDecouvrir.ts` : the only source of addresses.
* `lib/sectionsDecouvrir.tsx`, `lib/questionsDecouvrir.ts`, `lib/ctaDecouvrir.ts`, `lib/donneesPageDecouvrir.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts` read the guides: adding a guide updates the cards, the FAQ, the "Open X" button, the structured data, the sitemap and `/llms.txt` without copying text.
* English: `lib/i18n/textesGuidesDecouvrir.ts` maps each French text to its English version (merged in `lib/i18n/interface.ts`). Every new French text needs its English entry in the same change.
* Old addresses (`/decouvrir/bibliotheque/...`, `/decouvrir/personnaliser/...`, `/decouvrir/produits`, `/decouvrir/profil`, `/decouvrir/bureau/editeur`) redirect in `next.config.mjs`.

## Adding or changing a guide

1. Read the matching knowledge base article first: the guide must say what the article says.
2. Edit the guide in `lib/guidesDecouvrir/`, add or change its English entries, then run `node tests/verifier-i18n.mjs` and `node tests/auditer-i18n.mjs`.
