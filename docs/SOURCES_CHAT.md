# Sources in chat answers

[English version] · [Français](SOURCES_CHAT.fr.md)

Request of 4 December 2026. The backend part (the instruction and the numbers given to the AI) is in the backend repository.

## What the user sees

- When the AI relies on a source, a small chip appears right after the passage: the logo and the title of the page, on a filled background, with no border. A long title is not cut with dots: it fades out at the edge. When the tool gives no real title, the name of the site is shown instead.
- When several sources rely on the same passage (`[[3, 4]]`, or `[[3]] [[4]]` side by side on one line), there is a single chip: the site logos as overlapping circles (the same as on tool lines, `CerclesSources.tsx`, one circle per site, five at most), the title of the first source, then `+N` (the number of other sources). Hovering or clicking opens the sources panel under the chip (see "One sources panel" below); clicking a row opens that source. Opened by hover, it closes when the mouse leaves the chip and the panel; opened by click, it stays until a click elsewhere. In both cases it also closes on Escape or on scroll. A single-source chip opens the same panel, on hover and on click, with its single row.
- The chip is short: the title fades out after 60 pixels at most (`max-w-[60px]` in `PuceSource.tsx`) and the chip takes the width of its title when it is shorter.
- In the panel, each source also shows its passage (three lines at most) when there is one: the passage used (`extrait`, library) or the start of the page (`apercu`, web search).
- Clicking a row in the panel opens the source in the in-app viewer.
- For a file from the library, the chip shows the file title with a document icon.
- On a tool line, the arrow stays right after the tool name, in the same place as on every other line, and the source logos come after it (December 19, 2026). The sources of that tool are shown as small overlapping site logos; a click on them unfolds the sources under the line, going down in the chat like a tool result (no panel on top of the page). Under the answer, on the row of action buttons, the "N sources" button (three logos at most) opens the sources panel, with the sources of every tool of the turn. The row starts on the left with the logo and name of the model that answered (`SignatureModele.tsx`). When the chosen model is the free OpenRouter router, the row shows the free model that really answered (its name and the logo of its creator, from `modeleReel`, see `lib/modeleReponse.ts`), never "OpenRouter"; a creator without a logo gets the OpenRouter logo. When the chat is narrow (under 34rem wide, popup or reduced column), the row wraps onto two lines: the action buttons on top, then the model and the "N sources" button below; the model name is cut with an ellipsis before it can push the button away. The button reads "1 source" in the singular.
- **While searching** (12 December 2026), under the tools: five small icons that keep replacing each other for as long as Classinus is searching (16 December 2026: fast, one replacement every 300 ms with 150 ms animations, the new icon grows in, the others move along, the oldest fades out on the spot; nothing slides out of the frame any more, so no logo is cut; the sources arrive all at once at the end of each tool, so this row is what makes the continuous look and it must stay; the logos of waiting sources are preloaded and the logo fade lasts 150 ms), with the "N sources" counter, not clickable (`RangeeSourcesRecherche.tsx`). The row disappears when it starts writing, and the button under the answer only appears once the answer is finished.

## One sources list

Request of 5 December 2026. Wherever sources can be opened, they look the same: one single list, the sources stacked one under the other, each with its logo, its title, its site (or locator) and, when there is one, its passage (three lines at most). The list is `ListeSources` in `PanneauSources.tsx`. It is shown in two ways:

- **In the thread**: `BlocSources.tsx` unfolds it downwards in the chat, in the same frame and with the same animated unfolding as the result of a tool (`BlocRequeteResultat.tsx`), from the circles of a tool line (`LigneOutil.tsx`, sources of that tool). A click on a row opens that source in the in-app viewer.
- **In the text**: the "N sources" button under the answer (`BoutonSourcesTour.tsx`) and the chip of a passage (`PuceSource.tsx`, one source or several) open a floating panel (`PanneauSources`, placed by `FlottantAncre`, so it never goes beyond the screen). It closes on a click elsewhere, on Escape, or on a second click on the chip, with a short fade. `usePanneauSources` handles its open state and animated closing.

`SourcesBulle.tsx` (the wrapping list of chips) is no longer used by the tool lines; only the standalone markdown renderer (`RenduMarkdownAutonome.tsx`) still uses it.

## How it works

1. Each tool that returns sources gives each of them a number (`numero`, set by the backend).
2. The backend tells the AI those numbers with the tool result and has a base instruction (`<citations_sources>`): after each passage that relies on source n, write `[[n]]`.
3. `normaliserCitations` in `BulleMessage.tsx` turns `[[n]]` into a link `[n](citation:n)`. Several neighbouring markers on the same line (`[[3, 4]]`, `[[3]] [[4]]`) become one link `[3,4](citation:3,4)`, so one chip.
4. The link handler `a` in `composantsMarkdownRiches.tsx` (and in `RenduMarkdownAutonome.tsx`) finds the sources by their numbers (`sourcesDuMarqueur`) and draws one `PuceSource.tsx`.

The AI writes the markers itself. An automatic placement by the app was tried on 4 December and removed the same day, because it is the AI that must write them.

## Why it never worked before

`react-markdown` filters every link address after our own filter: any link whose protocol is not http, https, mailto, irc or xmpp is emptied. The link `citation:5` arrived empty, so the page showed a plain digit instead of a chip, whatever the AI wrote. `transformerAdresse` in `BulleMessage.tsx` now lets the exact format `citation:<number>` or `citation:<number>,<number>` through and leaves every other address to the normal filter (a `javascript:` link stays blocked). It is passed as `urlTransform` to every `ReactMarkdown` that shows chat answers.

## Known limits

- It depends on the AI following the instruction. A number that matches no source shows as a plain digit. Markers can also point to sources of an earlier message: see "Sources of the whole conversation".
- The Thonny panel does not receive the instruction, since it shows no site elements.

## Sources of the whole conversation
The backend numbers sources across the whole conversation (see the backend's `docs/chantiers/SOURCES_CONVERSATION.md`): the AI can cite again, in a later message, a source found earlier. `ChatIA.tsx` provides the list of all the conversation's sources (`ContexteSourcesConversation.tsx`, `useSourcesConversation`); each message first looks up the sources of its own message, then those of the rest of the conversation (`sourcesPourMarqueurs`). In an older conversation where the same number appears in several messages, the source of the most recent message wins, but the message that ran the search always finds its own.

## On a phone

Since 8 December 2026, on a phone the sources do not unfold in the thread and do not open as a floating panel: the circles of a tool line, the "N sources" button under the answer and the source chip in the text all open a bottom panel "Sources" with the same list. See [Panels and text size on a phone](./PANNEAUX_TELEPHONE.md).

## When the search row runs (16 December 2026)

The row of rotating icons is shown only while a search tool (category "search": web search, extraction, exploration) is really running. It stops at the same moment as the search line, and no longer keeps turning while Classinus thinks or runs another tool. The sources of a search arrive only when it ends, so the row shows the sources of the earlier searches while a later one runs. The button "N sources" under the finished answer is unchanged.

## Source images and Documentation pages

Every source shows an image (`components/chat/VignetteSource.tsx`): a Documentation page uses its light or dark cover depending on the theme, a web page its announced preview image, requested only once the source is visible, a video its thumbnail. The knowledge base tool returns the Documentation link of each article found (`core/pages_documentation.py` in the backend), shown as a source.
