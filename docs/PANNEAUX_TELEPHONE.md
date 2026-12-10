# Panels and text size on a phone

[English version] · [Français](PANNEAUX_TELEPHONE.fr.md)

Request of 8 December 2026. On a phone (width under 768 px, the same threshold as the Tailwind `md:` class and `useEstDesktop`), the chat no longer unfolds lists inside the thread and no longer floats menus next to their button. Three kinds of display are mixed, each one for what it suits.

## The three displays

- **Small floating menu**, placed by `FlottantAncre`: small menus tied to one button (card actions, profile menu, thread tooltips). Unchanged.
- **Bottom panel**, `components/FeuilleBas.tsx`: a selection or a list. It rises from the bottom edge, takes the height of its content (85 % of the screen at most, then it scrolls inside), dims the background, and closes with its Close button, a tap on the background, a swipe down on its top bar, the Escape key or the phone's back button.
- **Full screen**: content that is read or worked on, through `PanneauFlottant` with the `pleineMobile` option, or `PleinEcranApercu`.

## What goes where

| Element | On a phone |
| --- | --- |
| List of tools of a turn | Bottom panel "Tools used" (`OutilResultatBulle.tsx`) |
| Sources of a tool, "N sources" button under the answer, source chip in the text | Bottom panel "Sources" (`BlocSources.tsx`, `BoutonSourcesTour.tsx`, `PuceSource.tsx`) |
| GitHub repositories, Notion pages | Bottom panel (`BarreDeSaisie.tsx`) |
| Plus menu, Response mode, Settings (input bar) | Bottom panel (`barre/MenuPlus.tsx`, `BoutonModeReponse.tsx`, `BoutonReglages.tsx`) |
| "Add context" from the Plus menu or from the layers button of the input bar (touch) | Bottom panel with four tabs (`PanneauContexteToucher` in `contexte/EntreeContexteMenuPlus.tsx`) |
| Attached video choice | Bottom panel (`MenuChoixVideoJointe.tsx`) |
| Plus menu of the floating chat | Bottom panel (`mobile/MenuPlusChatFlottant.tsx`) |
| Code files, PDF, Office, text and notes (the folded chip) | Full screen, opened straight from the chip (`BlocExpansible.tsx`) |
| Pasted text, media window, drawing canvas, rich maths editor | Full screen (`pleineMobile`) |

Rules that follow from the reference guides (NN/g, Material 3, Apple HIG):

- A bottom panel always has a visible Close button, never only a swipe.
- Only one bottom panel at a time. Sources opened from inside the "Tools used" panel unfold in place (`ContexteDansFeuille` in `BlocSources.tsx`).
- A long or complex content goes full screen, not in a bottom panel.

On a computer nothing changes.

## Text size on a phone

`app/globals.css` defines one coefficient, `--dj-echelle-texte` (1.12), active under 768 px. It multiplies the Tailwind sizes `text-xs` to `text-xl` and the pixel sizes written in the components (`text-[8px]` to `text-[16px]`), so the answer text goes from 16 px to about 18 px and the smallest labels from 11 px to about 12 px. References: body text of at least 17 pt on iOS, 16 sp on Android, 16 px on the mobile web. Text fields stay at 16 px at least, because below that Safari on iPhone zooms the page at every focus. To change the size of the whole phone, change this one value. A new text size written in pixels needs its own line in that block, otherwise it stays unscaled.

## Known limits

- Widgets and animations shown directly in the thread (`direct` mode of `BlocExpansible.tsx`) stay in the thread: they have to start inside the page and be recorded there.
- Code blocks written inside the answer text (`BlocCode.tsx`) stay in the thread with their enlarge button.
- A tool line that is alone (not grouped) unfolds in the thread.
- Picking an item in a bottom panel closes it without the slide-down animation. Closing it with its button, the background, a swipe or Escape plays the animation.

## Blurred background behind the panels (9 December 2026)

Request of 9 December 2026. So that a panel reads well, the page behind it is blurred and slightly darkened by one shared component, `components/FondFlou.tsx`. It sits in the page body just under the anchored panels (`COUCHE_MAX_APPLICATION - 3`), so it always stays under the agent layer. It handles no click: the panels already close on a press outside.

- **Computer**: only the panel of the "N sources" button under an answer is blurred (`PanneauSources.tsx`, `avecFlou`). The source chip in the text opens on hover and is never blurred, because the background would get in the way of the mouse. Every other panel is unchanged.
- **Phone**: the models list at the top (`SelecteurModeleHaut.tsx`, now placed in the page body by `FlottantAncre` on a phone) and the "/" and "@" panels (`contexte/PanneauSaisie.tsx`). For the "/" and "@" panels the blur stops at the top edge of the input bar, so the text being typed stays sharp.
- The bottom panels (`FeuilleBas.tsx`) already dim their background and are unchanged.
