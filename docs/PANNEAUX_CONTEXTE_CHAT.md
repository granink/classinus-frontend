# Input bar panels: "/" to add context, "@" to choose the model

[English version] · [Français](PANNEAUX_CONTEXTE_CHAT.fr.md)

Request of 5 December 2026, reworked on 7 December 2026 (narrow panel with tabs, names in the bar, items kept for the whole conversation). The server part (the `contexte_ajoute` field and the resources route) is in the backend repository, see its `docs/API.md`.

## What the user sees

- Typing `/` at the start of a word opens a small narrow panel just above the input bar, the size of a menu, never as wide as the bar. It has five tabs, in this order: Skills, Connectors, Resources, Prompts, Library. Only the active tab shows its name, the others show their icon. The panel has a search bar under the tabs and filters on every letter (accents and capitals ignored). The bar and the text typed after the "/" are the same thing: writing in either one filters, and the other follows. Mouse, touch, and keyboard (arrows, Enter to pick, Tab and Shift+Tab to change tab, Escape to close) all work. No key reminder is shown.
- The Resources tab lists, at once, the resources of all our connected apps (GitHub, Notion, Vercel, Railway, Supabase and the others) and of all connected custom connectors: a click adds a resource. An app whose server offers no resources simply adds nothing to the list. The server routes are `/api/applications/{name}/resources` and `/api/applications/{name}/resource` for our apps, `/api/mcp-personnalises/{id}/...` for custom connectors; the panel tells them apart by the identifier (`app:name` for an app, see `lib/api.ts`). The Prompts tab (11 December 2026) does the same with the prompt templates (MCP prompts) these servers declare: a click adds the prompt, together with the connector that carries it. A server that declares no prompts adds nothing to the list. Server routes: `/api/applications/{name}/prompts` for our apps, `/api/mcp-personnalises/{id}/prompts` for custom connectors. The interface never reads a prompt's text: an added prompt tells the model to request it from its connector with `obtenir_prompt` (see the backend repository's `docs/API.md`). The Connectors tab starts with our connected apps, then the custom connectors: a click adds the connector itself.
- Typing `@` at the start of a word opens a panel, narrow too, to choose the model of THIS question only (decision of 10 December 2026, see below). It lists all the models like the model picker at the top of the chat, without its filters and without provider titles: the available models first, the locked ones below, separated by a line. A locked model shows its lock (or badge) and leads to the Plans page. It filters while the person types.
- A `/` or `@` inside a word (an e-mail address, a link, a path) opens nothing.
- What is attached shows in the input bar itself: icon (connector logo, Skills icon or file format icon) and name on a neutral background, with no color per type, and a small cross to remove it. Forced web search and attached location show the same way (next message only). Nothing shows while nothing is attached.
- On send (decision of 8 December 2026), the items leave the bar and attach to the message. They show above the text in the message bubble and are written in a context block at the end of the stored message, so they reappear after a page reload. The model uses them depending on the request.
- Each conversation has its own list. It is kept in the browser session (`sessionStorage`), so it survives a page reload but not closing the tab. A resent, regenerated, or edited question reuses the items of its message.
- Both panels also work in the full screen input. Only one panel is open at a time (the one of the bar is hidden while the full screen is open).

## Where things live

- `lib/contexteAjoute.ts`: the list of items of the displayed conversation (one list per conversation, kept in `sessionStorage`), trigger detection, accent free filtering, and the shape sent to the server. Checked by `tests/verifier-contexte-ajoute.mjs`.
- `components/chat/contexte/`: `useDonneesContexte.ts` (loading and caching the lists), `useSaisieContexte.ts` (keyboard and choices), `PanneauSaisie.tsx` (the narrow tabbed panel, anchored with `FlottantAncre`), `ContexteDansBarre.tsx` (what is attached, in the bar).
- `components/chat/BarreDeSaisie.tsx` and `components/chat/ChatIA.tsx` are wired to them. `ChatIA` announces the displayed conversation (`activerConversationContexte`) and `contexte_ajoute` is sent with every send, resend, regeneration, and edit.
- `lib/textesPanneauxContexte.ts`: texts in French and English.

## Speed

The lists (skills, connectors, library) load as soon as the bar appears, are cached, and refresh when a skill or a connector changes (`lib/invalidationContexteChat.ts`). The resources and prompts of all our apps and connectors are read only when the Resources or Prompts tab is displayed, in the "/" panel or in the "+" menu. Nothing here makes the model wait.

## Decisions by Bourama (7 December 2026)

- Attached items show in the input bar, not above it.
- The `@` panel is narrow too.
- Added items applied to the message and to the whole conversation (replaced on 8 December 2026: they now attach to the message at send).
- `@` changed the model for all following messages, like the top picker (replaced on 10 December 2026: it now applies to one question, see below).

- Clicking an attached item opens it: connector panel, file, resource or prompt in the side reader. The "/" panel stays open after adding and closes on an outside click. In the sent message, the items of the bubble are clickable too and open the same way (a skill and the entry of one of our apps in the Connectors tab have nothing to open, so they are not clickable; a resource of one of our apps opens in the reader like any other). A prompt opens in the reader as Markdown, read from the connector on click (`/prompt` route). If it has required arguments, its text depends on their values: the reader then shows its description and the list of its arguments.

## The "Add context" button of the "+" menu (8 December 2026)

- The "+" menu of the input bar ends with an **Add context** button. It adds the same items as the "/" panel (Skills, Connectors, Resources, Prompts, Library) without typing.
- With a mouse: hovering the button opens the list of the four types, hovering a type opens its content next to it. Nothing closes while the pointer stays on the button, on one of the panels, or on its way from one to the other (short grace delay). Clicking adds an item, or pins the panel: it then closes only on an outside click, Escape, or when the "+" menu is closed, so several items can be added in a row. An added item shows a check mark.
- On touch (no hover): a tap opens one panel with the five tabs, same lists.
- Same data and same cache as the "/" panel (`useContexteMenu.ts` reuses `useDonneesContexte.ts`), same items sent with the message. Not shown in the live channel "+" menu.
- The Resources and Prompts tabs of the menu show those of all our apps and custom connectors at once, like the "/" panel. A note appears when a server cut its list at its limit (type "/" in the bar to search) and when some apps or connectors did not respond (with a Try again button), so a missing resource or prompt is never silent.
- Files: `components/chat/contexte/EntreeContexteMenuPlus.tsx` (button and panels, anchored with `FlottantAncre`, marked `data-menu-plus-flottant` so the outside click of `components/chat/barre/MenuPlus.tsx` ignores them), `components/chat/contexte/useContexteMenu.ts` (lists), texts in `lib/textesPanneauxContexte.ts`.
- The **Applications** button of the input bar (layers icon, the same as the menu entry) no longer opens a list of apps: a click opens the same panel as typing "/" (it writes a "/" at the cursor), a second click closes it. Apps are now chosen in the Connectors tab of that panel.

## Context button of the input bar and per-question model (10 December 2026)

- The **Add context** button of the input bar (layers icon, next to the response mode) is now the very same component as the "Add context" entry of the "+" menu (`EntreeContexteMenuPlus.tsx`, `variante="icone"`). With a mouse, hovering opens the four types, hovering a type opens its list next to it, a click pins the panel and a second click on the button closes it. On touch, a tap opens the bottom panel with four tabs on a phone, and the floating tabbed panel on a computer screen with touch. It no longer writes a "/" in the text.
- Every list has a **search bar** (`ChampRecherche.tsx`): in the hover cascade, in the tabbed panels, and in the "/" panel. In the "/" panel the bar mirrors what is typed after the "/" in the input (`changerRequete` in `useSaisieContexte.ts`), so both ways of typing filter the same list. The panel stays open while the search bar has the focus. When the focus moves from the text field to the bar (and back), the panel stays open: `surFlou` and `surFlouRecherche` in `useSaisieContexte.ts` change both focus states in the same render, otherwise the panel closed between the two and the bar disappeared before receiving the typing.
- The `@` panel shows all the models (`modelesDisponibles` then `modelesReserveAbonnement`, passed by `ChatIA` to `BarreDeSaisie`), in the provider order of the top picker, no provider titles, no filters: the available ones on top, the locked ones below a separator line, as in `SelecteurModeleHaut.tsx` (which exports `libelleVerrou` and `libelleBadge` for it). Choosing one does **not** change the top picker: `definirModeleQuestion` in `lib/contexteAjoute.ts` keeps it for the next question only. It shows in the input bar as a chip (`@`, provider logo, name, small cross), like an attached item.
- On send, the chip leaves the bar, the request carries `modele` = the chosen model (instead of the top picker's model) and the chip stays in the user bubble with its logo. It is written at the end of the stored message (section `[Modèle choisi pour cette question]`, read by `separerBlocContexte`), so it reappears after a reload. A resent, regenerated, or edited question reuses its model. The model that answered still shows under the answer (`SignatureModele`).
- Checked by `tests/verifier-contexte-ajoute.mjs`.
