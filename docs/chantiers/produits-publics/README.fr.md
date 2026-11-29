# Produits publics (frontend)

[English version](README.md) · [Français]

Une section où les personnes connectées publient leur produit (site, appli ou plateforme). Chaque produit a une page publique que les moteurs de recherche indexent. Demandé par Bourama le 28 novembre 2026. Côté serveur : voir `docs/chantiers/produits-publics/` dans le dépôt classinus-backend.

## Pages

| Adresse | Ce que c'est | Fichier |
| --- | --- | --- |
| `/produits` | Liste publique, première page rendue par le serveur, recherche et filtre par type dans le navigateur | `app/(app)/produits/page.tsx`, `components/produits/ListeProduits.tsx` |
| `/produits/[id]` | Page publique d'un produit, rendue côté serveur (nom, texte et images dans le HTML), JSON-LD, adresse canonique, Open Graph, vraie 404 si retiré | `app/(app)/produits/[id]/page.tsx`, `components/produits/PageProduitPublique.tsx` |
| `/produits/mes-produits` | Les produits du compte et le formulaire de publication et de modification. Jamais indexée | `app/(app)/produits/mes-produits/page.tsx`, `components/produits/MesProduits.tsx`, `FormulaireProduit.tsx` |
| `/decouvrir/produits` | Page de présentation avec questions et réponses pour les moteurs de recherche et les IA | `app/decouvrir/produits/page.tsx` |

Les adresses ne sont écrites que dans `lib/routesProduits.ts`. Entrées du menu dans `lib/sectionsProduits.tsx` (groupe « Produits » du rail, du chat et du tiroir mobile).

## Règles à connaître

- La page d'un produit est lue à chaque visite (`revalidate = 0` dans `app/(app)/produits/[id]/page.tsx`) : une modification ou un retrait se voit tout de suite ; la liste se rafraîchit au plus toutes les minutes (`revalidate = 60`). Après un enregistrement ou une suppression dans Mes produits, `router.refresh()` vide la mémoire de navigation de Next.js. Si le serveur d'API ne répond pas, la liste est vide et la page d'un produit renvoie vers la liste (jamais une page vide, jamais une fausse 404).
- Le lien vers le produit porte `rel="nofollow ugc noopener noreferrer"` : il ne peut pas servir au spam de référencement.
- Le nom du créateur n'apparaît que s'il a un profil public (décidé par le serveur).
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
