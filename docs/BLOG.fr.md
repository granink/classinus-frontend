# Blog public (classinus.com/blog)

[English version](BLOG.md) · **Version française**

Le blog public de Classinus. Un article n'a rien à voir avec le code : le texte vit dans Supabase, les images de couverture dans R2, et tout s'écrit depuis la page `/admin/blog` (réservée aux administrateurs). Le site ne fait qu'afficher les articles. Tout est rendu par le serveur pour que Google et les IA lisent chaque article sans exécuter de JavaScript.

Depuis le 08/12/2026 la même table sert aussi la documentation et les news (colonne `rubrique`), voir [PAGES_PUBLIQUES.fr.md](PAGES_PUBLIQUES.fr.md).

## Adresses

- `/blog` : liste des piliers et des articles seuls publiés, du plus récent au plus ancien (le premier est affiché en plus grand). Les sous-articles n'y sont pas listés : chacun vit dans son pilier (voir « Piliers et sous-articles »).
- `/blog/<slug>` : un article, par exemple `/blog/mon-premier-article`. Un sous-article a la même adresse plate, jamais `/blog/<pilier>/<slug>` : le déplacer vers un autre pilier ne casse donc jamais son lien.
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
| `image_couverture_sombre_url` | Version de l'image de couverture pour le thème sombre (facultative). Les deux images sont affichées selon le thème (bouton de thème ou préférence du système) ; sans version sombre, l'image claire sert partout. Les images s'envoient depuis la page d'écriture : elles partent dans R2 (dossier `blog/` du bucket `images-publiques`) et l'article garde leur adresse complète. En 16/9, aux couleurs du thème (or sur fond clair, or sur fond sombre). Les deux premiers articles gardent des adresses du type `/blog/classinus-clair.webp` (fichiers de `public/blog/`) : elles restent valables, mais un nouvel article ne doit jamais y ajouter de fichier. |
| `image_couverture_alt_fr`, `image_couverture_alt_en` | Texte alternatif de l'image de couverture (facultatif, le titre sert s'il est vide). |
| `parent_id` | Pilier auquel l'article appartient (vide pour un pilier ou un article seul). Un seul niveau. Voir « Piliers et sous-articles ». |
| `ordre` | Place parmi les sous-articles d'un même pilier, croissante (0 par défaut). À ordre égal, du plus ancien au plus récent. Sans effet sur un pilier ou un article seul. |
| `cree_le`, `modifie_le` | Remplis automatiquement. `modifie_le` est mis à jour par un déclencheur à chaque modification. |

Sécurité : la règle de sécurité par ligne laisse les visiteurs (clé publique) lire seulement les articles publiés dont la date est passée. Personne ne peut écrire avec la clé publique. Les articles s'écrivent par les routes admin du backend (`/api/admin/blog`, réservées aux comptes `profiles.role = 'admin'`), qui utilisent le rôle de service.

Tout texte visible existe en français et en anglais, comme l'exigent les règles du projet. La page affiche la langue choisie dans les Paramètres, et le HTML envoyé par le serveur est en français.

## Écrire et publier un article (sans code)

Ouvrir `/admin/blog` avec un compte administrateur.

1. **Nouvel article** : choisir l'adresse (slug, fixée une fois pour toutes), le statut, le dossier (pilier) et l'ordre pour un sous-article, et la date de publication (vide = date du jour à la publication).
2. Envoyer la couverture claire et la couverture sombre (PNG, JPEG ou WebP, 8 Mo au plus). Le backend les réécrit en WebP, au plus 2400 px de large, et les range dans R2.
3. Écrire le titre, le résumé, le texte en Markdown et le texte alternatif de l'image, en français puis en anglais (l'onglet **Aperçu** montre le rendu). Les six textes sont requis dans les deux langues.
4. **Enregistrer**. Passer le statut à `publie` pour publier ; `brouillon` dépublie.

Le code n'est jamais touché pour un article : pas de branche, pas de fusion dans `main`, pas de déploiement.

Pour mémoire, l'équivalent en SQL (inutile en temps normal) :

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

## Piliers et sous-articles

Même modèle que les blogs de référence (une page pilier reliée à des articles détaillés, comme le font HubSpot et Ahrefs) et que le « style résumé » de Wikipedia (un article principal et des articles annexes). Un pilier couvre un grand sujet ; chaque sous-thème important est un sous-article qui l'approfondit.

- Un pilier est un article ordinaire. Il devient pilier dès qu'un autre article pointe vers lui avec `parent_id`. Rien d'autre à régler.
- Un seul niveau : un sous-article ne peut pas avoir de sous-articles. Un déclencheur de la base (`articles_blog_un_seul_niveau`) refuse un parent qui est lui-même un sous-article, et refuse de transformer en sous-article un article qui a déjà des sous-articles. Une ligne ne peut pas être son propre parent.
- Supprimer un pilier ne supprime pas ses sous-articles : `parent_id` devient vide et ils deviennent des articles seuls.
- Sur la page du pilier, une section « Dans ce dossier » affiche automatiquement la carte de chaque sous-article publié, dans l'ordre de `ordre`. Rien à écrire à la main dans le Markdown.
- Sur la page d'un sous-article, un fil d'Ariane (Blog, puis le pilier) remplace le lien « Retour au blog », et une section « Dans le même dossier » montre les autres sous-articles du même pilier, avec un lien « Voir tout le dossier ».
- La carte d'un pilier dans `/blog` indique son nombre de sous-articles publiés, à côté de la date.
- Un sous-article dont le pilier est en brouillon ou programmé plus tard s'affiche comme un article seul (ni fil d'Ariane, ni lien mort). Il reste dans le plan du site.

```sql
/* 1. Le pilier (un article ordinaire) */
insert into public.articles_blog (slug, statut, publie_le, titre_fr, titre_en, resume_fr, resume_en, contenu_fr, contenu_en)
values ('marketing-digital', 'publie', now(), 'Le marketing digital', 'Digital marketing',
        'Vue d''ensemble.', 'Overview.', E'Texte du pilier.', E'Pillar text.');

/* 2. Un sous-article de ce pilier, affiché en premier (ordre 1) */
insert into public.articles_blog (slug, statut, publie_le, parent_id, ordre, titre_fr, titre_en, resume_fr, resume_en, contenu_fr, contenu_en)
values ('marketing-digital-seo', 'publie', now(),
        (select id from public.articles_blog where slug = 'marketing-digital'), 1,
        'Le SEO', 'SEO', 'Les bases du SEO.', 'SEO basics.', E'Texte.', E'Text.');

/* Déplacer un sous-article vers un autre pilier, ou le remettre seul (null) */
update public.articles_blog
set parent_id = (select id from public.articles_blog where slug = 'autre-pilier')
where slug = 'marketing-digital-seo';
```

## Moteurs de recherche et IA

- Les pages sont rendues par le serveur. La liste est rafraîchie au plus tard toutes les minutes (`revalidate = 60`) ; la page d'un article est relue à chaque visite (`revalidate = 0`), donc une correction est visible tout de suite.
- `app/sitemap.ts` liste `/blog` et chaque article publié, sous-articles compris, avec sa vraie date de dernière modification.
- `app/robots.ts` autorise déjà tout sauf les pages privées : `/blog` est ouvert à tous les robots.
- Chaque page a une adresse canonique, des balises Open Graph et Twitter, et des données schema.org (`Blog` pour la liste, `BlogPosting` pour un article). Un sous-article déclare aussi son pilier (`isPartOf`) et un `BreadcrumbList` ; un pilier liste ses sous-articles (`hasPart`).
- `app/llms.txt/route.ts` renvoie vers `/blog`. Ce fichier est construit une fois au déploiement : il ne liste que la page, le plan du site liste les articles.
- Staging : `staging.classinus.com` garde son propre bloc `noindex` (voir `CLAUDE.md`). Ne jamais le mettre dans `main`.

## Plan du code

- `app/blog/layout.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, avec leurs squelettes `loading.tsx`.
- `components/blog/` : carte, rendu Markdown, choix de langue des textes, date, temps de lecture, image de couverture, squelettes.
- `lib/serveurBlog.ts` (lecture dans Supabase, ne lance jamais d'erreur : liste, un article, sous-articles d'un pilier, pilier d'un sous-article, nombres de sous-articles), `lib/routesBlog.ts` (adresses), `lib/i18n/textesBlog.ts` (textes d'interface en anglais).
- Les squelettes de `components/blog/SkeletonBlog.tsx` doivent toujours refléter les vraies mises en page.

## Écriture par l'administrateur (code)

- Backend : `api/articles_blog_admin.py` (routes `/api/admin/blog` : liste, lecture, création, modification, envoi d'une couverture), `core/articles_blog.py` (validation, écriture dans la table, image réécrite en WebP puis rangée dans R2), `test_articles_blog.py`.
- Frontend : `app/(app)/admin/blog/page.tsx`, `components/blog/EspaceAdminBlog.tsx` (liste) et `components/blog/EditeurArticleBlog.tsx` (formulaire), appels dans `lib/api.ts`, textes anglais dans `lib/i18n/textesEditeurBlog.ts`.
- L'adresse d'un article ne se modifie pas par l'API. Un article n'est jamais supprimé depuis la page.
