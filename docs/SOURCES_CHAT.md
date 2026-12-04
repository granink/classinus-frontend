# Sources in chat answers

[English version] · [Français](SOURCES_CHAT.fr.md)

Request of 4 December 2026. The backend part (the page text sent with each web source) is in the backend repository.

## What the user sees

- When the AI relies on a source, a small chip appears at the end of the sentence: the logo and the name of the site, on a filled background, with no border.
- Hovering the chip shows the title of the page, the site, the page or minute when there is one, and the beginning of the passage used.
- Clicking the chip opens the source in the in-app viewer.
- For a file from the library, the chip shows the file title with a document icon.
- The list of sources inside each tool bubble uses the same chip, so the look is identical everywhere.
- Chips appear once the answer has finished arriving, with a short fade, never word by word.

## How the chips are placed

The AI no longer writes the source numbers itself. It forgot them or got them wrong, and the earlier attempts were switched off on 2 September 2026. Now `lib/citationsAuto.ts` compares each sentence of the answer with the title and the page text of each source and adds a marker at the end of the sentence when the match is clear:

- at least 3 useful words in common, and at least 35 percent of the useful words of the sentence;
- a word found in every source counts for less;
- at most 2 sources per sentence, at most one chip per source in a line, at most 12 chips per answer;
- code blocks, tables, headings, quotes, links and formulas are never touched;
- when in doubt, nothing is placed.

The text saved in the conversation is never changed: the markers exist only while displaying. If a text already contains markers, nothing is added.

## Where the code is

- `lib/citationsAuto.ts`: the placement logic.
- `components/chat/PuceSource.tsx`: the chip, shared by the text and the list.
- `components/chat/composantsMarkdownRiches.tsx` and `components/chat/RenduMarkdownAutonome.tsx`: turn a marker into a chip.
- `components/chat/SourcesBulle.tsx`: the list under a tool result.
- `components/chat/BulleMessage.tsx`: calls the placement with the sources of the message.

## Known limit

A source written in another language than the answer shares few words with it, so its chip may not appear in the text. It still appears in the list of the tool bubble.
