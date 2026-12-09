# Public pages: Discover, Documentation, News, Blog, About

**English version** · [Version française](PAGES_PUBLIQUES.fr.md)

## What each one is for

| Address | Role |
| --- | --- |
| `/decouvrir` | Showcase: what Classinus is, short and illustrated. |
| `/documentation` | How it works, in detail. Updated at the same address when the product changes. |
| `/news` | Dated announcements of what changed. |
| `/blog` | Editorial articles (see [BLOG.md](BLOG.md)). |
| `/a-propos` | About Classinus. A single page (header and blocks), created empty on 9 December 2026: the content is added later from `/admin/pages`. |

## Changing texts and images (no code)

- **Pages**: `/admin/pages` (administrators). Pick the page (Discover, Documentation, News, Blog or About), then the element: page header, block (image and text, freely created, moved, hidden or deleted) or word and message shown by the page. Every text exists in French and in English. Without an image, a 16:9 slot with the logo holds the place.
- **Articles**: `/admin/blog`. The section (Blog, Documentation, News) decides where the article shows. In documentation, a main article is a chapter and its sub-articles are its pages. Moving a main article to another section takes its sub-articles along; old addresses redirect to the new ones.

## Where the data lives

Table `pages_site` (page, type `entete` `bloc` `libelle`, key, texts, images, link) and column `rubrique` of `articles_blog`. Public read of visible elements only; writes go through `/api/admin/pages` and `/api/admin/blog`. No fallback text in the code: a missing element is not shown.

## What still lives in the code

The cards and detailed guides under `/decouvrir/...` and the FAQ (see [DECOUVRIR_GUIDES.md](DECOUVRIR_GUIDES.md)), and the blog interface texts.
