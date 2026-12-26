# Classinus readers: Office previews and audio / video players

[English version] · [Français](LECTEURS_PROPRES.fr.md)

Bourama's request of 5 December 2026: every reader Classinus shows must be drawn by Classinus, not borrowed from the browser or from another company. This document covers phase 1. The YouTube player and the PDF reader are left as they are, on purpose (the YouTube loading was later fixed, see the last section).

## What changed

- **Word, Excel, PowerPoint** (`.docx`, `.xlsx`, `.pptx`) no longer go through Microsoft's online viewer. They are read in the browser and drawn by Classinus:
  - Word: `docx-preview` rebuilds the pages (`components/lecteurs/office/ApercuWord.tsx`).
  - Excel: `exceljs` reads the workbook, Classinus draws the table with column letters, row numbers, widths, merged cells, bold, colours, alignment, number and date formats, and sheet tabs at the bottom. Rows appear 200 at a time (`ApercuExcel.tsx`). The sheet stays white with dark text even in the dark theme (`.dj-feuille` in `app/globals.css`), and follows the vertical alignment, borders and gridlines of the file (`lib/lecteurs/styleCellulesExcel.ts`). Test: `npm run test:style-excel`.
  - Excel charts: `exceljs` cannot read them, so Classinus reads the charts itself from the workbook file (`lib/lecteurs/graphiquesExcel/`) and draws them with `recharts` at their exact place on the sheet (`CalqueGraphiquesExcel.tsx`, `GraphiqueExcel.tsx`, `TraceursGraphiqueExcel.tsx`). Column, bar, line, area, pie, doughnut, scatter and radar charts are drawn, and several types can be mixed in one chart. The values come from the cells the chart points to, or from the values saved in the file. A chart of another type, or without any saved value, shows a clear message instead of an empty frame. Files written by openpyxl (the code runner) write their drawings without the `xdr:` prefix that `exceljs` expects, which used to make the whole file unreadable; `normaliserDessins.ts` adds the prefix and removes nothing from the file. Test: `npm run test:graphiques-excel`.
  - Excel formulas: a workbook written by openpyxl does not save the result of its formulas, and `exceljs` does not calculate them, so those cells (and the charts that read them) can appear empty until the file is opened in Excel.
  - PowerPoint: `pptx-preview` draws the slides once and only one is visible at a time (`ApercuPowerPoint.tsx`), with a thumbnails column beside it like PowerPoint. The layout follows the width of the reader itself: a left column you can resize by dragging its edge (640 px and up), a narrow column (400 to 640 px), or a row of thumbnails under the slide that scrolls left and right (under 400 px, or a phone held upright). The column or row collapses. The button in the bottom bar, labelled “Present”, opens full screen reading mode. Thumbnails are reduced copies of the slides already drawn, made only when they come near the screen (`MiniaturesPowerPoint.tsx`). Navigation: previous and next with the position (`BarreNavigationDiapositives.tsx`), left and right arrows, Page Up and Page Down, Home and End. The minimum zoom is lower than for Word and Excel (20%) so a slide fits the width of a very narrow pane.
  - Every preview has tools (zoom, fit to width, "Open with") in `BarreApercuOffice.tsx`. The first display fits the width of the pane, also on a phone. In the chat thread and the library they form a bar above the preview. In the reader next to the chat, which already has a fixed header, they are placed directly in that header through a portal (`ContexteEnteteLecteur.tsx`): there is never a second bar.
  - Zoom gestures (`useZoomOffice.ts`): Ctrl + wheel (or trackpad pinch) on a computer, two finger pinch and double tap on a phone (double tap goes back to the fit, or zooms around the tapped point). The point under the cursor or the fingers stays in place. Moving a zoomed page is the native scroll of the pane. Word turns the double tap off (`doubleToucher: false`), because it selects a word there. The maximum zoom is 400 %.
  - Images opened in the reader or the chat panel use the same zoom as the chat image viewer (`components/chat/useZoomImage.ts`, option `dansPage`): Ctrl + wheel, pinch, double click or double tap, then drag. The wheel alone keeps scrolling the page.
- **Open with** button with the real Word, Excel or PowerPoint logo, and a plain icon for LibreOffice (`components/lecteurs/BoutonOuvrirAvec.tsx`). Its text ("Open with Word") is always visible, also in the reader header. It uses the official Office link scheme (`ms-word:ofe|u|`, `ms-excel:ofe|u|`, `ms-powerpoint:ofe|u|`) and, for LibreOffice, `vnd.libreoffice.command:ofe|u|` (LibreOffice 5.3 and later; some systems, macOS mostly, do not always hand the link to the app). The browser never says whether the app opened, so if the page does not lose focus within 1.5 seconds, a small bubble tells the person to install the app or download the file. Applications are listed in `lib/lecteurs/editeursExternes.ts` only: adding one means adding one entry there. Today: Word (`.doc`, `.docx`, `.rtf`), Excel (`.xls`, `.xlsx`, `.csv`, `.tsv`), PowerPoint (`.ppt`, `.pptx`) and LibreOffice (`.odt`, `.ods`, `.odp`). The CSV preview places the button with `components/lecteurs/OuvrirAvecApercu.tsx`.
- **Audio and video players** are drawn by Classinus (`components/lecteurs/media/`): big play button, progress bar with loaded part, hover time and drag, back and forward 10 seconds, speed menu (0.5x to 2x), volume (the slider only appears on wide screens), full screen, picture in picture on video. On video the controls sit on the image and hide by themselves during playback; a click pauses, a double click in the centre toggles full screen, a double tap on a side jumps 10 seconds. Keyboard: space or K, J and L, arrows, M, F. The browser still decodes the sound and picture.
- Used in the chat links (`components/chat/LecteurMedia.tsx`), the library viewer (`components/VisionneuseBibliotheque.tsx`) and the audio of cited sources (`components/chat/ContenuFichierApercu.tsx`).

## Buttons of the reader header

The reader header (`components/chat/VoletLecteur.tsx`) holds, from left to right: the tools of the open preview, download, the actions menu, the stretch arrow pointing left (it turns to point right to bring the column back), the up arrow (full screen: the content fills the whole window without reloading (the same column is simply set to fixed position over the whole window, scroll and zoom stay), the arrow turns to point down, Escape or the back button brings it back) and the cross. On a phone the reader is already full screen: only the back arrow exists.

Too many buttons in a row would squeeze or leave the frame, so the header splits them (19/12/2026). The essentials always stay visible: stretch, full screen, share, download, actions, close. The secondary tools (zoom, "Open with", Formatted, Raw, Copy) sit in the row when the reader is wide (`@[34rem]`, the width of the reader itself, not of the screen) and go into a "⋯" menu when it is narrow. On a phone the essentials form a fixed bar at the bottom of the screen, and "⋯" opens a sheet rising above it (`barreBas` in `VoletLecteur.tsx`). The public page of a shared file (`components/partage/LecteurFichierPartage.tsx`) follows the same rule. The fixed bar cannot live inside the header, because a container query element encloses fixed elements.

## How the file is recognised

`components/lecteurs/office/ApercuOffice.tsx` downloads the file once (3 tries, like the other readers), then `lib/lecteurs/detecterFormatOffice.ts` reads its bytes: a ZIP with `word/document.xml`, `xl/workbook.xml` or `ppt/presentation.xml` is a Word, Excel or PowerPoint file; the signature `D0CF11E0` is an old binary file. The name and MIME type are only a hint. Over 40 MB, or if the file cannot be read, a Classinus card offers to try again or download.

## Old formats: conversion by the server

Old `.doc`, `.xls` and `.ppt` files (before 2007) cannot be drawn by any library in the browser. `ApercuOffice.tsx` therefore sends the bytes to the server (`POST /api/lecteurs/convertir-office`, `lib/lecteurs/convertirSurServeur.ts`), which converts them with LibreOffice (`core/conversion_office.py` in the backend) into `.docx`, `.xlsx` or `.pptx`. The result is shown by the same preview as modern files, with the same header. The converted file is kept in memory for the session: reopening the same file does not convert it again.

If conversion is not possible (signed-out person, busy server, damaged file, file over 25 MB), the old preview through Microsoft's online reader (`ApercuOfficeAncien.tsx`) stays as a fallback. The "Open with" button always opens the original file.

## Texts

All texts are in `lib/lecteurs/textesLecteurs.ts`, in French and English.

## Other formats (17 December 2026)

`lib/lecteurs/formatsEtendus.ts` is the single list of these formats; chat cards, the side reader and the library all use it. The previews live in `components/lecteurs/etendus/` and load on demand.

| Format | How |
| --- | --- |
| `.odt`, `.ods`, `.odp`, `.rtf` | Converted by the server, then shown by the Office previews |
| `.csv`, `.tsv` | Table, 200 rows at a time |
| `.zip`, `.7z`, `.rar`, `.tar`, `.gz`, `.bz2`, `.xz` | Folder browsing with libarchive in the browser (`public/libarchive/`, to be copied again from `node_modules` when the version changes) |
| `.glb`, `.gltf` (self contained), `.stl`, `.obj` | three.js, rotate and zoom |
| `.tex` | PDF compiled by the server, or the source if compilation fails |
| `.djvu` | PDF prepared by the server |
| `.heic`, `.heif`, `.tif`, `.tiff` | Decoded in the browser |
| `.mov`, `.mkv`, `.3gp` | Played by the browser; converted to `.mp4` by the server only when it cannot |
| `.avif` | Displayed directly by the browser |

On the server, LibreOffice runs confined (`core/bac_a_sable.py` in the backend): a crafted file cannot read server files.

## Editing a passage of a Word, Excel or PowerPoint document (18 December 2026, PowerPoint and Excel on 19 December 2026)

In the preview of a Word document or a PowerPoint presentation created by Classinus, the person selects a passage: a small bar offers **Shorter**, **Simpler**, **More formal**, **Ask Classinus** and **Edit by hand**. They see the text before and after, then accept or cancel. Accepting saves a **new copy** of the document (the original stays untouched) and the preview opens on that copy.

- **The model that rewrites is the one the person picked in the chat**, with the effort they set (`modeleActifProchainMessage` and `lireReglagesProchainMessage`). The code never imposes a model. The server revalidates the effort for that model.
- **Ask Classinus**: the person writes what they want to change in the passage (for example "add a numeric example"), the model of their choice applies it, and they see the text before and after as with the other buttons. "Edit my request" goes back to the field with their text, "Another version" runs the same request again. On desktop, Enter sends and Shift+Enter adds a line; on a phone, Enter adds a line and the Send button sends (`lib/toucheEntreeEnvoi.ts`). The request is sent with `action` set to `libre` and the `consigne` field; its maximum size is set on the server (`REECRITURE_CONSIGNE_TROP_LONGUE`).
- **A hint tells the person how to start** (`components/lecteurs/office/IndiceModification.tsx`): a small mention at the bottom of the preview, "Select a passage of the text to edit...". It appears every time an editable document is opened and goes away when a passage is selected or when it is closed, for that opening only (nothing is remembered in the browser).
- **Only Word, Excel and PowerPoint documents created by Classinus** (address ending in `documents/<id>.docx`, `documents/<id>.xlsx` or `documents/<id>.pptx`) offer the bar, because the server must be able to read them again and save a copy. The rule is in `lib/lecteurs/documentModifiable.ts`, tested by `npm run test:reecriture-passage`.
- **PowerPoint**: the same bar (`BarreReecriture`) applies to the text of the slides (`components/lecteurs/office/ApercuPowerPoint.tsx`). The chosen passage must fit in a single paragraph of one slide (title, text box, table cell) and be unique in the whole presentation. Bullets and numbers are drawn by the preview as text: `lib/lecteurs/pucesDiapositive.ts` makes them non selectable, so that a whole selected line is found in the file. As with Word, double tap no longer zooms on a phone in an editable presentation (it selects a word).
- **Excel**: cells are selected, not text (`components/lecteurs/office/useSelectionCellules.ts`, `BarreEditionCellules.tsx`, pure rules in `lib/lecteurs/selectionCellules.ts`). A click or tap picks one cell; dragging with the mouse or Shift + click extends the rectangle; on a phone, the "Several cells" button of the bar does the same with plain taps, because dragging scrolls the grid there. Escape, a click outside, or a change of sheet clears the selection. Ctrl + C copies the cells (tabs and line breaks, as Excel does). Selected cells get the shared neutral look (`--dj-choisi`), never gold. The bar only appears if the selection contains an editable cell: a text (rewritten by the model, one cell at a time) or a number (fixed by hand, a single cell). Formulas, dates, checkboxes, empty cells and merged areas are read-only and show no bar. Each cell is sent with its sheet and coordinate (`lib/lecteurs/reecritureCellules.ts`), so nothing is ambiguous. The number of cells per request is limited by the server (`REECRITURE_CELLULES_TROP_NOMBREUSES`). After saving, the preview opens on the copy and keeps the active sheet. Double tap no longer zooms on a phone in an editable workbook. A tip at the bottom explains where to start.
- **The passage must be unique and fit in a single paragraph.** For Word and PowerPoint, otherwise the server answers with a typed error (`REECRITURE_PASSAGE_AMBIGU`, `REECRITURE_PASSAGE_INTROUVABLE`, `REECRITURE_PASSAGE_AVEC_FORMULE`) that tells the person what to do. Nothing is ever replaced at random.
- **Placement**: the bar goes through `FlottantAncre`, anchored on an invisible marker placed on the selection, preferably below it (on a phone, the native menu appears above).
- Files: `components/lecteurs/office/BarreReecriture.tsx` (Word and PowerPoint), `lib/lecteurs/reecriturePassage.ts` (calls), `lib/lecteurs/documentModifiable.ts` (pure rules). `ApercuOffice` keeps the current address: after an edit, download and "Open with" apply to the copy.
- Server side: `docs/EDITION_APERCU_WORD.md` in the backend repository. The `REECRITURE_*` error codes are in `lib/erreurs.ts` and `core/erreurs.py`, to be kept in sync.

## Picking an element in the Word or PowerPoint preview (19 December 2026)

Text is no longer the only thing that can be selected. In the preview of a document created by Classinus, the **Pick an element** button (top right of the preview) turns on the same principle as editing a site: a frame outlines the element under the mouse, and a click picks it instead of activating it. A bar at the bottom then offers:

- **Ask Classinus**: the person writes what they want to change, and the request goes to the chat with the document link and a description of the element (slide and type, number of the picture or table, text of the paragraph). The button only shows when a chat is on screen.
- **Delete**: removes the element and saves a new copy of the document.
- **PowerPoint only, move and resize**: a frame with handles sits on the picked element. Drag it or pull a handle, then **Save the position** (or **Cancel**). A picture keeps its proportions. Word has no move or resize, because text flows around elements.

What can be picked: in PowerPoint, any shape, picture, table or text box of the displayed slide; in Word, a picture, a whole table or a paragraph.

**Word, on converted pages** (25 December 2026): the normal rendering (`ApercuWord.tsx`) shows images with a text layer. The first time **Pick an element** is turned on, `lib/lecteurs/zonesElementsWord.ts` reads the file (`structureWord.ts`), finds each paragraph and table in the page text and each picture in the drawing instructions (`reperageWord.ts`), then lays a clickable zone over it. An element not recognized with certainty is not offered: pictures are offered only when the pages show as many as the file, with the same proportions. Tested by `npm run test:reperage-word`. Headers, footers and slide template decorations cannot be picked. Leave the mode with **Done** or Escape; it is off by default, so text selection (Shorter, Simpler... bar) works as before.

How the element is found in the file, without ever guessing:

- **PowerPoint**: the preview sends the slide number, the element rank and its box as fractions of the slide (independent of zoom). The server compares it to the real position of each shape in the file.
- **Word**: a picture or table is sent with its number and the total seen in the preview; if the file does not count as many, nothing is touched. A paragraph is sent with its text, which must be unique.

If the element is not found or cannot be told apart from another, a typed error (`ELEMENT_INTROUVABLE`, `ELEMENT_AMBIGU`) tells the person, who can then use **Ask Classinus**.

- Files: `components/lecteurs/office/SelectionElements.tsx` (mode, bar, calls), `CadreDeplacement.tsx` (frame with handles), `lib/lecteurs/lireElementApercu.ts` (reads the preview, the only part that touches the DOM), `lib/lecteurs/elementsApercu.ts` (pure rules), `lib/lecteurs/elementsDocument.ts` (calls). The pure rules are tested by `npm run test:elements-document`.
- Texts are in `lib/lecteurs/textesLecteurs.ts` (`element...` keys, French and English). The `IndiceModification` tip now mentions the button.
- Server side: `docs/EDITION_APERCU_WORD.md` in the backend repo. The `ELEMENT_*` codes are in `lib/erreurs.ts` and `core/erreurs.py`, to be kept in sync.

## Icons of the chat cards

Each format added on 17 December 2026 has its own icon on its chat card (`EXTENSIONS_FICHIER` in `components/chat/FichierChip.tsx`), always a plain line icon in the text colour, never coloured: table for CSV, a second table for TSV, text document for `.odt`, sheet for `.ods`, projector for `.odp`, scroll for RTF, archive box for `.7z`, `.rar`, `.tar`, `.gz`, `.tgz`, `.bz2` and `.xz` (ZIP keeps its own), cube for STL, stacked cubes for glTF, parcel for OBJ, sigma for LaTeX, scanned text for DjVu, aperture for HEIC and HEIF, scanner frame for TIFF.

## Shared file page

The share page of a personal library file (`components/ConsultationFichierBibliothequePerso.tsx`) used to preview PDF files only. It now shows the same preview as the chat and the library for every type (`components/ApercuFichierPartage.tsx`, loaded on demand and never on the server). A type with no preview keeps its Download button, with no empty frame. The public page of a file (`components/PagePubliqueBibliotheque.tsx`) stays a server rendered page with an "Open in Classinus" button, on purpose.

## YouTube player: loading and the relay page (19 December 2026)

Bourama's report: YouTube videos loaded slowly or not at all, everywhere. The player itself is still YouTube's official one, but how it is started changed.

- **Why it failed.** YouTube requires every embedded player to identify the page with the `Referer` header, and shows error 153 otherwise. Three places did not send one: the sites and widgets of Classinus (an isolated `srcdoc` iframe with no origin), and the Android and iOS app (`https://localhost`). The PC app was fixed earlier in `electron/refererYoutube.ts`.
- **The relay page.** `public/lecteur-youtube.html` is a tiny page on the real domain (`https://classinus.com`). It embeds the YouTube player with the right `Referer`, shows a spinner, and offers "Open on YouTube" after 8 seconds. It accepts only a valid 11 character video id and a short list of player settings. Its headers (`vercel.json`) allow it to be framed anywhere (no `frame-ancestors` at all: `frame-ancestors *` does not match the opaque origin of an isolated site frame and Chrome then says "classinus.com refused to connect"); every other page keeps `X-Frame-Options: SAMEORIGIN`.
- **Sites.** A published site runs in an isolated iframe (`SitePublie.tsx`, no `allow-same-origin`), and that isolation is passed on to every frame inside it: a YouTube player placed there, even through the relay page, has no origin and stays black. So the site only shows a thumbnail. `preparerDocumentSite` (`lib/scriptRouteurSite.ts`) sets aside the address of each YouTube iframe, and a small script (`lib/facadeYoutubeSite.ts`, also covering iframes the site creates later) turns it into a thumbnail with a play button. The iframe element itself stays, so the size and style rules of the site still apply. On click, the thumbnail tells the site, the site tells Classinus (message `dj-youtube`, id and settings checked again on arrival), and `components/partage/LecteurYoutubeSite.tsx` opens the real player above the site, outside the isolated frame (close with Escape, a click outside, the close button or the phone back button). The site stays isolated: nothing is weakened. In edit mode (retouche), thumbnails let the click through so the element can be selected. The author of a site does nothing special.
- **Widgets.** `WidgetSandbox.tsx` still replaces each YouTube iframe by the relay page (`relayerYoutubeDansHtml` in `lib/lecteurYoutube.ts`).
- **Chat.** `components/chat/LecteurYoutubeCadre.tsx` is the one player frame, used by pasted links (`LinkPreview.tsx`) and found videos (`CartesVideosBulle.tsx`). It shows a loading indicator and the "Open on YouTube" fallback. In the Android and iOS app it uses the relay page; on the web and in the PC app it stays direct.
- **Speed.** `app/layout.tsx` opens the connections to `youtube.com`, `i.ytimg.com` and `img.youtube.com` as soon as the page arrives (`preconnect`).
- Tests: `npm run test:facade-youtube`, `npm run test:relais-youtube` and `npm run test:lecteur-youtube`.

## PowerPoint reading mode: transitions and animations like PowerPoint (20 December 2026)

In the full screen reading mode of a presentation (`useModeLecture.ts`, `SurcoucheLecture.tsx`), the preview plays what the file says, as PowerPoint does. The normal preview still shows every slide complete: it is for looking, not presenting.

- **Why a reader of its own.** `pptx-preview` draws the slides but ignores `<p:transition>` and `<p:timing>`. `lib/lecteurs/animationsPptx.ts` reads them from the file, slide by slide, with no browser needed (tested by `npm run test:animations-pptx`).
- **What is read.** The entry transition (fade, push or wipe with their direction, or none; any other transition is played as a fade), the order of the shapes of the slide, and the clicks. Each click makes one or more targets appear: a whole shape, or some paragraphs of a shape (the bullets). Only entrance effects are played. Effects that start by themselves at the beginning of the slide appear at once.
- **Finding the shapes.** The drawing keeps no shape identifier, but it follows the order of the file. `useAnimationsLecture.ts` finds each shape by its rank in the slide, and checks that the drawing has as many shapes as the file. If the numbers differ, the slide stays complete: a shape is never lost.
- **Gestures.** A click on the right, right arrow, Page Down or space makes the next group appear; when there is none left, it goes to the next slide. A click on the left, left arrow or Page Up hides the last group, then goes back one slide, which opens complete, as in PowerPoint. Swipes do the same.
- **Transition.** The one of the file replaces the fixed fade in reading mode. With "reduce motion" set on the device, nothing moves: groups appear at once.
- **Files.** `lib/lecteurs/animationsPptx.ts` (reading), `components/lecteurs/office/useAnimationsLecture.ts` (playing), `ApercuPowerPoint.tsx` (wiring). Presentations made by Classinus carry these effects when the author asks for them (`animation` and `transition` of the PowerPoint tool in the backend).
