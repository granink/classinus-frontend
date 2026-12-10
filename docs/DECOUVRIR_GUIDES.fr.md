# Pages Découvrir (`/decouvrir`) : comment elles sont construites

Depuis le 04/12/2026, les pages publiques Découvrir suivent l'organisation de la base de connaissance (table `documents` de Supabase, agent `clovis`), qui est la source de vérité de ce que fait l'appli.

> **10/12/2026 : ces guides n'ont plus de page `/decouvrir/...`.** Leur contenu (français et anglais) vit dans Supabase, table `articles_blog`, rubrique `documentation` (un chapitre par guide de premier niveau, une page par sous guide) ; les anciennes adresses renvoient vers `/documentation/...` (`next.config.mjs`). Le dossier `lib/guidesDecouvrir/` ne sert plus qu'à retrouver le titre et la section de l'appli d'une adresse, il reste à le retirer quand ces derniers usages seront reliés à la Documentation. La route `app/decouvrir/[...guide]` et `PageGuideDecouvrir` ont été supprimées.

## Structure

Classinus, Éditeur, Communauté, Higgsfield, Perso, Tableau de bord, Paramètres, Abonnements, Connexions externes (Connecter Claude, Thonny). Les pages d'usage (`/decouvrir/usages/...`) restent. Le Bureau, les codes de partage et les modes de conversation sont masqués par défaut ; le Bureau, les codes et les modes de conversation peuvent réapparaître pour une personne qui active le mode pédagogique personnel. La Concentration reste masquée (`lib/sectionsMasquees.ts`).

## Où se trouvent les choses

* `lib/guidesDecouvrir/` : un fichier par famille (`classinus`, `communaute`, `perso`, `parametres`, `autres`). Chaque guide a un titre, un résumé de carte, un titre de page, une description, une introduction, des sections, des liens facultatifs et des questions. `types.ts` décrit la forme, `index.ts` assemble les guides et leur donne un ordre et une icône.
* `app/decouvrir/[...guide]/page.tsx` : la page unique qui affiche tous les guides (`components/PageGuideDecouvrir.tsx`). Les pages statiques (`usages`, `thonny`, `bureau`, `concentration`) gardent la priorité.
* `lib/routesDecouvrir.ts` : la seule source des adresses.
* `lib/sectionsDecouvrir.tsx`, `lib/questionsDecouvrir.ts`, `lib/ctaDecouvrir.ts`, `lib/donneesPageDecouvrir.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts` lisent les guides : ajouter un guide met à jour les cartes, la FAQ, le bouton « Ouvrir X », les données structurées, le plan du site et `/llms.txt` sans recopier de texte.
* Anglais : `lib/i18n/textesGuidesDecouvrir.ts` associe chaque texte français à sa version anglaise (fusionné dans `lib/i18n/interface.ts`). Chaque nouveau texte français a son entrée anglaise dans la même modification.
* Anciennes adresses (`/decouvrir/bibliotheque/...`, `/decouvrir/personnaliser/...`, `/decouvrir/produits`, `/decouvrir/profil`, `/decouvrir/bureau/editeur`) : redirections dans `next.config.mjs`.

## Ajouter ou modifier un guide

1. Lire d'abord l'article correspondant de la base de connaissance : le guide doit dire ce que dit l'article.
2. Modifier le guide dans `lib/guidesDecouvrir/`, ajouter ou changer ses entrées anglaises, puis lancer `node tests/verifier-i18n.mjs` et `node tests/auditer-i18n.mjs`.
