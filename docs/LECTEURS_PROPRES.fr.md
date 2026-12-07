# Lecteurs de Classinus : aperçus Office et lecteurs audio et vidéo

[English version](LECTEURS_PROPRES.md) · **Version française**

Demande de Bourama du 5 décembre 2026 : tous les lecteurs que Classinus affiche doivent être dessinés par Classinus, pas empruntés au navigateur ou à une autre entreprise. Ce document décrit la phase 1. Le lecteur YouTube et le lecteur PDF restent tels quels, volontairement.

## Ce qui a changé

- **Word, Excel, PowerPoint** (`.docx`, `.xlsx`, `.pptx`) ne passent plus par le lecteur en ligne de Microsoft. Ils sont lus dans le navigateur et dessinés par Classinus :
  - Word : `docx-preview` reconstruit les pages (`components/lecteurs/office/ApercuWord.tsx`).
  - Excel : `exceljs` lit le classeur, Classinus dessine le tableau avec lettres de colonnes, numéros de lignes, largeurs, cellules fusionnées, gras, couleurs, alignement, formats de nombres et de dates, et onglets de feuilles en bas. Les lignes apparaissent par paquets de 200 (`ApercuExcel.tsx`).
  - PowerPoint : `pptx-preview` reconstruit les diapositives les unes sous les autres (`ApercuPowerPoint.tsx`).
  - Chaque aperçu a une barre d'outils avec zoom et bouton d'ajustement à la largeur (`BarreApercuOffice.tsx`). Le premier affichage s'ajuste à la largeur du volet, y compris sur téléphone.
- **Bouton « Ouvrir avec »** avec le vrai logo de Word, Excel ou PowerPoint (`components/lecteurs/BoutonOuvrirAvec.tsx`). Il utilise le schéma de lien officiel d'Office (`ms-word:ofe|u|`, `ms-excel:ofe|u|`, `ms-powerpoint:ofe|u|`). Le navigateur ne dit jamais si l'application s'est ouverte : si la page ne perd pas le focus dans la seconde et demie, une petite bulle invite à installer l'application ou à télécharger le fichier. Les applications sont listées dans `lib/lecteurs/editeursExternes.ts` uniquement : en ajouter une (LibreOffice pour OpenDocument, en phase 2) revient à ajouter une entrée à cet endroit.
- **Lecteurs audio et vidéo** dessinés par Classinus (`components/lecteurs/media/`) : gros bouton lecture, barre de progression avec partie chargée, durée au survol et glissement, recul et avance de 10 secondes, menu de vitesse (de 0,5× à 2×), volume (le curseur n'apparaît que sur grand écran), plein écran, image dans l'image sur la vidéo. Sur la vidéo, les boutons sont posés sur l'image et se retirent seuls pendant la lecture ; un clic met en pause, un double clic au centre bascule le plein écran, un double toucher sur un côté saute de 10 secondes. Clavier : espace ou K, J et L, flèches, M, F. Le navigateur décode toujours le son et l'image.
- Utilisés dans les liens du chat (`components/chat/LecteurMedia.tsx`), la visionneuse de la bibliothèque (`components/VisionneuseBibliotheque.tsx`) et l'audio des sources citées (`components/chat/ContenuFichierApercu.tsx`).

## Comment le fichier est reconnu

`components/lecteurs/office/ApercuOffice.tsx` télécharge le fichier une seule fois (3 essais, comme les autres lecteurs), puis `lib/lecteurs/detecterFormatOffice.ts` lit ses octets : une archive ZIP qui contient `word/document.xml`, `xl/workbook.xml` ou `ppt/presentation.xml` est un fichier Word, Excel ou PowerPoint ; la signature `D0CF11E0` est un ancien fichier binaire. Le nom et le type MIME ne servent que d'indice. Au dessus de 40 Mo, ou si le fichier est illisible, une carte de Classinus propose de réessayer ou de télécharger.

## Limite connue : les anciens formats

Les `.doc`, `.xls` et `.ppt` (d'avant 2007) ne peuvent être dessinés par aucune bibliothèque dans le navigateur. Ils passent encore par le lecteur en ligne de Microsoft, dans `ApercuOfficeAncien.tsx`, le seul endroit qui l'utilise encore. Il doit disparaître quand une conversion côté serveur existera. Le bouton « Ouvrir avec » fonctionne aussi pour eux.

## Textes

Tous les textes sont dans `lib/lecteurs/textesLecteurs.ts`, en français et en anglais.
