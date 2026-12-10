# Produits publics (frontend)

[English version](README.md) · [Français]

Une section où les personnes connectées publient leur produit (site, appli ou plateforme). Chaque produit a une page publique que les moteurs de recherche indexent. Demandé par Bourama le 28 novembre 2026. Côté serveur : voir `docs/chantiers/produits-publics/` dans le dépôt classinus-backend.

## Pages

| Adresse | Ce que c'est | Fichier |
| --- | --- | --- |
| `/produits` | Liste publique, première page rendue par le serveur, recherche et filtre par type dans le navigateur | `app/(app)/produits/page.tsx`, `components/produits/ListeProduits.tsx` |
| `/produits/[id]` | Page publique d'un produit, rendue côté serveur (nom, texte et images dans le HTML), JSON-LD, adresse canonique, Open Graph, vraie 404 si retiré | `app/(app)/produits/[id]/page.tsx`, `components/produits/PageProduitPublique.tsx` |
| `/perso/produits` | Les produits du compte et le formulaire de publication et de modification. Jamais indexée | `app/(app)/perso/produits/page.tsx`, `components/produits/MesProduits.tsx`, `FormulaireProduit.tsx` |
| `/decouvrir/communaute/produits` et `/decouvrir/perso/produits` | Guides de présentation avec questions et réponses pour les moteurs de recherche et les IA (l'ancienne adresse `/decouvrir/produits` redirige) | `lib/guidesDecouvrir/communaute.ts`, `lib/guidesDecouvrir/perso.ts` |

Les adresses ne sont écrites que dans `lib/routesProduits.ts`. Entrées du menu dans `lib/sectionsCommunaute.tsx` et `lib/sectionsPersonnaliser.tsx`.

## Règles à connaître

- La page d'un produit est lue à chaque visite (`revalidate = 0` dans `app/(app)/produits/[id]/page.tsx`) : une modification ou un retrait se voit tout de suite ; la liste se rafraîchit au plus toutes les minutes (`revalidate = 60`). Après un enregistrement ou une suppression dans Mes produits, `router.refresh()` vide la mémoire de navigation de Next.js. Si le serveur d'API ne répond pas, la liste est vide et la page d'un produit renvoie vers la liste (jamais une page vide, jamais une fausse 404).
- Le lien vers le produit porte `rel="nofollow ugc noopener noreferrer"` : il ne peut pas servir au spam de référencement.
- Le nom du créateur est affiché sur la page (tous les profils sont publics depuis le 29/11/2026).
- Limites (valeurs du serveur, `core/config_produits_publics.py`) : 20 produits par compte, 8 images par produit, 8 Mo par image, 5 étiquettes.
- Images : envoyées par le créateur et/ou capture automatique du site (une image ordinateur, une image téléphone). La première image est celle qui s'affiche en grand en premier sur la page du produit (la liste n'affiche plus d'image).
- Signalement : chaque page produit a un bouton Signaler (sans compte). Le retrait par un administrateur passe par la file des signalements existante (`/admin/signalements`).
- Plan du site : `/produits` et chaque produit, rafraîchis toutes les heures (`app/sitemap.ts`).
- Appli native : `/produits/[id]` utilise le même paramètre statique `placeholder` que `/bibliotheque/[id]` (export statique).
- Anglais : `lib/i18n/textesProduits.ts` pour les écrans ; les pages serveur écrivent le français seulement : le traducteur global (`components/InternationalisationGlobale.tsx`) affiche l'anglais selon la langue choisie par la personne, comme dans le reste de l'appli. Les types de produit n'ont qu'un libellé (`lib/typesProduit.ts`), leur anglais est dans `textesProduits.ts`.
- Skeletons à garder synchronisés : `SkeletonProduits.tsx` (lignes de la liste et de « Mes produits »), `app/(app)/produits/[id]/loading.tsx`.

## Étiquettes, pays et filtres (29/11/2026)

Le champ d'étiquettes propose celles déjà utilisées par les autres et accepte aussi les tiennes (Entrée pour enregistrer ; sur téléphone, la touche OK du clavier ou le bouton Ajouter). Un produit peut aussi indiquer jusqu'à 5 pays (facultatif, liste commune avec la bibliothèque publique). La page de la liste a un bouton « Filtres » avec les étiquettes et les pays utilisés : plusieurs étiquettes réduisent la liste (le produit doit les avoir toutes), plusieurs pays l'élargissent (un seul suffit). Les listes se mettent à jour quand quelqu'un publie.

## Clics (29/11/2026)

La page d'un produit affiche à tout le monde deux totaux : « Clics sur le produit » (ouvertures de la page) et « Clics vers le site » (clics sur « Visiter »). Le comptage part du navigateur (`components/produits/ClicsProduit.tsx`) : les robots qui lisent la page côté serveur ne sont donc pas comptés. Chaque clic compte, sans dédoublonnage par personne. Si le comptage échoue, le visiteur ne voit rien. Les chiffres lus côté serveur arrivent avec le produit (`ouvertures`, `visites_site`) puis se mettent à jour avec la réponse de `POST /api/produits-publics/{id}/clic`.
## Vie de la communauté (29/11/2026)

Les gens peuvent réagir aux produits. Le frontend est fait ; le côté serveur reste à faire (voir « En attente du backend »).

- Étoile : une par personne, on peut la retirer, affichée comme une étoile dans un bouton à bordure avec son nombre (sans mot). Couleurs du thème seulement. `BoutonEtoileProduit.tsx`. Sans compte, la fenêtre « compte requis » s'ouvre.
- Commentaires : simples, sans réponses, du plus récent au plus ancien, pages de 20 chargées en défilant. Les autres peuvent aimer ou ne pas aimer un commentaire (une réaction par personne, modifiable ou retirable). L'auteur peut supprimer son commentaire ; les autres peuvent le signaler. `SectionCommentairesProduit.tsx`, `LigneCommentaireProduit.tsx`.
- Partage : feuille de partage native sur téléphone, sinon copie du lien ; compté à chaque clic. `BarreCommunauteProduit.tsx`.
- Visites : une visite est un clic sur le bouton « Visiter », compté par le système de clics de `ClicsProduit.tsx` (`visites_site`). Le compteur de la liste et l'onglet « plus visités » utilisent `visites_site`.
- Liste : petits compteurs (étoiles, commentaires, visites) sur chaque ligne (`CompteursProduit.tsx`) ; onglets de tri : plus récents (par défaut), plus likés, plus visités, plus commentés (`OngletsTriProduits.tsx`, paramètre `tri` de `listerProduitsPublics`).
- Le créateur peut mettre une étoile, commenter et aimer sur son propre produit.
- Le signalement couvre désormais aussi les commentaires (`SignalerProduitModal.tsx`, type `commentaire_produit`).
- Tous les profils sont publics, donc le nom du créateur est toujours affiché. Point ouvert : forcer les profils existants en public et retirer le réglage n'est pas décidé.
- Réutilise les routes de communauté du catalogue avec `type_element = "produit"` (`lib/api.ts`). Les compteurs valent 0 quand le serveur ne les envoie pas, pour que les écrans ne cassent pas avant le backend.

### En attente du backend

- Colonnes de compteurs sur les produits (étoiles, commentaires, partages), tenues à jour à l'écriture, jamais recomptées à l'affichage (les visites existent déjà : `visites_site`).
- `produit` accepté dans les contraintes `type_element` des tables d'étoiles et de commentaires.
- Paramètre `tri` (`recent`, `etoiles`, `visites` = par `visites_site`, `commentaires`) sur `GET /api/produits-publics`.
- `POST /api/commentaires-catalogue-public/{id}/reaction` (`{valeur: -1|0|1}`, renvoie j'aime, je n'aime pas, ma réaction) et sa table ; `likes_count`, `dislikes_count`, `ma_reaction` sur les commentaires.
- Signalements de type `commentaire_produit` avec `commentaire_id`, et `mon_etoile` sur `GET /api/produits-publics/{id}` pour les personnes connectées.
- Skeletons synchronisés : `SkeletonProduits.tsx` (compteurs), `app/(app)/produits/[id]/loading.tsx` (barre d'étoile et commentaires).


## Description en markdown (30/11/2026)

La description longue d'un produit s'écrit en markdown et s'affiche mise en forme sur la page publique. Dans le formulaire, un seul éditeur avec deux onglets sur le même texte : **Visuel** (s'ouvre en premier ; boutons gras, italique, lien, titre, liste à puces, liste numérotée, citation, code et ligne de séparation, pour ceux qui ne codent pas) et **Markdown** (le texte brut, à coller et à modifier ; les mêmes boutons insèrent la syntaxe autour du texte sélectionné). Coller du markdown dans l'onglet Visuel le met en forme tout seul. Le texte reste du markdown dans les deux onglets et en base : passer de l'un à l'autre ne fait rien perdre (les tableaux n'ont pas de bouton mais sont conservés).

- Fichiers : `components/produits/EditeurDescriptionProduit.tsx` (onglets, compteur), `ChampVisuelDescription.tsx` (Tiptap + `tiptap-markdown`, chargé à la demande), `ChampMarkdownDescription.tsx` (zone de texte), `BarreOutilsDescription.tsx` (boutons), `ChampLienDescription.tsx` (ligne d'adresse du lien), `lib/markdownProduit.ts` (fonctions pures, testées par `npm run test:markdown-produit`).
- Page publique : `components/produits/MarkdownProduit.tsx` (affiché dans le repli « Voir plus » de `DescriptionProduit.tsx`), composant serveur (`react-markdown`, `remark-gfm`, `rehype-sanitize`) : le HTML brut n'est jamais rendu, les images sont retirées (la galerie s'en charge), les adresses dangereuses sont retirées, chaque lien sortant porte `rel="nofollow ugc noopener noreferrer"`, et les titres du texte sont rendus en h3 et h4 car la page a déjà son h1 et son h2.
- Le texte du lien partagé et la description pour les moteurs de recherche retirent les signes markdown (`texteSimpleDepuisMarkdown`, `app/(app)/produits/[id]/page.tsx`).
- Nouveaux paquets : `tiptap-markdown` (0.8.x, pour Tiptap 2), `@tiptap/extension-link` et les quatre paquets `@tiptap/extension-table*`.
- Limite : 5000 caractères de markdown, compteur dans l'éditeur. Seule la description longue utilise cet éditeur.
- Limite connue côté serveur : `_texte` dans le backend (`core/produits_publics.py`) réduit les suites d'espaces à un seul, donc le retrait des listes imbriquées et du code indenté se perd à l'enregistrement. À corriger côté serveur.

## Produits non publiés et liens (10/12/2026)

Mes produits liste aussi les produits non publiés (statut `brouillon`) : chaque lien Classinus, et toute adresse gardée avec « Garder sans publier ». Le nom d'un lien Classinus s'y change. Les pages sous `/partage/` n'ont pas l'animation d'ouverture (script dans `app/layout.tsx`).
