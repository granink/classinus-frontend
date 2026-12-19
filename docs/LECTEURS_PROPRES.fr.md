# Lecteurs de Classinus : aperçus Office et lecteurs audio et vidéo

[English version](LECTEURS_PROPRES.md) · **Version française**

Demande de Bourama du 5 décembre 2026 : tous les lecteurs que Classinus affiche doivent être dessinés par Classinus, pas empruntés au navigateur ou à une autre entreprise. Ce document décrit la phase 1. Le lecteur YouTube et le lecteur PDF restent tels quels, volontairement.

## Ce qui a changé

- **Word, Excel, PowerPoint** (`.docx`, `.xlsx`, `.pptx`) ne passent plus par le lecteur en ligne de Microsoft. Ils sont lus dans le navigateur et dessinés par Classinus :
  - Word : `docx-preview` reconstruit les pages (`components/lecteurs/office/ApercuWord.tsx`).
  - Excel : `exceljs` lit le classeur, Classinus dessine le tableau avec lettres de colonnes, numéros de lignes, largeurs, cellules fusionnées, gras, couleurs, alignement, formats de nombres et de dates, et onglets de feuilles en bas. Les lignes apparaissent par paquets de 200 (`ApercuExcel.tsx`).
  - Graphiques Excel : `exceljs` ne sait pas les lire, donc Classinus les lit lui même dans le fichier du classeur (`lib/lecteurs/graphiquesExcel/`) et les dessine avec `recharts` à leur place exacte sur la feuille (`CalqueGraphiquesExcel.tsx`, `GraphiqueExcel.tsx`, `TraceursGraphiqueExcel.tsx`). Colonnes, barres, lignes, aires, camembert, anneau, nuage de points et radar sont dessinés, et plusieurs types peuvent être mélangés dans un même graphique. Les valeurs viennent des cellules visées par le graphique, ou des valeurs gardées dans le fichier. Un graphique d'un autre type, ou sans aucune valeur enregistrée, affiche un message clair au lieu d'un cadre vide. Les fichiers écrits par openpyxl (l'exécuteur de code) écrivent leurs dessins sans le préfixe `xdr:` que `exceljs` attend, ce qui rendait tout le fichier illisible ; `normaliserDessins.ts` ajoute le préfixe et ne retire rien du fichier. Test : `npm run test:graphiques-excel`.
  - Formules Excel : un classeur écrit par openpyxl n'enregistre pas le résultat de ses formules, et `exceljs` ne les calcule pas : ces cellules (et les graphiques qui les lisent) peuvent donc apparaître vides tant que le fichier n'est pas ouvert dans Excel.
  - PowerPoint : `pptx-preview` dessine les diapositives une fois, une seule est visible à la fois (`ApercuPowerPoint.tsx`), avec une colonne de miniatures à côté comme dans PowerPoint. La mise en page suit la largeur du lecteur lui même : colonne à gauche réglable en tirant son bord (640 px et plus), colonne étroite (400 à 640 px), ou bande de miniatures sous la diapositive (moins de 400 px, téléphone). La colonne ou la bande se replie. Les miniatures sont des copies réduites des diapositives déjà dessinées, faites seulement quand elles approchent de l'écran (`MiniaturesPowerPoint.tsx`). Navigation : précédente et suivante avec la position (`BarreNavigationDiapositives.tsx`), flèches gauche et droite, Page précédente et suivante, Début et Fin. Le zoom minimal est plus bas que pour Word et Excel (20 %) pour qu'une diapositive tienne en largeur dans un volet très étroit.
  - Chaque aperçu a des outils (zoom, ajustement à la largeur, « Ouvrir avec ») dans `BarreApercuOffice.tsx`. Le premier affichage s'ajuste à la largeur du volet, y compris sur téléphone. Dans le fil du chat et la bibliothèque, ils forment une barre au dessus de l'aperçu. Dans le lecteur à côté du chat, qui a déjà un en-tête fixe, ils sont posés directement dans cet en-tête par un portail (`ContexteEnteteLecteur.tsx`) : il n'y a jamais de seconde barre.
  - Gestes de zoom (`useZoomOffice.ts`) : Ctrl + molette (ou pincement du pavé tactile) sur ordinateur, pincement à deux doigts et double toucher sur téléphone (le double toucher revient à l'ajustement, ou zoome autour du point touché). Le point sous le curseur ou sous les doigts reste en place. Déplacer une page zoomée, c'est le défilement natif du volet. Word coupe le double toucher (`doubleToucher: false`), car il y sélectionne un mot. Le zoom maximum est de 400 %.
  - Les images ouvertes dans le lecteur ou le volet du chat utilisent le même zoom que la visionneuse d'images du chat (`components/chat/useZoomImage.ts`, option `dansPage`) : Ctrl + molette, pincement, double clic ou double toucher, puis glisser. La molette seule continue de faire défiler la page.
- **Bouton « Ouvrir avec »** avec le vrai logo de Word, Excel ou PowerPoint, et une icône neutre pour LibreOffice (`components/lecteurs/BoutonOuvrirAvec.tsx`). Son texte (« Ouvrir avec Word ») reste toujours visible, y compris dans l'en-tête du lecteur. Il utilise le schéma de lien officiel d'Office (`ms-word:ofe|u|`, `ms-excel:ofe|u|`, `ms-powerpoint:ofe|u|`) et, pour LibreOffice, `vnd.libreoffice.command:ofe|u|` (LibreOffice 5.3 et suivants ; certains systèmes, macOS surtout, ne transmettent pas toujours le lien à l'application). Le navigateur ne dit jamais si l'application s'est ouverte : si la page ne perd pas le focus dans la seconde et demie, une petite bulle invite à installer l'application ou à télécharger le fichier. Les applications sont listées dans `lib/lecteurs/editeursExternes.ts` uniquement : en ajouter une revient à ajouter une entrée à cet endroit. Aujourd'hui : Word (`.doc`, `.docx`, `.rtf`), Excel (`.xls`, `.xlsx`, `.csv`, `.tsv`), PowerPoint (`.ppt`, `.pptx`) et LibreOffice (`.odt`, `.ods`, `.odp`). L'aperçu CSV place le bouton avec `components/lecteurs/OuvrirAvecApercu.tsx`.
- **Lecteurs audio et vidéo** dessinés par Classinus (`components/lecteurs/media/`) : gros bouton lecture, barre de progression avec partie chargée, durée au survol et glissement, recul et avance de 10 secondes, menu de vitesse (de 0,5× à 2×), volume (le curseur n'apparaît que sur grand écran), plein écran, image dans l'image sur la vidéo. Sur la vidéo, les boutons sont posés sur l'image et se retirent seuls pendant la lecture ; un clic met en pause, un double clic au centre bascule le plein écran, un double toucher sur un côté saute de 10 secondes. Clavier : espace ou K, J et L, flèches, M, F. Le navigateur décode toujours le son et l'image.
- Utilisés dans les liens du chat (`components/chat/LecteurMedia.tsx`), la visionneuse de la bibliothèque (`components/VisionneuseBibliotheque.tsx`) et l'audio des sources citées (`components/chat/ContenuFichierApercu.tsx`).

## Boutons de l'en-tête du lecteur

L'en-tête du lecteur (`components/chat/VoletLecteur.tsx`) porte, de gauche à droite : les outils de l'aperçu ouvert, le téléchargement, le menu d'actions, la flèche d'étirement vers la gauche (qui devient une flèche vers la droite pour ramener la colonne), la flèche vers le haut (plein écran : le contenu remplit toute la fenêtre sans se recharger (la même colonne est posée en position fixe sur toute la fenêtre, le défilement et le zoom restent), la flèche devient une flèche vers le bas, Échap ou le bouton retour la ramène) et la croix. Sur téléphone, le lecteur est déjà en plein écran : seule la flèche de retour existe.

Trop de boutons alignés se serreraient ou sortiraient du cadre : l'en-tête les répartit (19/12/2026). Les essentiels restent toujours visibles : étirement, plein écran, partage, téléchargement, actions, fermeture. Les outils secondaires (zoom, « Ouvrir avec », Formaté, Brut, Copier) sont dans la rangée quand le lecteur est large (`@[34rem]`, la largeur du lecteur lui même, pas celle de l'écran) et passent dans un menu « ⋯ » quand il est étroit. Sur téléphone, les essentiels forment une barre fixe en bas de l'écran, et « ⋯ » ouvre une feuille qui monte au dessus d'elle (`barreBas` dans `VoletLecteur.tsx`). La page publique d'un fichier partagé (`components/partage/LecteurFichierPartage.tsx`) suit la même règle. La barre fixe ne peut pas vivre dans l'en-tête, car un élément de requête de conteneur enferme les éléments fixes.

## Comment le fichier est reconnu

`components/lecteurs/office/ApercuOffice.tsx` télécharge le fichier une seule fois (3 essais, comme les autres lecteurs), puis `lib/lecteurs/detecterFormatOffice.ts` lit ses octets : une archive ZIP qui contient `word/document.xml`, `xl/workbook.xml` ou `ppt/presentation.xml` est un fichier Word, Excel ou PowerPoint ; la signature `D0CF11E0` est un ancien fichier binaire. Le nom et le type MIME ne servent que d'indice. Au dessus de 40 Mo, ou si le fichier est illisible, une carte de Classinus propose de réessayer ou de télécharger.

## Anciens formats : conversion par le serveur

Les `.doc`, `.xls` et `.ppt` (d'avant 2007) ne peuvent être dessinés par aucune bibliothèque dans le navigateur. `ApercuOffice.tsx` envoie donc les octets au serveur (`POST /api/lecteurs/convertir-office`, `lib/lecteurs/convertirSurServeur.ts`), qui les convertit avec LibreOffice (`core/conversion_office.py` du backend) en `.docx`, `.xlsx` ou `.pptx`. Le résultat est montré par le même aperçu que les fichiers modernes, avec le même en-tête. Le fichier converti est gardé en mémoire pour la session : rouvrir le même fichier ne reconvertit pas.

Si la conversion n'est pas possible (personne non connectée, serveur occupé, fichier abîmé, fichier de plus de 25 Mo), l'ancien aperçu par le lecteur en ligne de Microsoft (`ApercuOfficeAncien.tsx`) reste en secours. Le bouton « Ouvrir avec » ouvre toujours le fichier d'origine.

## Textes

Tous les textes sont dans `lib/lecteurs/textesLecteurs.ts`, en français et en anglais.

## Autres formats (17 décembre 2026)

`lib/lecteurs/formatsEtendus.ts` est la seule liste de ces formats ; les cartes du chat, le lecteur à côté du chat et la bibliothèque s'en servent. Les aperçus sont dans `components/lecteurs/etendus/`, chargés à la demande.

| Format | Comment |
| --- | --- |
| `.odt`, `.ods`, `.odp`, `.rtf` | Convertis par le serveur, puis montrés par les aperçus Office |
| `.csv`, `.tsv` | Tableau, par paquets de 200 lignes |
| `.zip`, `.7z`, `.rar`, `.tar`, `.gz`, `.bz2`, `.xz` | Parcours des dossiers avec libarchive dans le navigateur (`public/libarchive/`, à recopier depuis `node_modules` quand la version change) |
| `.glb`, `.gltf` (autonome), `.stl`, `.obj` | three.js, à tourner et zoomer |
| `.tex` | PDF compilé par le serveur, ou le code si la compilation n'aboutit pas |
| `.djvu` | PDF préparé par le serveur |
| `.heic`, `.heif`, `.tif`, `.tiff` | Décodés dans le navigateur |
| `.mov`, `.mkv`, `.3gp` | Lus par le navigateur ; converti en `.mp4` par le serveur seulement s'il n'y arrive pas |
| `.avif` | Affiché directement par le navigateur |

Sur le serveur, LibreOffice tourne enfermé (`core/bac_a_sable.py` du backend) : un fichier piégé ne peut pas lire les fichiers du serveur.

## Modifier un passage d'un document Word ou PowerPoint (18 décembre 2026, PowerPoint le 19 décembre 2026)

Dans l'aperçu d'un document Word ou d'une présentation PowerPoint créés par Classinus, la personne sélectionne un passage : une petite barre propose **Plus court**, **Plus simple**, **Plus formel**, **Demander à Classinus** et **Corriger à la main**. Elle voit le texte avant et après, puis accepte ou annule. Accepter enregistre une **nouvelle copie** du document (l'ancienne reste intacte) et l'aperçu s'ouvre sur cette copie.

- **Le modèle qui réécrit est celui que la personne a choisi dans le chat**, avec l'effort qu'elle a réglé (`modeleActifProchainMessage` et `lireReglagesProchainMessage`). Le code n'impose jamais un modèle. Le serveur revalide l'effort pour ce modèle.
- **Demander à Classinus** : la personne écrit elle-même ce qu'elle veut changer dans le passage (par exemple « ajoute un exemple chiffré »), le modèle de son choix l'applique, et elle voit le texte avant et après comme pour les autres boutons. « Modifier ma demande » ramène au champ avec son texte, « Autre version » relance la même demande. Sur PC, Entrée envoie et Maj+Entrée passe à la ligne ; sur téléphone, Entrée passe à la ligne et le bouton Envoyer envoie (`lib/toucheEntreeEnvoi.ts`). La demande part avec `action` égale à `libre` et le champ `consigne` ; sa taille maximale est réglée côté serveur (`REECRITURE_CONSIGNE_TROP_LONGUE`).
- **Une indication explique par où commencer** (`components/lecteurs/office/IndiceModification.tsx`) : une petite mention en bas de l'aperçu, « Sélectionnez un passage du texte pour le modifier... ». Elle apparaît à chaque ouverture d'un document modifiable et disparaît dès qu'un passage est sélectionné ou qu'on la ferme, pour cette ouverture seulement (rien n'est retenu dans le navigateur).
- **Seuls les documents Word et PowerPoint créés par Classinus** (adresse en `documents/<id>.docx` ou `documents/<id>.pptx`) proposent la barre, parce que le serveur doit pouvoir les relire et en enregistrer une copie. La règle est dans `lib/lecteurs/documentModifiable.ts`, testée par `npm run test:reecriture-passage`.
- **PowerPoint** : la même barre (`BarreReecriture`) s'applique au texte des diapositives (`components/lecteurs/office/ApercuPowerPoint.tsx`). Le passage choisi doit tenir dans un seul paragraphe d'une même diapositive (titre, zone de texte, case d'un tableau) et être unique dans toute la présentation. Les puces et les numéros sont dessinés par l'aperçu comme du texte : `lib/lecteurs/pucesDiapositive.ts` les rend non sélectionnables, pour qu'une ligne entière sélectionnée soit retrouvée dans le fichier. Comme pour Word, le double toucher ne zoome plus sur téléphone dans une présentation modifiable (il sélectionne un mot).
- **Le passage doit être unique et tenir dans un seul paragraphe.** Sinon le serveur répond par une erreur typée (`REECRITURE_PASSAGE_AMBIGU`, `REECRITURE_PASSAGE_INTROUVABLE`, `REECRITURE_PASSAGE_AVEC_FORMULE`) qui dit à la personne quoi faire. Rien n'est jamais remplacé au hasard.
- **Placement** : la barre passe par `FlottantAncre`, ancrée sur un repère invisible posé sur la sélection, de préférence sous elle (sur téléphone, le menu natif s'affiche au dessus).
- Fichiers : `components/lecteurs/office/BarreReecriture.tsx`, `lib/lecteurs/reecriturePassage.ts` (appels), `lib/lecteurs/documentModifiable.ts` (règles pures). `ApercuOffice` garde l'adresse courante : après une modification, le téléchargement et « Ouvrir avec » portent sur la copie.
- Côté serveur : `docs/EDITION_APERCU_WORD.fr.md` du dépôt backend. Les codes d'erreur `REECRITURE_*` sont dans `lib/erreurs.ts` et `core/erreurs.py`, à garder synchronisés.

## Icônes des cartes du chat

Chaque format ajouté le 17 décembre 2026 a sa propre icône sur sa carte du chat (`EXTENSIONS_FICHIER` dans `components/chat/FichierChip.tsx`), toujours une icône simple au trait, de la couleur du texte, jamais colorée : tableau pour le CSV, un second tableau pour le TSV, document texte pour `.odt`, feuille pour `.ods`, projecteur pour `.odp`, parchemin pour le RTF, boîte d'archive pour `.7z`, `.rar`, `.tar`, `.gz`, `.tgz`, `.bz2` et `.xz` (le ZIP garde la sienne), cube pour le STL, cubes empilés pour le glTF, colis pour l'OBJ, sigma pour le LaTeX, texte scanné pour le DjVu, diaphragme pour le HEIC et le HEIF, cadre de scanner pour le TIFF.

## Page de partage d'un fichier

La page de partage d'un fichier de la bibliothèque perso (`components/ConsultationFichierBibliothequePerso.tsx`) n'affichait un aperçu que pour les PDF. Elle montre maintenant le même aperçu que le chat et la bibliothèque pour tous les types (`components/ApercuFichierPartage.tsx`, chargé à la demande et jamais côté serveur). Un type sans aperçu garde son bouton Télécharger, sans cadre vide. La page publique d'un fichier (`components/PagePubliqueBibliotheque.tsx`) reste volontairement une page rendue côté serveur avec un bouton « Ouvrir dans Classinus ».

## Lecteur YouTube : chargement et page relais (19 décembre 2026)

Signalement de Bourama : les vidéos YouTube se chargeaient lentement ou pas du tout, partout. Le lecteur reste celui de YouTube, mais la façon de le démarrer a changé.

- **Pourquoi ça échouait.** YouTube exige que tout lecteur intégré identifie la page par l'en-tête `Referer`, et affiche l'erreur 153 sinon. Trois endroits n'en envoyaient pas : les sites et les widgets de Classinus (iframe isolée en `srcdoc`, sans origine), et l'appli Android et iOS (`https://localhost`). L'appli PC avait été corrigée plus tôt dans `electron/refererYoutube.ts`.
- **La page relais.** `public/lecteur-youtube.html` est une toute petite page sur le vrai domaine (`https://classinus.com`). Elle intègre le lecteur YouTube avec le bon `Referer`, affiche un indicateur de chargement et propose « Ouvrir sur YouTube » au bout de 8 secondes. Elle n'accepte qu'un identifiant de vidéo valide (11 caractères) et une courte liste de réglages du lecteur. Ses en-têtes (`vercel.json`) permettent de l'intégrer partout (aucun `frame-ancestors` : `frame-ancestors *` ne couvre pas l'origine opaque d'une iframe isolée de site, et Chrome affiche alors « classinus.com refuse la connexion ») ; toutes les autres pages gardent `X-Frame-Options: SAMEORIGIN`.
- **Sites et widgets.** `preparerDocumentSite` (`lib/scriptRouteurSite.ts`) et `WidgetSandbox.tsx` remplacent chaque iframe YouTube par la page relais (`relayerYoutubeDansHtml` dans `lib/lecteurYoutube.ts`). Un petit script réécrit aussi les iframes créées plus tard par le site. L'auteur d'un site n'a rien de spécial à faire.
- **Chat.** `components/chat/LecteurYoutubeCadre.tsx` est l'unique cadre du lecteur, utilisé par les liens collés (`LinkPreview.tsx`) et les vidéos trouvées (`CartesVideosBulle.tsx`). Il affiche un indicateur de chargement et le lien « Ouvrir sur YouTube ». Dans l'appli Android et iOS, il passe par la page relais ; sur le web et dans l'appli PC, il reste direct.
- **Rapidité.** `app/layout.tsx` ouvre les connexions vers `youtube.com`, `i.ytimg.com` et `img.youtube.com` dès l'arrivée sur la page (`preconnect`).
- Tests : `npm run test:relais-youtube` et `npm run test:lecteur-youtube`.
