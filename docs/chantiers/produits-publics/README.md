# Public products (frontend)

[English version] · [Français](README.fr.md)

A section where signed-in people publish their product (website, app or platform). Each product has a public page that search engines index. Requested by Bourama on 28 November 2026. Server side: see `docs/chantiers/produits-publics/` in the classinus-backend repository.

## Pages

| Address | What it is | File |
| --- | --- | --- |
| `/produits` | Public list, first page rendered on the server, search and type filter in the browser | `app/(app)/produits/page.tsx`, `components/produits/ListeProduits.tsx` |
| `/produits/[id]` | Public product page, rendered on the server (name, text and images in the HTML), JSON-LD, canonical, Open Graph, real 404 if removed | `app/(app)/produits/[id]/page.tsx`, `components/produits/PageProduitPublique.tsx` |
| `/perso/produits` | The account's products and the publish/edit form. Never indexed | `app/(app)/perso/produits/page.tsx`, `components/produits/MesProduits.tsx`, `FormulaireProduit.tsx` |
| `/decouvrir/communaute/produits` and `/decouvrir/perso/produits` | Presentation guides with questions and answers for search engines and AIs (the old `/decouvrir/produits` address redirects) | `lib/guidesDecouvrir/communaute.ts`, `lib/guidesDecouvrir/perso.ts` |

Addresses live only in `lib/routesProduits.ts`. Menu entries are in `lib/sectionsCommunaute.tsx` and `lib/sectionsPersonnaliser.tsx`.

## Rules worth knowing

- A product page is read on every visit (`revalidate = 0` in `app/(app)/produits/[id]/page.tsx`), so an edit or a removal shows at once; the list is refreshed at most every minute (`revalidate = 60`). After saving or deleting in My products, `router.refresh()` clears Next.js's navigation cache. If the API server is down, the list is empty and a product page redirects to the list (never a blank page, never a false 404).
- The link to the product carries `rel="nofollow ugc noopener noreferrer"`, so it cannot be used for referencing spam.
- The creator name is shown on the page (all profiles are public since 29/11/2026).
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
## Community layer (29/11/2026)

People can react to products. Frontend done; the server side is still to do (see "Waiting for the backend").

- Star: one per person, toggle, shown as a bordered star icon with its count (no word). Theme colors only. `BoutonEtoileProduit.tsx`. Without an account, the "account required" popup opens.
- Comments: simple, no replies, newest first, pages of 20 loaded on scroll. Other people can like or dislike a comment (one reaction per person, changeable or removable). Authors can delete their own comment; others can report it. `SectionCommentairesProduit.tsx`, `LigneCommentaireProduit.tsx`.
- Share: native share sheet on phones, otherwise copies the link; counted per click. `BarreCommunauteProduit.tsx`.
- Visits: a visit is a click on the "Visit" button, counted by the click system of `ClicsProduit.tsx` (`visites_site`). The list counter and the "most visited" tab use `visites_site`.
- List: small counters (stars, comments, visits) on each row (`CompteursProduit.tsx`); tabs to sort: most recent (default), most liked, most visited, most commented (`OngletsTriProduits.tsx`, `tri` parameter of `listerProduitsPublics`).
- The creator may star, comment on and like on their own product.
- Reports now also cover comments (`SignalerProduitModal.tsx`, type `commentaire_produit`).
- All profiles are public, so the creator name is always shown. Open point: forcing existing profiles to public and removing the setting is not decided.
- Reuses the catalogue community routes with `type_element = "produit"` (`lib/api.ts`). Counters are normalised to 0 when the server does not send them, so the screens do not break before the backend ships.

### Waiting for the backend

- Counter columns on products (stars, comments, shares) kept up to date on write, never recounted at display (visits already exist as `visites_site`).
- `produit` accepted in the `type_element` constraints of the stars and comments tables.
- `tri` parameter (`recent`, `etoiles`, `visites` = by `visites_site`, `commentaires`) on `GET /api/produits-publics`.
- `POST /api/commentaires-catalogue-public/{id}/reaction` (`{valeur: -1|0|1}`, returns likes, dislikes, my reaction) and its table; `likes_count`, `dislikes_count`, `ma_reaction` on comments.
- Reports of type `commentaire_produit` with `commentaire_id`, and `mon_etoile` on `GET /api/produits-publics/{id}` for signed-in people.
- Skeletons kept in sync: `SkeletonProduits.tsx` (counters), `app/(app)/produits/[id]/loading.tsx` (star bar and comments).


## Description in markdown (30/11/2026)

The long description of a product is written in markdown and shown formatted on the public page. In the form, one editor with two tabs on the same text: **Visual** (opens first; buttons for bold, italic, link, heading, bulleted list, numbered list, quote, code and divider, for people who do not code) and **Markdown** (the raw text, to paste and edit; the same buttons insert the syntax around the selected text). Pasting markdown into the Visual tab formats it automatically. The text stays markdown in both tabs and in the database, so switching tabs loses nothing (tables have no button but are kept).

- Files: `components/produits/EditeurDescriptionProduit.tsx` (tabs, counter), `ChampVisuelDescription.tsx` (Tiptap + `tiptap-markdown`, loaded on demand), `ChampMarkdownDescription.tsx` (textarea), `BarreOutilsDescription.tsx` (buttons), `ChampLienDescription.tsx` (link address row), `lib/markdownProduit.ts` (pure helpers, tested by `npm run test:markdown-produit`).
- Public page: `components/produits/MarkdownProduit.tsx` (shown inside the "See more" fold of `DescriptionProduit.tsx`), a server component (`react-markdown`, `remark-gfm`, `rehype-sanitize`): raw HTML is never rendered, images are removed (the gallery handles images), dangerous addresses are removed, every outgoing link carries `rel="nofollow ugc noopener noreferrer"`, and headings in the text are rendered as h3 and h4 because the page already has its h1 and h2.
- The shared link text and the search engine description strip the markdown signs (`texteSimpleDepuisMarkdown`, `app/(app)/produits/[id]/page.tsx`).
- New packages: `tiptap-markdown` (0.8.x, for Tiptap 2), `@tiptap/extension-link` and the four `@tiptap/extension-table*` packages.
- Limit: 5000 characters of markdown, counter in the editor. Only the long description uses this editor.
- Known server limit: `_texte` in the backend (`core/produits_publics.py`) collapses runs of spaces into one, so the indentation of nested lists and of indented code is lost on save. To be fixed on the server side.

## Unpublished products and links (10/12/2026)

My products also lists unpublished products (status `brouillon`): every Classinus link, plus any address saved with "Garder sans publier". Classinus link names can be changed there. Pages under `/partage/` skip the opening animation (script in `app/layout.tsx`).
