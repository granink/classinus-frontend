# Public pages: Discover, Documentation, News, Blog, About

**English version** · [Version française](PAGES_PUBLIQUES.fr.md)

## What each one is for

| Address | Role |
| --- | --- |
| `/decouvrir` | Showcase: what Classinus is and what you can do with it (the use cases), short and illustrated. No feature detail here. |
| `/documentation` | How it works, feature by feature: one chapter per part of the app (Using Classinus, Editor, Community, Personal space, Settings, Plans...) and its pages. Updated at the same address when the product changes. |
| `/news` | Dated announcements of what changed. |
| `/blog` | Editorial articles (see [BLOG.md](BLOG.md)). |
| `/a-propos` | About Classinus: headline, why it exists, what you can do, founder and social buttons. Content is edited from `/admin/pages`. |

On `/a-propos`, a block's internal name sets its place: `essayer` (top button), `faire` (heading) and `faire-*` (features), `fondateur`, `contact` (heading and text) and `reseau-linkedin`, `reseau-x`, `reseau-facebook`, `reseau-whatsapp` (buttons). Any other block becomes a section with a heading and text.

## Changing texts and images (no code)

- **Pages**: `/admin/pages` (administrators). Pick the page (Discover, Documentation, News, Blog or About), then the element: page header, block (image and text, freely created, moved, hidden or deleted) or word and message shown by the page. Every text exists in French and in English. Without an image, a 16:9 slot with the logo holds the place.
- **Articles**: `/admin/blog`. The section (Blog, Documentation, News) decides where the article shows. In documentation, a main article is a chapter and its sub-articles are its pages. Moving a main article to another section takes its sub-articles along; old addresses redirect to the new ones.

## Where the data lives

Table `pages_site` (page, type `entete` `bloc` `libelle`, key, texts, images, link) and column `rubrique` of `articles_blog`. Public read of visible elements only; writes go through `/api/admin/pages` and `/api/admin/blog`. No fallback text in the code: a missing element is not shown.

## What still lives in the code

The use-case cards under `/decouvrir/usages/...` and the general FAQ (see [DECOUVRIR_GUIDES.md](DECOUVRIR_GUIDES.md)), and the blog interface texts. Since 10 December 2026 the former `/decouvrir/<section>` guides are articles of the documentation rubric (`articles_blog` table) and their old addresses redirect to them (`next.config.mjs`).

## Navigation

Découvrir, Documentation, News, Blog and About share one header (`components/publications/EnTetePublic.tsx`): logo, return to the app screen you came from, then the sections. Découvrir sub-pages show a breadcrumb.
