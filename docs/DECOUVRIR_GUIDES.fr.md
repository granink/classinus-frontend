# Découvrir et Documentation : qui fait quoi

Depuis le 10/12/2026, les deux espaces sont séparés.

* **Découvrir (`/decouvrir`)** : la vitrine. Elle dit ce qu'est Classinus et ce qu'on peut faire avec (les pages d'usage `/decouvrir/usages/...`), avec une foire aux questions générale. Elle n'explique pas le détail des fonctions. Les outils facultatifs (Thonny) et, quand ils sont visibles, le Bureau et Concentration ont encore leurs pages `/decouvrir/...`.
* **Documentation (`/documentation`)** : le mode d'emploi, fonction par fonction. Un chapitre par partie de l'appli (Utiliser Classinus, Éditeur, Communauté, Higgsfield, Perso, Tableau de bord, Paramètres, Abonnements, Connecter Claude) et une page par sous partie. Chaque page commence par « Cette page explique comment... » puis détaille les étapes, les liens utiles et les questions fréquentes.

## Où se trouvent les choses

* Le contenu de la Documentation (français et anglais) est dans Supabase, table `articles_blog`, rubrique `documentation` : un chapitre par article de premier niveau, une page par sous article (`parent_id`, un seul niveau). Modifier un texte se fait là, sans toucher au code.
* `lib/routesDocumentation.ts` : la seule source des adresses de documentation dans le code (liens « En savoir plus » des bulles d'info, boutons des pages d'usage).
* `lib/routesDecouvrir.ts` : les adresses de Découvrir (usages, Thonny, Bureau, Concentration).
* `lib/sectionsDecouvrir.tsx`, `lib/usagesDecouvrir.ts`, `lib/usagesPlateformeDecouvrir.ts`, `lib/questionsDecouvrir.ts` : les cartes, les pages d'usage et la foire aux questions de Découvrir.
* `app/sitemap.ts` et `app/llms.txt/route.ts` listent Découvrir et la Documentation (les pages de documentation sont lues dans Supabase).
* Anciennes adresses `/decouvrir/<section>` (classinus, editeur, communaute, higgsfield, perso, tableau-de-bord, parametres, abonnements, connecter-claude et leurs sous pages) : redirections permanentes vers `/documentation/...` dans `next.config.mjs`.
* Anglais des textes restant dans Découvrir : `lib/i18n/textesDecouvrirUsages.ts` et `lib/i18n/positionnementDecouvrir.ts`, fusionnés dans `lib/i18n/interface.ts`.

## Ajouter ou modifier une page de documentation

1. Lire d'abord l'article correspondant de la base de connaissance : la page doit dire ce que dit l'article.
2. Écrire ou modifier l'article dans Supabase, en français et en anglais, dans la rubrique `documentation`.
3. Pour une nouvelle fonction, ajouter aussi son adresse dans `lib/routesDocumentation.ts` si un bouton ou une bulle d'info y mène.
