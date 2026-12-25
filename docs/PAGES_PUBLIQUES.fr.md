# Pages publiques : Découvrir, Documentation, News, Blog, À propos

[English version](PAGES_PUBLIQUES.md) · **Version française**

## Le rôle de chacune

| Adresse | Rôle |
| --- | --- |
| `/decouvrir` | Vitrine : ce qu'est Classinus et ce qu'on peut en faire (les usages), courte et illustrée. Aucun détail de fonction ici. |
| `/documentation` | Comment ça marche, fonction par fonction : un chapitre par partie de l'appli (Utiliser Classinus, Éditeur, Communauté, Perso, Paramètres, Abonnements...) et ses pages. Mise à jour sur la même adresse quand le produit change. |
| `/news` | Annonces datées de ce qui change. |
| `/blog` | Articles éditoriaux (voir [BLOG.fr.md](BLOG.fr.md)). |
| `/a-propos` | À propos de Classinus : accroche, raison d'être, possibilités, fondateur et boutons des réseaux. Contenu modifiable depuis `/admin/pages`. |

Sur `/a-propos`, le nom interne d'un bloc dit sa place : `essayer` (bouton du haut), `faire` (titre) et `faire-*` (possibilités), `fondateur`, `contact` (titre et texte) et `reseau-linkedin`, `reseau-x`, `reseau-facebook`, `reseau-whatsapp` (boutons). Tout autre bloc devient une section avec titre et texte.

## Changer les textes et les images (sans code)

- **Pages** : `/admin/pages` (administrateurs). Choisir la page (Découvrir, Documentation, News, Blog ou À propos) puis l'élément : haut de page, bloc (image et texte, créé, déplacé, masqué ou supprimé librement) ou mot et message affiché par la page. Tout texte existe en français et en anglais. Sans image, un emplacement en 16/9 avec le logo tient la place.
- **Articles** : `/admin/blog`. La rubrique (Blog, Documentation, News) choisit où l'article s'affiche. En documentation, un article principal est un chapitre et ses sous-articles sont ses pages. Changer la rubrique d'un article principal emmène ses sous-articles ; les anciennes adresses redirigent vers les nouvelles.

## Où vivent les données

Table `pages_site` (page, type `entete` `bloc` `libelle`, clé, textes, images, lien) et colonne `rubrique` de `articles_blog`. Lecture publique des éléments visibles seulement ; écriture par `/api/admin/pages` et `/api/admin/blog`. Aucun texte de repli dans le code : un élément absent n'est pas affiché.

## Ce qui est encore dans le code

Les cartes des usages sous `/decouvrir/usages/...` et la foire aux questions générale (voir [DECOUVRIR_GUIDES.fr.md](DECOUVRIR_GUIDES.fr.md)), et les textes d'interface du blog. Depuis le 10 décembre 2026, les anciens guides `/decouvrir/<section>` (supprimés du code) sont des articles de la rubrique documentation (table `articles_blog`) et leurs anciennes adresses renvoient vers eux (`next.config.mjs`).

## Navigation

Découvrir, Documentation, News, Blog et À propos partagent le même en-tête (`components/publications/EnTetePublic.tsx`) : logo, retour à l’écran de l’appli d’où l’on vient, puis les rubriques. Les sous-pages de Découvrir affichent un fil d’Ariane.
