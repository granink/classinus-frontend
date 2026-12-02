# Blog public (classinus.com/blog)

[English version](BLOG.md) · **Version française**

Le blog public de Classinus. Pour l'instant, les articles s'écrivent dans Supabase (pas encore d'interface d'écriture) et le site ne fait que les afficher. Tout est rendu par le serveur pour que Google et les IA lisent chaque article sans exécuter de JavaScript.

## Adresses

- `/blog` : liste des articles publiés, du plus récent au plus ancien (le premier est affiché en plus grand).
- `/blog/<slug>` : un article, par exemple `/blog/mon-premier-article`.
- L'adresse porte le nom de l'article (slug), jamais des chiffres. Le slug est fixé à la création de la ligne ; le changer plus tard casse les liens déjà partagés et l'adresse connue de Google.
- L'adresse `blog` est réservée dans le backend (`SLUGS_RESERVES` dans `core/config_profils_publics.py`) : aucune page de profil ne pourra jamais prendre `classinus.com/blog`.

## Où vivent les articles

Table Supabase `public.articles_blog` (projets production et staging). Un article = une ligne, avec le français et l'anglais côte à côte.

| Colonne | Rôle |
| --- | --- |
| `slug` | Adresse de l'article. Minuscules, chiffres et tirets seulement, 80 caractères au plus, unique. |
| `statut` | `brouillon` (invisible) ou `publie`. |
| `publie_le` | Date de publication. Un article n'est visible que si `statut = 'publie'` et que cette date n'est pas dans le futur : une date future programme donc l'article. |
| `titre_fr`, `titre_en` | Titre. |
| `resume_fr`, `resume_en` | Résumé court : affiché sur les cartes, en haut de la page, et repris comme description dans Google et dans les liens partagés. |
| `contenu_fr`, `contenu_en` | Texte complet en Markdown (titres, listes, liens, images, tableaux, citations, code). |
| `image_couverture_url` | Adresse de l'image de couverture (facultative). |
| `image_couverture_alt_fr`, `image_couverture_alt_en` | Texte alternatif de l'image de couverture (facultatif, le titre sert s'il est vide). |
| `cree_le`, `modifie_le` | Remplis automatiquement. `modifie_le` est mis à jour par un déclencheur à chaque modification. |

Sécurité : la règle de sécurité par ligne laisse les visiteurs (clé publique) lire seulement les articles publiés dont la date est passée. Personne ne peut écrire avec la clé publique. Les articles s'écrivent avec l'éditeur SQL de Supabase ou le rôle de service.

Tout texte visible existe en français et en anglais, comme l'exigent les règles du projet. La page affiche la langue choisie dans les Paramètres, et le HTML envoyé par le serveur est en français.

## Publier un article

```sql
insert into public.articles_blog
  (slug, statut, publie_le, titre_fr, titre_en, resume_fr, resume_en, contenu_fr, contenu_en)
values
  ('mon-premier-article', 'publie', now(),
   'Titre', 'Title',
   'Résumé court.', 'Short summary.',
   E'Premier paragraphe.\n\n## Un titre\n\nSuite du texte.',
   E'First paragraph.\n\n## A heading\n\nRest of the text.');
```

Pour dépublier, passer `statut` à `brouillon`. L'article disparaît de la liste et du plan du site, et répond par une page 404.

## Moteurs de recherche et IA

- Les pages sont rendues par le serveur. La liste est rafraîchie au plus tard toutes les minutes (`revalidate = 60`) ; la page d'un article est relue à chaque visite (`revalidate = 0`), donc une correction est visible tout de suite.
- `app/sitemap.ts` liste `/blog` et chaque article publié, avec sa vraie date de dernière modification.
- `app/robots.ts` autorise déjà tout sauf les pages privées : `/blog` est ouvert à tous les robots.
- Chaque page a une adresse canonique, des balises Open Graph et Twitter, et des données schema.org (`Blog` pour la liste, `BlogPosting` pour un article).
- `app/llms.txt/route.ts` renvoie vers `/blog`. Ce fichier est construit une fois au déploiement : il ne liste que la page, le plan du site liste les articles.
- Staging : `staging.classinus.com` garde son propre bloc `noindex` (voir `CLAUDE.md`). Ne jamais le mettre dans `main`.

## Plan du code

- `app/blog/layout.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, avec leurs squelettes `loading.tsx`.
- `components/blog/` : carte, rendu Markdown, choix de langue des textes, date, temps de lecture, image de couverture, squelettes.
- `lib/serveurBlog.ts` (lecture dans Supabase, ne lance jamais d'erreur), `lib/routesBlog.ts` (adresses), `lib/i18n/textesBlog.ts` (textes d'interface en anglais).
- Les squelettes de `components/blog/SkeletonBlog.tsx` doivent toujours refléter les vraies mises en page.

## Étape suivante

Une interface d'écriture (éditeur, aperçu, envoi de l'image de couverture) pour remplacer l'éditeur SQL. La table a déjà ce qu'il faut.
