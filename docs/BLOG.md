# Public blog (classinus.com/blog)

[English version] · [Français](BLOG.fr.md)

The public blog of Classinus. Articles are written in Supabase for now (no writing interface yet), and the website only displays them. Everything is rendered by the server so Google and AI crawlers read each article without running any JavaScript.

## Addresses

- `/blog`: list of published articles, most recent first (the first one is shown larger).
- `/blog/<slug>`: one article, for example `/blog/my-first-article`.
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
| `image_couverture_alt_fr`, `image_couverture_alt_en` | Alternative text of the cover image (optional, the title is used if empty). |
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

## Search engines and AI

- Pages are rendered by the server. The list is refreshed at most every minute (`revalidate = 60`); an article page is read at each visit (`revalidate = 0`), so a correction is visible immediately.
- `app/sitemap.ts` lists `/blog` and every published article, with its real last modification date.
- `app/robots.ts` already allows everything except private pages, so `/blog` is open to all crawlers.
- Each page has a canonical address, Open Graph and Twitter tags, and schema.org data (`Blog` for the list, `BlogPosting` for an article).
- `app/llms.txt/route.ts` links to `/blog`. That file is built once at deployment, so it lists the page only; the sitemap lists the articles.
- Staging: `staging.classinus.com` keeps its own `noindex` block (see `CLAUDE.md`). Never move it to `main`.

## Code map

- `app/blog/layout.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, with their `loading.tsx` skeletons.
- `components/blog/`: card, Markdown renderer, language switch for texts, date, reading time, cover image, skeletons.
- `lib/serveurBlog.ts` (reading from Supabase, never throws), `lib/routesBlog.ts` (addresses), `lib/i18n/textesBlog.ts` (English interface texts).
- Skeletons in `components/blog/SkeletonBlog.tsx` must always mirror the real layouts.

## Next step

A writing interface (editor, preview, cover image upload) to replace the SQL editor. The table already has what it needs.
