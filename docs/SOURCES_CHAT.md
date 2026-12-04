# Sources in chat answers

[English version] · [Français](SOURCES_CHAT.fr.md)

Request of 4 December 2026. The backend part (the instruction and the numbers given to the AI) is in the backend repository.

## What the user sees

- When the AI relies on a source, a small chip appears right after the passage: the logo and the title of the page, on a filled background, with no border. A long title is not cut with dots: it fades out at the edge. When the tool gives no real title, the name of the site is shown instead.
- Hovering the chip shows the title of the page, the site, the page or minute when there is one, and the beginning of the passage when the source has one.
- Clicking the chip opens the source in the in-app viewer.
- For a file from the library, the chip shows the file title with a document icon.
- The list of sources inside each tool bubble (`SourcesBulle.tsx`) is not part of this and keeps its own style.

## How it works

1. Each tool that returns sources gives each of them a number (`numero`, set by the backend).
2. The backend tells the AI those numbers with the tool result and has a base instruction (`<citations_sources>`): after each passage that relies on source n, write `[[n]]`.
3. `normaliserCitations` in `BulleMessage.tsx` turns `[[n]]` into a link `[n](citation:n)`. Several sources in one marker (`[[3, 4]]`) become one link each, side by side; the instruction asks the AI to write `[[3]] [[4]]` anyway.
4. The link handler `a` in `composantsMarkdownRiches.tsx` (and in `RenduMarkdownAutonome.tsx`) finds the source by its number and draws `PuceSource.tsx`.

The AI writes the markers itself. An automatic placement by the app was tried on 4 December and removed the same day, because it is the AI that must write them.

## Why it never worked before

`react-markdown` filters every link address after our own filter: any link whose protocol is not http, https, mailto, irc or xmpp is emptied. The link `citation:5` arrived empty, so the page showed a plain digit instead of a chip, whatever the AI wrote. `transformerAdresse` in `BulleMessage.tsx` now lets the exact format `citation:<number>` through and leaves every other address to the normal filter (a `javascript:` link stays blocked). It is passed as `urlTransform` to every `ReactMarkdown` that shows chat answers.

## Known limits

- It depends on the AI following the instruction. A number that matches no source shows as a plain digit.
- The Thonny panel does not receive the instruction, since it shows no site elements.
