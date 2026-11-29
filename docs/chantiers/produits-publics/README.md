# Public products (frontend)

[English version] · [Français](README.fr.md)

A section where signed-in people publish their product (website, app or platform). Each product has a public page that search engines index. Requested by Bourama on 28 November 2026. Server side: see `docs/chantiers/produits-publics/` in the classinus-backend repository.

## Pages

| Address | What it is | File |
| --- | --- | --- |
| `/produits` | Public list, first page rendered on the server, search and type filter in the browser | `app/(app)/produits/page.tsx`, `components/produits/ListeProduits.tsx` |
| `/produits/[id]` | Public product page, rendered on the server (name, text and images in the HTML), JSON-LD, canonical, Open Graph, real 404 if removed | `app/(app)/produits/[id]/page.tsx`, `components/produits/PageProduitPublique.tsx` |
| `/produits/mes-produits` | The account's products and the publish/edit form. Never indexed | `app/(app)/produits/mes-produits/page.tsx`, `components/produits/MesProduits.tsx`, `FormulaireProduit.tsx` |
| `/decouvrir/produits` | Presentation page with questions and answers for search engines and AIs | `app/decouvrir/produits/page.tsx` |

Addresses live only in `lib/routesProduits.ts`. Menu entries in `lib/sectionsProduits.tsx` (group "Products" of the rail, chat and mobile drawer).

## Rules worth knowing

- A product page is read on every visit (`revalidate = 0` in `app/(app)/produits/[id]/page.tsx`), so an edit or a removal shows at once; the list is refreshed at most every minute (`revalidate = 60`). After saving or deleting in My products, `router.refresh()` clears Next.js's navigation cache. If the API server is down, the list is empty and a product page redirects to the list (never a blank page, never a false 404).
- The link to the product carries `rel="nofollow ugc noopener noreferrer"`, so it cannot be used for referencing spam.
- The creator name is shown only when the creator has a public profile (decided by the server).
- Limits (server values, `core/config_produits_publics.py`): 20 products per account, 8 images per product, 8 MB per image, 5 tags.
- Images: uploaded by the creator and/or automatic capture of the site (one desktop image, one phone image). The first image is the one shown large first on the product page (the list no longer shows images).
- Report: every product page has a Report button (no account needed). Removal by an administrator goes through the existing reports queue (`/admin/signalements`).
- Sitemap: `/produits` and every product, refreshed hourly (`app/sitemap.ts`).
- Native app: `/produits/[id]` uses the same `placeholder` static parameter as `/bibliotheque/[id]` (static export).
- English: `lib/i18n/textesProduits.ts` for the screens; server pages write French only: the global translator (`components/InternationalisationGlobale.tsx`) shows English according to the language the person chose, like the rest of the app. Product types have one label (`lib/typesProduit.ts`) and their English is in `textesProduits.ts`.
- Skeletons to keep in sync: `SkeletonProduits.tsx` (list rows and "My products" rows), `app/(app)/produits/[id]/loading.tsx`.

## Tags, countries and filters (29/11/2026)

The tag field suggests the tags already used by other people and also accepts your own (Enter to save; on a phone, the OK key of the keyboard or the Add button). A product can also list up to 5 countries (optional, shared list with the public library). The list page has a "Filters" button with the tags and the countries in use: several tags narrow the list (all must match), several countries widen it (any of them). The lists update as people publish.

## Clicks (29/11/2026)

A product page shows everyone two totals: "Clics sur le produit" (page opens) and "Clics vers le site" (clicks on "Visit"). Counting starts from the browser (`components/produits/ClicsProduit.tsx`), so crawlers that read the page on the server are not counted. Every click counts, with no de-duplication per person. If counting fails, the visitor sees nothing. The totals read on the server arrive with the product (`ouvertures`, `visites_site`) and then update with the response of `POST /api/produits-publics/{id}/clic`.
