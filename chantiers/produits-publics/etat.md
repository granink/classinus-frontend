# Chantier : produits publics (frontend)

Branche : `feat/produits-publics` (classinus-frontend et classinus-backend, même nom). Demandé par Bourama le 28/11/2026.
Détail côté serveur : `chantiers/produits-publics/` du dépôt classinus-backend et `docs/chantiers/produits-publics/`.

## Ce que veut Bourama

Une nouvelle section où les gens publient leur produit (site, appli ou plateforme). Comme les pages publiques des documents, chaque produit a une page publique que Google indexe, avec captures ou images, nom, description et le reste. Il a exigé : « tu ne peux pas me faire un truc nul », donc partir de références visuelles réelles, et que Google puisse rendre et afficher les produits.

## Décisions prises (ne pas les rouvrir sans lui demander)

1. Qui publie : tout compte connecté, publié tout de suite, sans validation.
2. Images : le créateur les envoie lui-même ET capture automatique du site depuis son lien (les deux).
3. Place dans l'appli : nouvelle entrée dans le menu principal (groupe « Produits » du rail, comme Higgsfield).
4. Garde-fou validé : bouton Signaler sur chaque page produit, et retrait possible par lui (administrateur).
5. Rendu : page de produit rendue côté serveur (Google voit nom, texte et images sans exécuter de code), comme `/bibliotheque/[id]`.
6. Travail sur la branche de test, pas dans `main`. Il a demandé de pousser « tel quel » sur une branche à part (28/11).

## Choix de conception (miens, à lui faire confirmer visuellement)

- Références regardées : Product Hunt, Peerlist Launchpad, Uneed. Retenu : grille de cartes avec grande image, galerie en grand sur la page produit.
- Page produit : logo, nom, accroche, bouton Visiter, galerie dans un cadre de navigateur qui affiche l'adresse réelle, description, infos (type, date, créateur), autres produits.
- Seules les couleurs du thème (`dj-*`) sont utilisées. Pas de nouvelle couleur.
- Nom du créateur affiché seulement s'il a un profil public.
- Liens sortants vers les produits : `rel="nofollow ugc noopener noreferrer"` (contenu écrit par les gens, évite le spam de référencement).
- « Et autre » de sa demande interprété comme : type, étiquettes (5 maximum), créateur, date, lien. À lui confirmer.
- Limites par défaut (modifiables) : 20 produits par compte, 8 images par produit, 8 Mo par image, 12 captures par heure.

## Fait (poussé tel quel, la branche ne compile peut-être pas encore)

- Adresses (`lib/routesProduits.ts`), sections du menu (`lib/sectionsProduits.tsx`), groupe « Produits » ajouté au rail PC, au chat et au tiroir mobile (`lib/groupesRail.ts`, `components/AppSidebar.tsx`).
- Client d'API (`lib/apiProduits.ts`), types de produit bilingues (`lib/typesProduit.ts`).
- Codes d'erreur français et anglais (`lib/erreurs.ts`), type de signalement `produit_public` (`lib/api.ts`).
- Composants dans `components/produits/` : `CarteProduit`, `VignetteLogoProduit`, `SkeletonProduits`, `ListeProduits`, `GalerieProduit`, `SignalerProduitModal`.
- Backend complet sur staging : table, routes, envoi d'images, capture, signalement, retrait, purge, export, tests (voir le dépôt backend).

## Reste à faire (dans l'ordre)

1. Pages (rien n'existe encore, donc les adresses `/produits...` donnent 404) :
   - `app/(app)/produits/page.tsx` : liste, rendue côté serveur avec revalidation, dans `SectionPage` avec `groupeProduits()`. Si la lecture du serveur échoue : liste vide, jamais une erreur.
   - `app/(app)/produits/[id]/page.tsx` : page publique serveur. `generateMetadata` (titre, description, image Open Graph, canonique), balisage JSON-LD (SoftwareApplication pour appli et plateforme, WebSite pour site, avec `<` échappé), `generateStaticParams` avec id factice « placeholder » (jamais un tableau vide, voir le commentaire de `app/(app)/skills/[id]/page.tsx`), 404 propre si retiré. Prévoir la variante de l'export mobile (Capacitor) comme pour `/bibliotheque/[id]`.
   - `app/(app)/produits/mes-produits/page.tsx` : mes produits + formulaire.
2. Composants à écrire : `PageProduitPublique` (serveur), `BoutonsProduit` (Signaler, et Retirer pour l'administrateur via `retirerProduitParAdmin`), `MesProduits`, `FormulaireProduit` (nom, accroche, type, adresse, description, étiquettes, logo, images envoyées, bouton de capture automatique, ordre et suppression des images, aperçu, erreurs lisibles, skeleton). Utiliser `CaseACocher`, `SelectPersonnalise`, `FlottantAncre` selon `CLAUDE.md`.
3. Textes anglais : créer `lib/i18n/textesProduits.ts` (clés françaises exactes des composants) et le fusionner dans `lib/i18n/interface.ts` (`INDEX_EN`). Vérifier qu'aucune clé n'en écrase une existante avec un autre sens (l'index exact ne lit que `EN`).
4. Google : ajouter `/produits` et chaque produit à `app/sitemap.ts` (même rythme d'une heure) ; page `/decouvrir` pour la section Produits (`lib/sectionsDecouvrir.tsx`, `lib/routesDecouvrir.ts`, `lib/ctaDecouvrir.ts`), mise à jour de la FAQ et des usages pour les IA.
5. Aide : rubrique dans `lib/aideSections.tsx`, `DefinirInfoSection`.
6. Les trois versions (web PC, web mobile, natif) : vérifier le groupe dans le tiroir mobile et dans l'appli native, boutons de retour, rien qui déborde ni caché par la barre du bas, zones sûres. La barre du bas mobile (4 onglets) n'a PAS été touchée, le groupe est dans le tiroir.
7. Vérifier : `npm ci` n'a pas pu être terminé dans la session, donc ni `tsc` ni `next build` n'ont été lancés. Les lancer avant tout passage dans `main`.
8. Documentation du dépôt (anglais et français) : `docs/` + index, comme les autres chantiers.
9. Backend avant `main` : appliquer `migrations/2026_11_28_produits_publics.sql` sur la base de production, tester la capture avec le vrai navigateur du serveur (Coolify), vérifier que le dossier R2 des images est lisible publiquement.
10. Test de bout en bout en production de staging (Bourama ne teste jamais en local) : publier un produit, envoyer une image, capturer un site, signaler, retirer, supprimer son compte.

## Points ouverts à lui poser

- Le visuel plaît-il (cartes, cadre de navigateur) ? Lui montrer une fois les pages en ligne sur staging.
- Faut-il compter les clics sur « Visiter » ou des étoiles ? Non demandé, non fait.
- Faut-il des catégories (en plus du type et des étiquettes) ? Non demandé, non fait.
