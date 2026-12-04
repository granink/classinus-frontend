# Sources in chat answers

[English version] · [Français](SOURCES_CHAT.fr.md)

Request of 4 December 2026. The backend part (the instruction and the numbers given to the AI) is in the backend repository.

## What the user sees

- When the AI relies on a source, a small chip appears right after the passage: the logo and the title of the page, on a filled background, with no border. A long title is not cut with dots: it fades out at the edge. When the tool gives no real title, the name of the site is shown instead.
- When several sources rely on the same passage (`[[3, 4]]`, or `[[3]] [[4]]` side by side on one line), there is a single chip: the logo and title of the first source, followed by `+N` (the number of the others). Hovering shows a bubble listing all the sources. A click opens the first one.
- The chip is short: the title fades out after about 120 pixels (`max-w-[120px]` in `PuceSource.tsx`).
- Hovering the chip shows the title of the page, the site, the page or minute when there is one, and the beginning of the passage when the source has one.
- Clicking the chip opens the source in the in-app viewer.
- For a file from the library, the chip shows the file title with a document icon.
- The list of sources inside each tool bubble (`SourcesBulle.tsx`) is not part of this and keeps its own style.

## How it works

1. Each tool that returns sources gives each of them a number (`numero`, set by the backend).
2. The backend tells the AI those numbers with the tool result and has a base instruction (`<citations_sources>`): after each passage that relies on source n, write `[[n]]`.
3. `normaliserCitations` in `BulleMessage.tsx` turns `[[n]]` into a link `[n](citation:n)`. Several neighbouring markers on the same line (`[[3, 4]]`, `[[3]] [[4]]`) become one link `[3,4](citation:3,4)`, so one chip.
4. The link handler `a` in `composantsMarkdownRiches.tsx` (and in `RenduMarkdownAutonome.tsx`) finds the sources by their numbers (`sourcesDuMarqueur`) and draws one `PuceSource.tsx`.

The AI writes the markers itself. An automatic placement by the app was tried on 4 December and removed the same day, because it is the AI that must write them.

## Why it never worked before

`react-markdown` filters every link address after our own filter: any link whose protocol is not http, https, mailto, irc or xmpp is emptied. The link `citation:5` arrived empty, so the page showed a plain digit instead of a chip, whatever the AI wrote. `transformerAdresse` in `BulleMessage.tsx` now lets the exact format `citation:<number>` or `citation:<number>,<number>` through and leaves every other address to the normal filter (a `javascript:` link stays blocked). It is passed as `urlTransform` to every `ReactMarkdown` that shows chat answers.

## Known limits

- It depends on the AI following the instruction. A number that matches no source shows as a plain digit. On touch screens the hover list of sources cannot be reached (a tap opens the first source).
- The Thonny panel does not receive the instruction, since it shows no site elements.
