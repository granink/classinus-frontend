# Reader beside the chat

[English version] · [Français](LECTEUR_LATERAL.fr.md)

Request of 27 November 2026. Like Claude, ChatGPT and Gemini, a file opened from the conversation pushes the chat to the left and shows up beside it, so the person can keep talking while reading.

## Behaviour

- One pane for every kind of content: PDF, e-books (EPUB, MOBI), Word, Excel, PowerPoint, text, Markdown (formatted or raw view), source code, Git patches (`.patch`, `.diff`: added lines in green, removed lines in red) and configuration files (with syntax colouring and a Copy button), library notes, images, audio and video.
- Clicking another file replaces the one already open. There are no tabs.
- On a computer (window at least 1024 px wide): the pane sits to the right of the chat. Dragging the bar between them widens or narrows it (arrow keys also work, a double click restores the default width). The chosen width is remembered. The chat never goes below 340 px, the pane never below 360 px.
- The pane opens below the reserved top line of the chat page (see [Reserved top line of the full screen chat](./LIGNE_CHAT_PLEIN_ECRAN.md)), so it never covers the notification bell or the timers: they stay visible and are no longer hidden while the reader is open (28 November 2026).
- The button with a left arrow (like the docked chat's) stretches the same column to the left over all the available space, sliding, and on the chat page the chat fades out: nothing is remounted, the file does not reload. The same button with a right arrow brings the reader back to its width. Escape does the same. The resizing bar is removed while stretched. When the reader takes the page's place (docked chat), full screen stays a layer over the window.
- On a phone, or in a window narrower than 1024 px: the reader opens full screen with an arrow back to the conversation. The phone back button closes it.
- Images: thumbnails stay in the chat, the one being viewed is outlined with a neutral line (grey, no gold). In the pane, the arrows and a row of thumbnails switch between the images of the same row or gallery. Swiping works on a phone. Images found on the web and written in the answer (`ImageMessage.tsx`, `GalerieImagesBulle.tsx`) do NOT use the side reader: they always open in the centred preview (`VisionneuseImage.tsx`, full screen on a phone). Found images are shown as a mosaic (`MosaiqueImages.tsx`): one large thumbnail on the left, two stacked on the right, with a small "+N" on the last one when there are more than three; a click on any of them opens the preview with all the images. Under the image, the preview shows the source first (logo, site name, parent domain, never the full address), then the image title. A broken image link is never shown: no error card, and it is skipped in the arrows (`lib/imagesCassees.ts`).
- The pane closes when the conversation changes.
- The "Opened on the right" line appears on the file card while that file is displayed in the pane.
- Files you attach yourself open in the pane with the right preview: the type is guessed from the file name (`components/chat/typeMimePieceJointe.ts`). Before, only PDFs did; Word, Excel, Markdown, EPUB and code showed "Preview not available".
- Before the message is sent, opening a Word, Excel or PowerPoint file uploads it so it can be displayed; that upload is reused when the message is sent. No preview above 10 MB (Word, PowerPoint) or 5 MB (Excel), the limits of the Microsoft viewer.

## Automatic opening

Request of 28 November 2026. When an answer ends, the first file it contains opens in the pane by itself, replacing the one already open.

- "Ends" means the generation is finished and the text has finished displaying. It only fires for an answer that just arrived live, never when an old conversation is opened, and not for an answer the person stopped.
- First file of the answer: the first one in reading order, among documents, code, library notes, images, audio and video. Images in a row open with their neighbours. Other files stay as cards.
- Computer only (two columns, window at least 1024 px wide). On a phone the pane would cover the answer that just arrived, so nothing opens by itself.
- Only files from our own storage open by themselves (generated or saved here). A file hosted on another site, or an illustration image found on the web, stays a card to click: opening it would need the server relay and sometimes a sign in.
- Setting: Settings > Preferences > "Automatic reader opening". On by default, remembered per device (`lib/lecteurLateral.ts`, `useOuvertureAuto`).

## On the other pages (library, etc.)

Request of 28 November 2026. On the app pages, the chat is docked to the right of the page (see `docs/CHAT_LATERAL.md`). The reader takes the place of the page, right next to the chat: the page stays mounted underneath, so closing the reader brings it back exactly as it was left (open folder, scroll position).

- Covers library files (personal, public, folders) and files generated in the docked chat. Library images, audio and video also open in the reader.
- When the reader takes the page's place (docked chat), a back arrow at the top left returns to the page; as a column on the right (chat closed), the cross closes it. The "..." menu in the header carries the file card's actions (Chat with AI, Share, Move into a folder, etc.). Full screen works as in the chat.
- Docked chat: the reader's width is the page's, set by dragging the chat bar. Chat closed: it is set by dragging the reader's bar.
- The reader closes when the page changes. It also closes when the conversation changes, except for a library file.
- The notification bell and the timers are hidden while the reader is open on these pages (`MasquerSiLecteurOuvert.tsx`), because the reader covers the whole page column, header included. On the chat page they are never hidden: the reader opens below the reserved top line there.
- Chat closed: the file opens on the right, as a column that pushes the page, instead of taking the whole page. The page stays on the left and the width is set by dragging the reader's bar (keyboard arrows and a double click work too, the page keeps at least 320 px). Chat docked on the right: the reader stays on its left, in place of the page. If the page column is narrower than 640 px, the reader takes the whole page as before.
- The reader header has the same height and the same bottom line as the page headers and the docked chat header, so the three lines continue each other.
- Phone, page narrower than 480 px, settings and subscriptions: the reader is not available, the library's old centred window shows as before.

## Where the code lives

- `lib/lecteurLateral.ts`: the single source of truth (what is open, the remembered width, the two-column breakpoint). Anything that wants to open a file calls `ouvrirDansLecteur()`. It returns `false` when no pane is mounted, and the caller then keeps its old behaviour.
- `components/chat/VoletLecteur.tsx`: the reader itself (header, actions menu, resizing bar, stretch to the left, full screen when it takes the page's place, phone layer). Two places: to the right of the chat, mounted by `ChatSection.tsx` (the chat page), or in place of the page (`emplacement="page"`), mounted by `LecteurPage.tsx`.
- `components/chat/LecteurPage.tsx`: mounts the reader on the app pages, inside the page column (`AppShell.tsx`). It measures that column, only declares itself available when it is at least 480 px wide, and closes the reader when the page changes (or the conversation, except for a library file).
- `components/useFichierBibliothequeDansLecteur.tsx`: called by `VisionneuseBibliotheque.tsx`, it sends the library file to the reader when it is available. Every library screen (personal, public, folders) goes through that window, so none of them changed.
- `components/chat/ContenuFichierApercu.tsx`: chooses the preview for a file type. Shared by the pane and by the window of cited sources (`VisionneurPositionGlobal.tsx`).
- `components/chat/ContenuImagesLecteur.tsx`: the image content (zoom, thumbnails, arrows).
- `components/chat/ContenuCode.tsx`: the source code content (same colouring as `FichierCode.tsx`).
- `lib/langagesCode.ts`: the single list of code and technical text extensions, with the colouring language of each one.
- `lib/langagesEditeur.ts`: the languages of the Desk code editor (CodeMirror). Languages without a dedicated package (C#, Kotlin, Scala, Dart, Swift, Lua, R, PowerShell, Dockerfile, Makefile, patch, TOML, INI) go through `@codemirror/legacy-modes`, JSX and TSX through the JavaScript mode with JSX on, Vue through `@codemirror/lang-vue`. `Dockerfile` and `Makefile` have no extension: the editor recognises them by name and saves them under that exact name.
- `components/chat/CarteFichierLecteur.tsx`: the card shared by files, code and library notes.
- `components/chat/contenuLecteurFichier.ts`: the single rule "this file opens in the pane" (used by the card and by automatic opening).
- Openers: `FichierChip.tsx` (files and generated images), `FichierCode.tsx` (code), `NoteTexteChip.tsx` (library notes), `ImageMessage.tsx`, `GalerieImagesBulle.tsx`, `BulleMessage.tsx` (attachments) and `VisionneurPositionGlobal.tsx` (the "Open here" event of cited sources).
- Automatic opening: `components/chat/premierContenuReponse.ts` (finds the first file of an answer), `components/chat/useOuvertureAutoReponse.ts` (fires at the end of the answer, plugged in `ChatIA.tsx`).

## What did not change

Where the reader is not available (phone, page narrower than 480 px, the floating chat on settings and subscriptions), the previous behaviour stays: the unfolding block in the thread, the image window, the media window, the sources window. The files being attached in the input bar still open in their own window.

## Layers

The pane layer uses `z-[160]`, below the agent overlay layer (`lib/couchesAgent.ts`). On an app page, the reader is a `z-[45]` layer laid over the page column: above the page's fixed buttons (`z-40`), below the windows (`z-50` and above). The sidebar rail (`AppSidebar.tsx`) is `z-[46]`: when unfolded it pushes the reader to the right, and its menus (profile, settings) pass over it. The docked chat column (`CadreChatLateral.tsx`) is `z-[47]` and no longer clips what overflows once in place: its buttons, settings panels and menus pass over the reader and the page.

## Site published by Classinus in the pane

When Classinus publishes a page with the `publier_page` action of its workspace, the link looks like `/partage/<id>`. That link opens in the same pane as files (column to the right of the chat on desktop, full screen on phones), not in a new tab:

- `lib/partagesVisuels.ts` (`idPartageDepuisLien`) recognises such a link (app or public site address, path `/partage/<id>`). Any other link stays an ordinary link.
- `components/chat/LienSitePublie.tsx` shows the link in the answer and opens it with `ouvrirDansLecteur`. It carries `data-lien-libre` so `GardienLiensSortants` does not mistake it for a link leaving the app. Where the pane does not exist, it opens in a new tab. The automatic opening at the end of a reply (`premierContenuReponse.ts`) opens it on its own too.
- The content is a new `site` kind of the reader (`lib/lecteurLateral.ts`, builder `components/chat/contenuLecteurSite.ts`). `ContenuSiteLecteur.tsx` reads the link and shows it in the same components as the public page (`WidgetSandbox`, `DessinSvg`, `AnimationLecteur`, with `partageable` set to false), so inside the isolated iframe.
- Header: "Copy link" and "Share" (native share, otherwise copy) are always visible, on phones too. The "..." menu (`useActionsSiteLecteur.tsx`) holds "Refresh", "Open in browser" and "Stop sharing". Stretching to the left and full screen work as for other contents.
- "Stop sharing" calls `DELETE /api/partages-visuels/<id>`. The server answers 404 to anyone who is not the owner: the pane explains it with a message and closes nothing.
- Texts in French and English in `lib/textesLecteurSite.ts`.
- Loading (18 December 2026): while the link is being read, neither the pane (`ContenuSiteLecteur.tsx`) nor the public page `/partage/<id>` (`PagePartageVisuel.tsx`) draws a skeleton or a Classinus header before the site: only a background in the theme color. Once the site is mounted, its iframe (`SitePublie.tsx`) fades in after it has loaded, with a 2.5 s fallback so a site never stays invisible.
- Theme: Classinus does not hand its theme to the site. The site follows the visitor's device theme and carries its own light/dark button (design method on the server side, `skills_plateforme/conception-interface`).

## Web pages no longer open in the reader

A web source (source chip, citation) used to open in the pane, especially on phones where it is full screen. `estPageWeb` (`lib/liensSortants.ts`) recognises a website page: an http(s) address of another origin, with no MIME type, no page or minute marker and no file extension. `VisionneurPositionGlobal` then sends it to the site preview window, like any clicked link. Library files, which always carry their MIME type, stay in the reader.
