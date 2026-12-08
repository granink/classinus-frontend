# Input bar panels: "/" to add context, "@" to choose the model

[English version] · [Français](PANNEAUX_CONTEXTE_CHAT.fr.md)

Request of 5 December 2026, reworked on 7 December 2026 (narrow panel with tabs, colored names in the bar, items kept for the whole conversation). The server part (the `contexte_ajoute` field and the resources route) is in the backend repository, see its `docs/API.md`.

## What the user sees

- Typing `/` at the start of a word opens a small narrow panel just above the input bar, the size of a menu, never as wide as the bar. It has four tabs, in this order: Skills, Connectors, Resources, Library. Only the active tab shows its name, the others show their icon. The panel filters on every letter (accents and capitals ignored). Mouse, touch, and keyboard (arrows, Enter to pick, Tab and Shift+Tab to change tab, Escape to close) all work. No key reminder is shown.
- In the Resources tab, the list is the connected apps: a click opens the resources of the chosen app (back arrow at the top), then a click adds the resource. In the Connectors tab, a click adds the connector itself.
- Typing `@` at the start of a word opens a panel, narrow too, to change the model. It behaves like the model picker at the top of the chat: the chosen model stays for the following messages, and a locked model leads to the Plans page.
- A `/` or `@` inside a word (an e-mail address, a link, a path) opens nothing.
- What was added shows in the input bar itself: just the name of the item, in color (purple for a skill, pink for a connector, blue for a resource, green for the library), with a small cross to remove it. No card, no counter, no indication of where it comes from. Nothing shows while nothing is added.
- The items apply to the message AND to the rest of the conversation: a standing mention set by the person. They are sent again with every message until removed, and the model must always take them into account (a skill, a file or a resource is read before answering, once per conversation).
- Each conversation has its own list. It is kept in the browser session (`sessionStorage`), so it survives a page reload but not closing the tab. A resent, regenerated, or edited question reuses its items, otherwise the conversation's items.
- Both panels also work in the full screen input. Only one panel is open at a time (the one of the bar is hidden while the full screen is open).

## Where things live

- `lib/contexteAjoute.ts`: the list of items of the displayed conversation (one list per conversation, kept in `sessionStorage`), trigger detection, accent free filtering, and the shape sent to the server. Checked by `tests/verifier-contexte-ajoute.mjs`.
- `lib/couleursContexte.ts`: one color per item type (same shades as the empty screen shortcuts).
- `components/chat/contexte/`: `useDonneesContexte.ts` (loading and caching the lists), `useSaisieContexte.ts` (keyboard and choices), `PanneauSaisie.tsx` (the narrow tabbed panel, anchored with `FlottantAncre`), `ContexteDansBarre.tsx` (the colored names in the bar).
- `components/chat/BarreDeSaisie.tsx` and `components/chat/ChatIA.tsx` are wired to them. `ChatIA` announces the displayed conversation (`activerConversationContexte`) and `contexte_ajoute` is sent with every send, resend, regeneration, and edit.
- `lib/textesPanneauxContexte.ts`: texts in French and English.

## Speed

The lists (skills, connectors, library) load as soon as the bar appears, are cached, and refresh when a skill or a connector changes (`lib/invalidationContexteChat.ts`). The resources of a connector are read only when that connector is opened in the panel. Nothing here makes the model wait.

## Decisions by Bourama (7 December 2026)

- The colored names show in the input bar, not above it.
- The `@` panel is narrow too.
- Added items apply to the message and to the whole conversation (a standing mention set by the person, which the model must always take into account).
- `@` changes the model for all following messages, like the top picker.
