# Input bar panels: "/" to add context, "@" to choose the model

[English version] · [Français](PANNEAUX_CONTEXTE_CHAT.fr.md)

Request of 5 December 2026. The server part (the `contexte_ajoute` field and the resources route) is in the backend repository, see its `docs/API.md`.

## What the user sees

- Typing `/` at the start of a word opens a filterable panel just above the input bar: skills, connected apps, library files, and, by opening an app with its arrow, that app's resources. It filters on every letter (accents and capitals ignored). Mouse, touch, and keyboard (arrows, Enter or Tab to pick, Right arrow to open an app, Escape to close) all work.
- Typing `@` at the start of a word opens a filterable panel to change the model. It behaves like the model picker at the top of the chat: the chosen model stays for the following messages, and a locked model leads to the Plans page.
- A `/` or `@` inside a word (an e-mail address, a link, a path) opens nothing.
- What was added shows above the input bar, grouped by type, with a button to remove each item and one to collapse the list. Nothing shows while nothing is added.
- The items belong to the message being written: they leave with it, then the list is emptied. A resent, regenerated, or edited question reuses its items (kept in memory on the message, so not after a page reload).
- Both panels also work in the full screen input. Only one panel is open at a time (the one of the bar is hidden while the full screen is open).

## Where things live

- `lib/contexteAjoute.ts`: the draft list, trigger detection, accent free filtering, and the shape sent to the server. Checked by `tests/verifier-contexte-ajoute.mjs`.
- `components/chat/contexte/`: `useDonneesContexte.ts` (loading and caching the lists), `useSaisieContexte.ts` (keyboard and choices), `PanneauSaisie.tsx` (the panel), `BandeauContexteAjoute.tsx` (the list of added items).
- `components/chat/BarreDeSaisie.tsx` and `components/chat/ChatIA.tsx` are wired to them. `contexte_ajoute` is sent by the normal send, by a resend, by a regeneration, and by an edit.
- `lib/textesPanneauxContexte.ts`: texts in French and English.

## Speed

The lists (skills, connectors, library) load as soon as the bar appears, are cached, and refresh when a skill or a connector changes (`lib/invalidationContexteChat.ts`). The resources of a connector are read only when that connector is opened in the panel. Nothing here makes the model wait.

## Defaults waiting for confirmation

- `@` changes the model for all following messages, like the top picker.
- Added items count for the current message only.
