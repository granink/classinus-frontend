# Sources in chat answers

[English version] · [Français](SOURCES_CHAT.fr.md)

Request of 4 December 2026. The backend part (the instruction and the numbers given to the AI) is in the backend repository.

## What the user sees

- When the AI relies on a source, a small chip appears right after the passage: the logo and the title of the page, on a filled background, with no border. A long title is not cut with dots: it fades out at the edge. When the tool gives no real title, the name of the site is shown instead.
- When several sources rely on the same passage (`[[3, 4]]`, or `[[3]] [[4]]` side by side on one line), there is a single chip: the site logos as overlapping circles (the same as on tool lines, `CerclesSources.tsx`, one circle per site, five at most), the title of the first source, then `+N` (the number of other sources). Hovering or clicking opens the sources panel under the chip (see "One sources panel" below); clicking a row opens that source. Opened by hover, it closes when the mouse leaves the chip and the panel; opened by click, it stays until a click elsewhere. In both cases it also closes on Escape. A single-source chip keeps its hover bubble and opens its source directly.
- The chip is short: the title fades out after 60 pixels at most (`max-w-[60px]` in `PuceSource.tsx`) and the chip takes the width of its title when it is shorter.
- Hovering the chip shows the title of the page, the site, the page or minute when there is one, and the beginning of the passage when the source has one.
- Clicking the chip opens the source in the in-app viewer.
- For a file from the library, the chip shows the file title with a document icon.
- On a tool line, the sources of that tool are shown as small overlapping site logos; a click on them opens the same sources panel. The "Sources (N)" line at the bottom of the tools opens it too, with the sources of every tool of the turn.

## One sources panel

Request of 5 December 2026. Wherever sources can be opened, the same panel appears: one single list, the sources stacked one under the other, each with its logo, its title and its site (or locator). It is `PanneauSources.tsx`, opened from three places:

- the chip of a passage that relies on several sources (`PuceSource.tsx`);
- the circles of sources on a tool line (`LigneOutil.tsx`), with the sources of that tool;
- the "Sources (N)" line below the tools (`LigneSourcesTour.tsx`), with the sources of the whole turn.

The panel is placed by `FlottantAncre`, so it never goes beyond the screen, on a phone or a large screen: it opens below its button when there is room, otherwise above, and it scrolls inside itself when the list is long. It follows its button when the page scrolls. It closes on a click elsewhere, on Escape, or on a second click on its button, with a short fade (never abruptly). A click on a row opens that source in the in-app viewer. `usePanneauSources` (same file) handles the open state and the animated closing.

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
