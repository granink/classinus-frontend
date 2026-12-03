# Public blog (classinus.com/blog)

[English version] · [Français](BLOG.fr.md)

The public blog of Classinus. Articles are written in Supabase for now (no writing interface yet), and the website only displays them. Everything is rendered by the server so Google and AI crawlers read each article without running any JavaScript.

## Addresses

- `/blog`: list of published pillars and standalone articles, most recent first (the first one is shown larger). Sub-articles are not listed here: each one lives in its pillar (see "Pillars and sub-articles").
- `/blog/<slug>`: one article, for example `/blog/my-first-article`. A sub-article has the same flat address, never `/blog/<pillar>/<slug>`, so moving it to another pillar never breaks its link.
- The address uses the article name (slug), never numbers. The slug is fixed when the row is created; changing it later breaks links already shared and the address known by Google.
- The address `blog` is reserved in the backend (`SLUGS_RESERVES` in `core/config_profils_publics.py`), so no profile page can ever take `classinus.com/blog`.

## Where the articles live

Supabase table `public.articles_blog` (production and staging projects). One article = one row, with French and English side by side.

| Column | Meaning |
| --- | --- |
| `slug` | Address of the article. Lowercase letters, digits and hyphens only, 80 characters at most, unique. |
| `statut` | `brouillon` (draft, invisible) or `publie` (published). |
| `publie_le` | Publication date. An article is visible only when `statut = 'publie'` and this date is not in the future, so a future date schedules the article. |
| `titre_fr`, `titre_en` | Title. |
| `resume_fr`, `resume_en` | Short summary: shown on cards, in the page header, and as the description in Google and in shared links. |
| `contenu_fr`, `contenu_en` | Full text in Markdown (titles, lists, links, images, tables, quotes, code). |
| `image_couverture_url` | Cover image address (optional). |
| `image_couverture_sombre_url` | Cover image for the dark theme (optional). The two images are shown according to the theme (theme button or system preference); without a dark version, the light image is used everywhere. Files live in `public/blog/` (for example `/blog/classinus-clair.webp` and `/blog/classinus-sombre.webp`), 16/9, in the theme colors (gold on light, gold on dark). |
| `image_couverture_alt_fr`, `image_couverture_alt_en` | Alternative text of the cover image (optional, the title is used if empty). |
| `parent_id` | Pillar this article belongs to (empty for a pillar or a standalone article). One level only. See "Pillars and sub-articles". |
| `ordre` | Position among the sub-articles of one pillar, ascending (default 0). Ties are sorted from oldest to newest. Has no effect on a pillar or a standalone article. |
| `cree_le`, `modifie_le` | Set automatically. `modifie_le` is updated by a trigger on every change. |

Security: row level security lets visitors (anonymous key) read only published articles whose date has passed. Nobody can write with the public key. Articles are written with the Supabase SQL editor or the service role.

Every visible text exists in French and in English, as required by the project rules. The page shows the language chosen in Settings, and the HTML sent by the server is in French.

## Publishing an article

```sql
insert into public.articles_blog
  (slug, statut, publie_le, titre_fr, titre_en, resume_fr, resume_en, contenu_fr, contenu_en)
values
  ('my-first-article', 'publie', now(),
   'Titre', 'Title',
   'Résumé court.', 'Short summary.',
   E'Premier paragraphe.\n\n## Un titre\n\nSuite du texte.',
   E'First paragraph.\n\n## A heading\n\nRest of the text.');
```

To unpublish, set `statut` to `brouillon`. The article disappears from the list, from the sitemap and answers with a 404 page.

## Pillars and sub-articles

Same model as the reference blogs (a pillar page linked to detailed articles, as HubSpot and Ahrefs do) and as Wikipedia's "summary style" (a main article and side articles). A pillar covers a broad topic; each important sub-topic is a sub-article that goes deeper.

- A pillar is an ordinary article. It becomes a pillar as soon as another article points to it with `parent_id`. Nothing else to configure.
- One level only: a sub-article cannot have sub-articles. A database trigger (`articles_blog_un_seul_niveau`) refuses a parent that is itself a sub-article, and refuses to turn an article that already has sub-articles into one. A row cannot be its own parent.
- Deleting a pillar does not delete its sub-articles: `parent_id` becomes empty and they become standalone articles.
- On the pillar page, a "Dans ce dossier" section automatically shows the card of each published sub-article, in `ordre` order. Nothing to write by hand in the Markdown.
- On a sub-article page, a breadcrumb (Blog, then the pillar) replaces the "back to the blog" link, and a "Dans le même dossier" section shows the other sub-articles of the same pillar with a "Voir tout le dossier" link.
- The card of a pillar in `/blog` shows its number of published sub-articles next to the date.
- A sub-article whose pillar is a draft or scheduled for later is shown as a standalone article (no breadcrumb, no dead link). It still appears in the sitemap.

```sql
/* 1. The pillar (an ordinary article) */
insert into public.articles_blog (slug, statut, publie_le, titre_fr, titre_en, resume_fr, resume_en, contenu_fr, contenu_en)
values ('marketing-digital', 'publie', now(), 'Le marketing digital', 'Digital marketing',
        'Vue d''ensemble.', 'Overview.', E'Texte du pilier.', E'Pillar text.');

/* 2. A sub-article of that pillar, shown first (ordre 1) */
insert into public.articles_blog (slug, statut, publie_le, parent_id, ordre, titre_fr, titre_en, resume_fr, resume_en, contenu_fr, contenu_en)
values ('marketing-digital-seo', 'publie', now(),
        (select id from public.articles_blog where slug = 'marketing-digital'), 1,
        'Le SEO', 'SEO', 'Les bases du SEO.', 'SEO basics.', E'Texte.', E'Text.');

/* Move a sub-article to another pillar, or make it standalone again (null) */
update public.articles_blog
set parent_id = (select id from public.articles_blog where slug = 'autre-pilier')
where slug = 'marketing-digital-seo';
```

## Search engines and AI

- Pages are rendered by the server. The list is refreshed at most every minute (`revalidate = 60`); an article page is read at each visit (`revalidate = 0`), so a correction is visible immediately.
- `app/sitemap.ts` lists `/blog` and every published article, sub-articles included, with its real last modification date.
- `app/robots.ts` already allows everything except private pages, so `/blog` is open to all crawlers.
- Each page has a canonical address, Open Graph and Twitter tags, and schema.org data (`Blog` for the list, `BlogPosting` for an article). A sub-article also declares its pillar (`isPartOf`) and a `BreadcrumbList`; a pillar lists its sub-articles (`hasPart`).
- `app/llms.txt/route.ts` links to `/blog`. That file is built once at deployment, so it lists the page only; the sitemap lists the articles.
- Staging: `staging.classinus.com` keeps its own `noindex` block (see `CLAUDE.md`). Never move it to `main`.

## Code map

- `app/blog/layout.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, with their `loading.tsx` skeletons.
- `components/blog/`: card, Markdown renderer, language switch for texts, date, reading time, cover image, skeletons.
- `lib/serveurBlog.ts` (reading from Supabase, never throws: list, one article, sub-articles of a pillar, pillar of a sub-article, sub-article counts), `lib/routesBlog.ts` (addresses), `lib/i18n/textesBlog.ts` (English interface texts).
- Skeletons in `components/blog/SkeletonBlog.tsx` must always mirror the real layouts.

## Next step

A writing interface (editor, preview, cover image upload) to replace the SQL editor. The table already has what it needs.
