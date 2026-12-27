# Lecteur à côté du chat

[English version](LECTEUR_LATERAL.md) · **Version française**

Demande du 27 novembre 2026. Comme Claude, ChatGPT et Gemini, un fichier ouvert depuis la conversation pousse le chat vers la gauche et s'affiche à côté, pour continuer à discuter pendant qu'on lit.

## Comportement

- Un seul volet pour tous les contenus : PDF, livres numériques (EPUB, MOBI), Word, Excel, PowerPoint, texte, Markdown (vue formatée ou brute), code source, patchs Git (`.patch`, `.diff` : lignes ajoutées en vert, retirées en rouge) et fichiers de configuration (avec coloration et bouton Copier), notes de la bibliothèque, images, audio et vidéo.
- Cliquer sur un autre fichier remplace celui qui est déjà ouvert. Pas d'onglets.
- Sur ordinateur (fenêtre d'au moins 1024 px de large) : le volet est à droite du chat. Tirer la barre entre les deux l'élargit ou le rétrécit (les flèches du clavier marchent aussi, un double clic remet la largeur d'origine). La largeur choisie est mémorisée. Le chat ne descend jamais sous 340 px, le volet jamais sous 360 px.
- Le volet s'ouvre sous la ligne réservée du haut de la page du chat (voir [Ligne réservée du haut du chat plein écran](./LIGNE_CHAT_PLEIN_ECRAN.fr.md)) : il ne recouvre donc jamais la cloche des notifications ni les minuteurs, qui restent visibles et ne sont plus masqués tant que le lecteur est ouvert (28/11/2026).
- Le bouton à flèche vers la gauche (comme celui du chat collé) étire la même colonne vers la gauche sur toute la place disponible, en glissant, et sur la page du chat le chat s'efface en fondu : rien n'est remonté, le fichier ne se recharge pas. Le même bouton, flèche vers la droite, ramène le lecteur à sa largeur. Échap fait pareil. Pendant l'étirement la barre à tirer est retirée. Quand le lecteur prend la place de la page (chat collé), le plein écran reste un calque sur la fenêtre.
- Sur téléphone, ou dans une fenêtre de moins de 1024 px : le lecteur s'ouvre en plein écran avec une flèche de retour vers la conversation. Le bouton retour du téléphone le ferme.
- Images : les miniatures restent dans le chat, celle qu'on regarde est entourée d'un trait neutre (gris, pas de doré). Dans le volet, les flèches et une rangée de vignettes passent d'une image à l'autre de la même rangée ou galerie. Le balayage marche sur téléphone. Les images trouvées sur le web et écrites dans la réponse (`ImageMessage.tsx`, `GalerieImagesBulle.tsx`) et les images générées par Classinus (`FichierChip.tsx`) n'utilisent PAS le lecteur de droite : elles s'ouvrent toujours dans l'aperçu du centre (`VisionneuseImage.tsx`, plein écran sur téléphone). L'aperçu du centre se zoome (molette, pincement, double clic ou double toucher, touches + - 0 ; une image zoomée se déplace en la glissant, `useZoomImage.ts`) et ne tourne jamais sans fin : la flèche précédente s'arrête sur la première image, et un pas de plus depuis la dernière image refait défiler rapidement les images en sens inverse pour revenir au début. Les images regardées par le modèle (galeries des outils, comme les captures du navigateur) s'affichent plus petites que celles qu'il choisit de montrer dans sa réponse (option `petite` de `MosaiqueImages.tsx`). Les images trouvées s'affichent en mosaïque (`MosaiqueImages.tsx`) : une grande vignette à gauche, deux empilées à droite, avec un petit « +N » sur la dernière s'il y en a plus de trois ; un clic sur l'une d'elles ouvre l'aperçu avec toutes les images. Sous l'image, l'aperçu affiche d'abord la source (logo, nom du site, domaine parent, jamais l'adresse entière) puis le titre de l'image. Quand le modèle donne la page d'origine de l'image dans le titre Markdown, seul son domaine parent est affiché et un clic ouvre cette page ; sans page connue, le clic ouvre l'image elle-même (`detailsSource` dans `RangeeImagesContexte.ts`). Un lien d'image cassé n'est jamais affiché : pas de carte d'erreur, et il est sauté dans les flèches (`lib/imagesCassees.ts`).
- Le volet se ferme quand on change de conversation.
- La ligne « Ouvert à droite » apparaît sur la carte du fichier tant qu'il est affiché dans le volet.
- Les fichiers que tu joins toi-même s'ouvrent dans le volet avec le bon aperçu : le type est déduit du nom du fichier (`components/chat/typeMimePieceJointe.ts`). Avant, seul le PDF le faisait ; Word, Excel, Markdown, EPUB et code affichaient « Aperçu non disponible ».
- Avant l'envoi du message, ouvrir un Word, Excel ou PowerPoint envoie le fichier au serveur pour l'afficher ; cet envoi est réutilisé à l'envoi du message. Pas d'aperçu au delà de 10 Mo (Word, PowerPoint) ou 5 Mo (Excel), limites de la visionneuse Microsoft.

## Ouverture automatique

Demande du 28 novembre 2026. Quand une réponse se termine, le premier fichier qu'elle contient s'ouvre tout seul dans le volet, à la place de celui déjà ouvert.

- « Se termine » veut dire que la génération est finie et que le texte a fini de s'afficher. Cela ne se déclenche que pour une réponse arrivée en direct, jamais en ouvrant une ancienne conversation, ni pour une réponse que la personne a arrêtée.
- Premier fichier de la réponse : le premier dans l'ordre de lecture, parmi les documents, le code, les notes de la bibliothèque, l'audio et la vidéo. Les images ne s'ouvrent jamais toutes seules dans le volet (elles restent dans la réponse et s'ouvrent dans l'aperçu du centre). Les autres fichiers restent des cartes.
- Ordinateur seulement (deux colonnes, fenêtre d'au moins 1024 px). Sur téléphone, le volet cacherait la réponse qui vient d'arriver, donc rien ne s'ouvre tout seul.
- Seuls les fichiers de notre propre stockage s'ouvrent d'eux-mêmes (générés ou enregistrés ici). Un fichier hébergé ailleurs, ou une image d'illustration trouvée sur le web, reste une carte à cliquer : l'ouvrir demanderait le relais du serveur et parfois une connexion.
- Réglage : Paramètres > Préférences > « Ouverture automatique du lecteur ». Actif par défaut, mémorisé par appareil (`lib/lecteurLateral.ts`, `useOuvertureAuto`).

## Sur les autres pages (bibliothèque, etc.)

Demande du 28 novembre 2026. Sur les pages de l'app, le chat est collé à droite de la page (voir `docs/CHAT_LATERAL.fr.md`). Le lecteur y prend la place de la page, juste à gauche du chat : la page reste montée dessous, donc en fermant le lecteur on la retrouve exactement comme on l'avait laissée (dossier ouvert, défilement).

- Concerne les fichiers de la bibliothèque (perso, publique, dossiers) et les fichiers générés dans le chat collé. Les images, l'audio et la vidéo de la bibliothèque s'ouvrent aussi dans le lecteur.
- Quand le lecteur prend la place de la page (chat collé), une flèche de retour en haut à gauche ramène à la page ; en colonne à droite (chat fermé), la croix le ferme. Le menu « ... » de l'en-tête reprend les actions de la carte du fichier (Discuter avec l'IA, Partager, Ranger dans un dossier, etc.). Le plein écran marche comme dans le chat.
- Chat collé : la largeur du lecteur est celle de la page, on la règle en tirant la barre du chat. Chat fermé : on la règle en tirant la barre du lecteur.
- Le lecteur se ferme quand on change de page. Quand on change de conversation, il se ferme aussi, sauf pour un fichier de la bibliothèque.
- La cloche des notifications et les minuteurs sont masqués tant que le lecteur est ouvert sur ces pages (`MasquerSiLecteurOuvert.tsx`), parce que le lecteur recouvre toute la colonne de la page, en-tête compris. Sur la page du chat ils ne sont jamais masqués : le lecteur y s'ouvre sous la ligne réservée du haut.
- Chat fermé : le fichier s'ouvre à droite, en colonne qui pousse la page, au lieu de prendre toute la page. La page reste à gauche et on règle la largeur en tirant la barre du lecteur (les flèches du clavier et un double clic marchent aussi, la page garde au moins 320 px). Chat collé à droite : le lecteur reste à sa gauche, à la place de la page. Si la colonne de la page fait moins de 640 px, le lecteur prend toute la page comme avant.
- L'en-tête du lecteur a la même hauteur et le même trait du bas que l'en-tête des pages et celui du chat collé, pour que les trois lignes se prolongent.
- Téléphone, page de moins de 480 px de large, paramètres et abonnements : le lecteur n'est pas disponible, l'ancienne fenêtre centrée de la bibliothèque s'affiche comme avant.

## Où est le code

- `lib/lecteurLateral.ts` : la seule source de vérité (ce qui est ouvert, la largeur mémorisée, le seuil des deux colonnes). Tout ce qui veut ouvrir un fichier appelle `ouvrirDansLecteur()`. Elle renvoie `false` quand aucun volet n'est monté, et l'appelant garde alors son ancien comportement.
- `components/chat/VoletLecteur.tsx` : le lecteur lui-même (en-tête, menu d'actions, barre à tirer, étirement vers la gauche, plein écran quand il prend la place de la page, calque téléphone). Deux emplacements : à droite du chat, monté par `ChatSection.tsx` (la page du chat), ou à la place de la page (`emplacement="page"`), monté par `LecteurPage.tsx`.
- `components/chat/LecteurPage.tsx` : monte le lecteur sur les pages de l'app, dans la colonne de la page (`AppShell.tsx`). Il mesure cette colonne, ne se déclare disponible que si elle fait au moins 480 px, et ferme le lecteur quand on change de page (ou de conversation, sauf pour un fichier de la bibliothèque).
- `components/useFichierBibliothequeDansLecteur.tsx` : appelé par `VisionneuseBibliotheque.tsx`, il envoie le fichier de la bibliothèque dans le lecteur quand il est disponible. Tous les écrans de la bibliothèque (perso, publique, dossiers) passent par cette fenêtre, donc aucun n'a changé.
- `components/chat/ContenuFichierApercu.tsx` : choisit l'aperçu selon le type du fichier. Partagé par le volet et par la fenêtre des sources citées (`VisionneurPositionGlobal.tsx`).
- `components/chat/ContenuImagesLecteur.tsx` : le contenu image (zoom, vignettes, flèches).
- `components/chat/VisionneuseImage.tsx` et `components/chat/useZoomImage.ts` : l'aperçu d'image du centre (flèches sans boucle, retour rapide au début, zoom et déplacement).
- `components/chat/ContenuCode.tsx` : le contenu code source (même coloration que `FichierCode.tsx`).
- `lib/langagesCode.ts` : la liste unique des extensions de code et de texte technique, avec le langage de coloration de chacune.
- `lib/langagesEditeur.ts` : les langages de l'éditeur de code du Bureau (CodeMirror). Les langages sans paquet dédié (C#, Kotlin, Scala, Dart, Swift, Lua, R, PowerShell, Dockerfile, Makefile, patch, TOML, INI) passent par `@codemirror/legacy-modes`, JSX et TSX par le mode JavaScript avec JSX, Vue par `@codemirror/lang-vue`. `Dockerfile` et `Makefile` n'ont pas d'extension : l'éditeur les reconnaît par leur nom et les enregistre sous ce nom exact.
- `components/chat/CarteFichierLecteur.tsx` : la carte partagée par les fichiers, le code et les notes de la bibliothèque.
- `components/chat/contenuLecteurFichier.ts` : la règle unique « ce fichier s'ouvre dans le volet » (utilisée par la carte et par l'ouverture automatique).
- Points d'ouverture : `FichierChip.tsx` (fichiers), `FichierCode.tsx` (code), `NoteTexteChip.tsx` (notes de la bibliothèque), `ImageMessage.tsx`, `GalerieImagesBulle.tsx`, `BulleMessage.tsx` (pièces jointes) et `VisionneurPositionGlobal.tsx` (l'événement « Ouvrir à cet endroit » des sources citées).
- Ouverture automatique : `components/chat/premierContenuReponse.ts` (trouve le premier fichier d'une réponse), `components/chat/useOuvertureAutoReponse.ts` (se déclenche à la fin de la réponse, branché dans `ChatIA.tsx`).

## Ce qui n'a pas changé

Là où le lecteur n'est pas disponible (téléphone, page de moins de 480 px de large, chat flottant des paramètres et des abonnements), l'ancien comportement reste : le bloc dépliable dans le fil, la fenêtre d'image, la fenêtre média, la fenêtre des sources. Les fichiers en cours de jointure dans la barre de saisie s'ouvrent toujours dans leur propre fenêtre.

## Couches

Le calque du volet utilise `z-[160]`, sous la couche de l'agent (`lib/couchesAgent.ts`). Sur une page de l'app, le lecteur est un calque `z-[45]` posé sur la colonne de la page : au dessus des boutons fixés de la page (`z-40`), sous les fenêtres (`z-50` et plus). Le rail de la barre latérale (`AppSidebar.tsx`) est en `z-[46]` : déplié, il pousse le lecteur vers la droite, et ses menus (profil, réglages) passent au dessus. La colonne du chat collé (`CadreChatLateral.tsx`) est en `z-[47]` et ne coupe plus ce qui dépasse une fois en place : ses boutons, panneaux de réglages et menus passent au dessus du lecteur et de la page.

## Site publié par Classinus dans le volet

Quand Classinus publie une page avec l'action `publier_page` de son workspace, le lien est de la forme `/partage/<id>`. Ce lien s'ouvre dans le même volet que les fichiers (colonne à droite du chat sur ordinateur, plein écran sur téléphone), et non dans un nouvel onglet :

- `lib/partagesVisuels.ts` (`idPartageDepuisLien`) reconnaît un tel lien (adresse de l'appli ou du site public, chemin `/partage/<id>`). Tout autre lien reste un lien ordinaire.
- `components/chat/LienSitePublie.tsx` affiche le lien dans la réponse et l'ouvre par `ouvrirDansLecteur`. Il porte `data-lien-libre` pour que `GardienLiensSortants` ne le prenne pas pour un lien qui sort de l'appli. Là où le volet n'existe pas, il s'ouvre dans un nouvel onglet. L'ouverture automatique en fin de réponse (`premierContenuReponse.ts`) l'ouvre aussi tout seul.
- Le contenu est un nouveau genre `site` du lecteur (`lib/lecteurLateral.ts`, constructeur `components/chat/contenuLecteurSite.ts`). `ContenuSiteLecteur.tsx` lit le lien et l'affiche dans les mêmes composants que la page publique (`WidgetSandbox`, `DessinSvg`, `AnimationLecteur`, avec `partageable` à faux), donc dans l'iframe isolée.
- En-tête : « Copier le lien » et « Partager » (partage natif, sinon copie) toujours visibles, y compris sur téléphone. Le menu « ... » (`useActionsSiteLecteur.tsx`) contient « Actualiser », « Ouvrir dans le navigateur » et « Arrêter le partage ». L'étirement vers la gauche et le plein écran sont ceux des autres contenus.
- « Arrêter le partage » appelle `DELETE /api/partages-visuels/<id>`. Le serveur répond 404 à quelqu'un qui n'est pas le propriétaire : le volet l'explique par un message, sans rien fermer.
- Textes en français et en anglais dans `lib/textesLecteurSite.ts`.
- Chargement (18/12/2026) : tant que le lien est lu, ni le volet (`ContenuSiteLecteur.tsx`) ni la page publique `/partage/<id>` (`PagePartageVisuel.tsx`) ne dessinent de squelette ni d'en-tête Classinus avant le site : seulement un fond de la couleur du thème. Une fois le site monté, son iframe (`SitePublie.tsx`) apparaît en fondu après son chargement, avec un repli à 2,5 s pour qu'un site ne reste jamais invisible.
- Fichiers partagés (19/12/2026) : le lien d'un fichier partagé (document, tableur, présentation, PDF, image) ouvre directement le lecteur en plein écran (`LecteurFichierPartage.tsx`), sans page autour ni pied de page. Il garde les boutons propres au lecteur (zoom et « Ouvrir avec » des aperçus Office, Formaté, Brut, Copier) et reçoit ceux des écrans de partage (Télécharger, Ouvrir Classinus).
- Thème : Classinus ne donne pas son thème au site. Le site suit le thème de l'appareil du visiteur et porte son propre bouton clair/sombre (méthode de design côté serveur, `skills_plateforme/conception-interface`).

## Les pages web ne s'ouvrent plus dans le lecteur

Une source web (puce de source, citation) s'ouvrait dans le volet, surtout sur téléphone où il est en plein écran. `estPageWeb` (`lib/liensSortants.ts`) reconnaît une page de site : adresse http(s) d'une autre origine, sans type MIME, sans repère de page ou de minute, sans extension de fichier. `VisionneurPositionGlobal` l'envoie alors dans la fenêtre d'aperçu des sites, comme tout lien cliqué. Les fichiers de bibliothèque, qui portent toujours leur type MIME, restent dans le lecteur.

## Couleurs d'une présentation (27 décembre 2026)

Sous l'en-tête, une ligne apparaît pour une version au choix : « Choisir celle-ci », puis les pastilles de couleurs et, pour une longue présentation, « Continuer » (`components/chat/BarreCouleurs.tsx`). Un fichier n'est fabriqué qu'au toucher d'une pastille. La couleur retenue est gardée sur l'appareil : la carte, le téléchargement et le partage la suivent.

Les outils secondaires de l'en-tête passent dans le menu « ⋯ » quand le lecteur fait moins de 48rem, pour que le titre et Fermer restent visibles. Contrôle : `npm run test:couleurs-presentation`.
