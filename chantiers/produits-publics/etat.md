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

- Références regardées : Product Hunt, Peerlist Launchpad, Uneed. Première version : grille de cartes avec grande image et cadre de navigateur. Refaite le 29/11/2026 après son retour (fonctionnement parfait, affichage « ridicule ») : lignes nues séparées par un trait comme la Bibliothèque publique (logo, nom en gras, accroche, type et adresse), sans cartes ni image dans la liste ; onglets de type, bouton Filtres et boutons en petit gras comme la Bibliothèque publique ; formulaire avec noms de champs en gras.
- Page produit : logo, nom, accroche, bouton Visiter, galerie sans cadre (image en grand, vignettes atténuées), description, infos en lignes séparées par un trait (type, adresse, créateur, pays, date, étiquettes), autres produits en lignes.
- Seules les couleurs du thème (`dj-*`) sont utilisées. Pas de nouvelle couleur.
- Nom du créateur affiché (tous les profils sont publics depuis le 29/11/2026).
- Liens sortants vers les produits : `rel="nofollow ugc noopener noreferrer"` (contenu écrit par les gens, évite le spam de référencement).
- « Et autre » de sa demande interprété comme : type, étiquettes (5 maximum), créateur, date, lien. À lui confirmer.
- Limites par défaut (modifiables) : 20 produits par compte, 8 images par produit, 8 Mo par image, 12 captures par heure.

## Fait (branche qui compile : `tsc`, `next build` web et `next build` natif passent, le 29/11)

- Adresses (`lib/routesProduits.ts`), menu (`lib/sectionsProduits.tsx`, `lib/groupesRail.ts`, `components/AppSidebar.tsx`), client d'API (`lib/apiProduits.ts`), types, codes d'erreur.
- Les trois pages : `/produits` (liste rendue côté serveur), `/produits/[id]` (page publique serveur : métadonnées, JSON-LD, canonique, vraie 404, skeleton `loading.tsx`), `/produits/mes-produits` (jamais indexée).
- Composants dans `components/produits/` : cartes, galerie, liste, signalement, `PageProduitPublique`, `BoutonSignalerProduit`, `MesProduits`, `FormulaireProduit` (+ `ChampImagesProduit`, `ChampLogoProduit`, `ChampEtiquettesProduit`, aperçu de la carte en direct).
- Lectures serveur sans erreur : `lib/serveurProduits.ts` (page produit lue à chaque visite, liste rafraîchie toutes les minutes).
- Anglais : `lib/i18n/textesProduits.ts` fusionné dans `INDEX_EN`.
- Google : produits et `/produits` dans `app/sitemap.ts` ; page `/decouvrir/produits` (liste des sections, bouton d'ouverture, FAQ) ; rubriques d'aide `produits` et `mes-produits` (`lib/aideSections.tsx`).
- Documentation : `docs/chantiers/produits-publics/` (anglais et français) + index.
- Retrait par l'administrateur : passe par la file `/admin/signalements` existante (le backend gère `produit_public`). Pas de bouton Retirer séparé sur la page produit, car la page serveur ne connaît pas le compte.

## Étiquettes, pays et filtres (29/11/2026, demande de Bourama)

- Champ d'étiquettes du formulaire : on choisit dans les étiquettes déjà utilisées par les autres (suggestions) ou on écrit la sienne. Indication « Appuie sur Entrée pour enregistrer ». Sur téléphone : touche OK du clavier ou bouton Ajouter (indication propre au téléphone). `ChampValeursProduit.tsx` sert aussi au pays.
- Pays du produit : facultatif, 5 au maximum, liste commune avec la bibliothèque publique. Interprétation de « filtre pays » : le pays du produit, choisi par son créateur (à lui confirmer).
- Liste `/produits` : un bouton « Filtres » ouvre un panneau avec les étiquettes et les pays. Plusieurs étiquettes : le produit les a toutes. Plusieurs pays : un seul suffit. Les valeurs viennent de `GET /api/produits-publics/filtres` et se mettent à jour quand quelqu'un publie.
- Fichiers : `PanneauFiltresProduits.tsx`, `ChampValeursProduit.tsx`, `ChampPaysProduit.tsx`, `ChampEtiquettesProduit.tsx`, `ListeProduits.tsx`, `FormulaireProduit.tsx`, `lib/apiProduits.ts`, `lib/i18n/textesProduits.ts`.
- Colonne `pays` : migration backend `2026_11_29_produits_publics_pays.sql`.

## Reste à faire (dans l'ordre)

1. Appli native : la page `/produits/[id]` n'existe que pour l'id factice dans l'export statique, donc toucher une carte dans l'appli native mène à une page introuvable. À régler (ouvrir le produit dans le navigateur, ou une ouverture par adresse comme `lib/ouvertureParUrl.ts`). À valider avec Bourama.
2. Vérifier à l'écran sur staging : mobile (tiroir, bouton retour, rien caché par la barre du bas, zones sûres), natif, formulaire avec envoi d'images et capture.
3. Backend avant `main` : appliquer `migrations/2026_11_28_produits_publics.sql` sur la base de production, tester la capture avec le vrai navigateur du serveur (Coolify), vérifier que le dossier R2 des images est lisible publiquement, vérifier les colonnes de signalement sur la production.
4. Test de bout en bout sur staging : publier, envoyer une image, capturer, signaler, retirer, supprimer son compte.
5. Texte alternatif des images (champ `alt` non saisi par le créateur pour l'instant).

## Points ouverts à lui poser

- Confirmer les décisions de conception ci-dessus (type, étiquettes, créateur, date, limites 20 produits et 8 images).
- Le nouvel affichage (lignes nues, galerie sans cadre, formulaire) est poussé sur staging le 29/11/2026 : attendre son retour après qu'il l'a vu en ligne.
- Clics sur « Visiter » : décidé et fait côté frontend le 29/11/2026 (voir la fin du fichier). Étoiles et vie de la communauté : voir les sections du 29/11 et du 30/11/2026.
- Faut-il des catégories (en plus du type et des étiquettes) ? Non demandé, non fait.

## 29/11/2026, suite (demande de Bourama)
- Fait : textes en français seulement sur les pages serveur (plus de « Site web / Website »), traduits par le traducteur global ; compteur de caractères sur l'accroche (140) ; page produit lue à chaque visite ; adresses d'images relatives rendues absolues côté client ; logo et image Open Graph récupérés tout seuls à la saisie de l'adresse (route backend `apercu-site`), modifiables et retirables.
- À faire côté serveur : poser `R2_PUBLIC_BASE_URL` (adresse publique du backend) sur Coolify staging. Sans elle, le backend renvoie des adresses d'images relatives ; le client les corrige, mais la variable reste le bon réglage.
- Vérifié : tsc, build web, build natif (export statique), test i18n. Non vérifié : parcours complet dans un navigateur avec un vrai site.

## 29/11/2026, nom du produit dans l'adresse (demande de Bourama)
- Demande : le lien d'une page produit porte le nom du produit (`/produits/mon-produit`) et non l'identifiant en chiffres.
- Fait : nouvelle colonne `slug` (unique), fixée à la publication à partir du nom (accents retirés, tirets, 60 caractères au plus ; si le nom est déjà pris : `-2`, `-3`). Elle ne change plus quand on renomme le produit, pour que les liens déjà partagés et l'adresse connue de Google restent valables.
- Les anciens liens par identifiant marchent toujours : la page les renvoie définitivement (redirection permanente) vers l'adresse au nom. Une seule adresse par produit pour Google (canonique, plan du site, cartes, Mes produits, signalement).
- Fichiers frontend : `lib/routesProduits.ts` (`adresseProduit(produit)` prend le produit entier), `lib/apiProduits.ts` (champ `slug`), `app/(app)/produits/[id]/page.tsx` (redirection), cartes, liste, plan du site.
- Backend : `core/produits_publics.py` (`slug_du_nom`, `_slug_libre`, lecture par nom ou par identifiant), migration `2026_11_29_produits_publics_slug.sql` (remplit aussi les produits déjà publiés). 27 tests passent, `tsc` passe.
- Migration appliquée sur la base de STAGING (prchrczmcoqngesbzzfi). À appliquer sur la production en même temps que la migration de la table, avant `main`.
- Noms réservés (jamais un slug) : mes-produits, placeholder, filtres, images, capture, apercu-site.

## 29/11/2026, aperçu du lien partagé (demande de Bourama)
- Image de l'aperçu : la première image du produit (le logo à défaut), déjà en place, adresse absolue.
- Texte de l'aperçu (et description pour Google) : la description longue du produit, coupée à 200 caractères au mot près avec « … » ; l'accroche seulement si la description est vide (`texteDuLien` dans `app/(app)/produits/[id]/page.tsx`).

## 29/11/2026, clics (demande de Bourama)
- Demande : mesurer le nombre de clics sur un produit et le nombre de clics vers le site de la personne ; les chiffres sont visibles par tout le monde sur la page du produit.
- Fait : deux lignes « Clics sur le produit » et « Clics vers le site » dans le tableau d'informations de la page produit ; la page compte une ouverture à l'affichage (dans le navigateur, pour ne pas compter les robots) et un clic à chaque clic sur « Visiter » (y compris le clic du milieu), puis met le total à jour avec un fondu. Chaque clic compte, sans dédoublonnage par personne, y compris les ouvertures du créateur lui-même et les rechargements de la page. Un échec du comptage reste invisible.
- Fichiers : `components/produits/ClicsProduit.tsx` (fournisseur d'état, bouton Visiter, lignes de totaux), `components/produits/PageProduitPublique.tsx`, `lib/apiProduits.ts` (`compterClicProduit`, champs `ouvertures` et `visites_site`), `lib/i18n/textesProduits.ts` (textes anglais), `app/(app)/produits/[id]/loading.tsx` (squelette à 5 lignes).
- Backend : branche `feat/produits-publics`, voir `chantiers/produits-publics/README.fr.md` du dépôt classinus-backend. Migration appliquée sur la base de STAGING seulement ; à appliquer sur la production avant `main`.
- Vérifié : tsc, test i18n. Non vérifié : un clic réel sur staging, affichage mobile et natif.
- Non fait, non demandé : chiffres dans la liste et dans Mes produits.
## 29/11/2026, vie de la communauté (demande de Bourama)
- Décisions validées : une étoile simple (icône et nombre, sans le mot « Étoile », style des couleurs du thème) ; commentaires simples sans réponses, avec j'aime et je n'aime pas des autres ; bouton Partager ; une visite = un clic sur « Visiter » ; tous les profils publics ; le créateur peut tout faire sur son produit ; signalement étendu aux commentaires ; liste triée par plus récents par défaut avec onglets plus likés, plus visités, plus commentés.
- Frontend fait sur la branche `travail-communaute` (tsc, test des couleurs et test des composants natifs passent) : `BoutonEtoileProduit`, `BarreCommunauteProduit`, `SectionCommentairesProduit`, `LigneCommentaireProduit`, `CompteursProduit`, `OngletsTriProduits`, `lib/nombreCompact.ts`, skeletons, anglais, aide, page `/decouvrir/produits`, docs.
- Backend de la communauté : fait ensuite sur la même branche (compteurs en base, paramètre `tri`, réactions aux commentaires, signalement de commentaire). Détail dans `docs/chantiers/produits-publics/README.fr.md`.
- Question ouverte à Bourama : forcer les profils existants en public et retirer le réglage « profil public » ?
- Rappel : la page `/produits/[id]` n'existe pas dans l'appli native, donc ces interactions n'y sont pas atteignables tant que le point 1 de « Reste à faire » n'est pas réglé.

## 29/11/2026, étoiles (demande de Bourama)
- Demande : des étoiles directement sur la page produit, et refaire l'étoile de la bibliothèque (jugée trop petite et grise).
- Décision : style GitHub, une étoile par personne (un clic pour la mettre, un clic pour la retirer), le nombre affiche le total, pas de note de 1 à 5. Bouton avec bordure, étoile d'un côté et nombre dans une pastille séparée, sans le mot « Étoile ». Le même bouton partout.
- Fait : `components/BoutonEtoile.tsx` refait (couleurs du thème, plus d'orange en dur) ; il sert aussi aux dossiers et fichiers de la bibliothèque, aux comportements, aux programmes et à la page À propos, donc leur étoile change aussi. `components/produits/EtoileProduit.tsx` (page produit, à côté de Visiter) ; un visiteur sans compte qui clique est envoyé vers `/connexion`.
- Backend : type `produit` ajouté dans `core/etoiles_catalogue_public.py`, champs `etoiles_count` et `mon_etoile` dans la réponse des produits, migration `2026_11_29_produits_publics_etoiles.sql` (colonne `etoiles_count` et liste des types). Appliquée sur la production ET sur staging.
- Vérifié : tsc, build web, tests couleurs et natif, 39 tests backend. Non vérifié : parcours dans un navigateur en ligne.
- Non fait : étoiles dans la liste `/produits`, tri par étoiles.
- Doublon réglé le 30/11/2026 (décision de Bourama) : à la reprise de `travail-communaute` dans `main`, on garde l'étoile de la branche (`BoutonEtoileProduit`, posée par `BarreCommunauteProduit` sur la page produit). Le composant `EtoileProduit` de `main` est supprimé, ainsi que l'étoile posée dans le coin de chaque ligne de la liste : la liste affiche les compteurs (étoiles, commentaires, visites) au bout de la dernière ligne. Le composant partagé `BoutonEtoile` reste, il sert à la bibliothèque, aux comportements, aux programmes et à la page À propos.

## 30/11/2026, étoile dans la liste et en-tête (demande de Bourama)
- Remplacé le 30/11/2026 : l'étoile dans le coin de chaque ligne est retirée au profit des compteurs de la branche `travail-communaute` (voir « Doublon réglé » plus haut).
- Retiré : le fil d'Ariane « Classinus / Produits » en haut de la page produit.
## 30/11/2026, étoile à nu et « À propos » replié (demande de Bourama)
- Étoile : plus de cadre, de pastille ni de trait de séparation, seulement l'étoile et le nombre (`BoutonEtoile.tsx`, donc partout où il sert). Au clic elle change tout de suite, l'enregistrement se fait en arrière-plan ; si le serveur refuse, on revient à l'état d'avant (et un visiteur sans compte est envoyé vers `/connexion`). Un second clic pendant l'enregistrement est ignoré.
- « À propos » de la page produit : jamais en entier d'office, replié sur 4 lignes avec « Voir plus » / « Voir moins » (`MarkdownProduit.tsx`, dans le repli « Voir plus » de `DescriptionProduit.tsx`). Le texte complet reste dans la page pour Google ; le bouton n'apparaît que si le texte dépasse 4 lignes.

## 30/11/2026, skeleton de la page produit (demande de Bourama)
- `app/(app)/produits/[id]/loading.tsx` aligné sur la page réelle : plus de fil d'Ariane, « À propos » avec titre, 4 lignes et « Voir plus ». Le skeleton de la ligne de liste (`SkeletonLigneProduit`) était déjà à jour avec les compteurs.

## 30/11/2026, correctifs de l'audit de la fusion (demande de Bourama : tout dans `main`)
- Fait dans `main` : anglais manquant sur la page Découvrir des produits (titre, 7 questions, « Envoi... », messages d'image, libellé « Supprimer le produit »), bouton « Ouvrir Produits » revenu, étiquette « Produit » sur un signalement de produit, chemin « Perso puis Produits » dans les textes, deux entrées d'aide « Produits » au nom distinct.
- Les 7 questions de `/decouvrir/produits` vivent dans `lib/questionsDecouvrir.ts` (`QUESTIONS_PRODUITS`, `QUESTIONS_DECOUVRIR_PRODUITS`) : la page et `/llms.txt` lisent la même liste.
- Documentation : `docs/chantiers/produits-publics/` ajouté au sommaire de `docs/README.md` et `docs/README.fr.md`.
- Menu « Communauté » et « Perso » allumés ensemble : non reproduit. Sur `/perso/produits` seul « Perso » correspond, sur `/produits` seul « Communauté » (vérifié sur les vraies adresses du code, pas à l'écran). À revoir sur staging si Bourama le voit encore.
- Volontairement pas fait : liens Android vers `/produits` (la page n'existe pas dans l'appli native, l'ajouter au manifeste enverrait vers une page vide). Ce fichier de suivi reste en français seul, comme tous ceux du dossier « chantiers ».
- Côté staging : `next.config.mjs` vise encore `classinus-staging.up.railway.app` pour la publication OTA de test, alors que le staging tourne sur Render. À clarifier avec Bourama, non touché.
- Backend (même jour) : capture de site qui contrôle chaque redirection, republication bloquée après retrait par un administrateur, nettoyage des images orphelines, repli d'adresse publique vers `api.classinus.com`. Détail dans le suivi backend.


- ATTENTION doublon : la branche `travail-communaute` (autre session) a son propre `BoutonEtoileProduit`. Sur `main`, l'étoile existe déjà (`BoutonEtoile` partagé + `EtoileProduit`, backend et migration faits, `mon_etoile` inclus). À la fusion de `travail-communaute`, garder ces composants et supprimer le doublon, pour ne pas avoir deux étoiles ni deux compteurs.

## 30/11/2026, description en markdown (demande de Bourama)
- Demande : le champ de description longue du formulaire accepte et met en forme le markdown automatiquement, avec un mode code (coller et modifier) et un mode visuel avec boutons pour ceux qui ne codent pas.
- Décisions de Bourama : onglets Visuel et Markdown sur le même texte ; boutons gras, italique, lien, titre, liste à puces, liste numérotée, citation, code, plus ligne de séparation ; s'ouvre en Visuel ; uniquement la description longue ; travail sur `main` seulement.
- Fait sur `main` : éditeur (`components/produits/EditeurDescriptionProduit.tsx` et fichiers voisins), rendu serveur de la page produit (`MarkdownProduit.tsx`, dans le repli « Voir plus » de `DescriptionProduit.tsx`), texte du lien partagé sans signes markdown, anglais, aide, page Découvrir, docs. Voir `docs/chantiers/produits-publics/README.fr.md`.
- Vérifié : tsc, build web (variables Supabase factices), tests couleurs, composants natifs, i18n et `test:markdown-produit` (boutons, lien, texte simple, rendu sans HTML brut ni lien dangereux) ; aller-retour markdown de l'éditeur visuel testé hors navigateur (gras, listes imbriquées, tableau, séparateur). Non vérifié : clic réel dans un navigateur, mobile et natif.
- Point ouvert : le backend réduit les suites d'espaces (`_texte` dans `core/produits_publics.py`), ce qui aplatit les listes imbriquées et le code indenté. Correction à demander à Bourama (dépôt classinus-backend, non touché).
- Appli native : la page `/produits/[id]` n'y existe pas encore (point 1 de « Reste à faire »), donc le rendu n'y est pas atteignable ; le formulaire, lui, suit le même code.
