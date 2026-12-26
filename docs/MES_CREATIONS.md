# My creations (Perso)

[English version] · [Français](MES_CREATIONS.fr.md)

Added at Bourama's request (code written on 6 December 2026, put on main on 10 December 2026). One section of Perso, **My creations**, files everything the AI has created in the person's conversations: animations (```animation blocks, the video player) and revision sheets (```fiche blocks).

## Decisions

- **One section, two tabs** (Animations, Sheets), using the same `OngletsSegment` component as the Configuration tabs.
- **Automatic filing.** Nothing to save. Every creation shows up by itself.
- **Old creations are found too**, because they are already inside the conversation history.
- **A creation disappears with its conversation.** There is no second copy: deleting a conversation deletes its creations. This is a deliberate choice.
- **The address matches the displayed name**: `/perso/mes-creations`. On 10 December 2026 Bourama chose to put it in Perso rather than bring the Library back into the menu (the Library was split on 28 November into Perso and Community).
- When an answer was regenerated, only the version shown in the chat is listed (decision of 10 December 2026), to avoid duplicates. The server applies the same rule as the chat (`core/versions_affichees.py` in classinus-backend, mirroring `construireMessagesDepuisHistorique` in `components/chat/BulleMessage.tsx`).

## How it works

- Server: `GET /api/creations?type=animation|fiche&page=N` (`api/creations.py` in classinus-backend). It reads `historique_conversations` (assistant messages containing the block), extracts the complete blocks with a regular expression, and returns them from newest to oldest, 12 messages per page. Messages whose version is not the displayed one are dropped, so a page can come back empty while more remain: the site then keeps loading pages (up to 10 in a row) until it finds a creation or reaches the end. A block that was never closed (an interrupted answer) is ignored. No new table, so nothing to add to account deletion (`core/purge_compte.py`) or to the data export.
- Site: `components/creations/` (`EspaceMesCreations.tsx` for the tabs, `ListeCreations.tsx` for loading and the empty/error states, `CarteCreation.tsx` for one creation). Each creation goes through the same renderer as chat answers (`RenduMarkdownAutonome`), so an animation keeps its video download. The player is only mounted when the card is near the screen, and the next page loads when the bottom of the list becomes visible.
- Texts: `lib/i18n/textesCreations.ts` (French and English). Section name, help bubble and route are in `lib/sectionsBibliotheque.tsx`, `lib/routesPersonnaliser.ts`, `lib/aideSections.tsx`, `app/(app)/perso/mes-creations/page.tsx` and the dictionary `lib/i18n/interface.ts`.

## Related change: animations and subtitles

In the same piece of work, the instructions given to the AI (`core/profils_agents.py` in classinus-backend) were rewritten:

- The AI chooses by itself between the animation player and an interactive widget, based on what must be animated and on what the person wants to understand or do. If the person clearly names one of the two, it follows that choice.
- It always writes a short subtitle per part, unless the person asks for no subtitles, and it never relies on the text under the animation in the chat: the video must be understood on its own.
- In the downloaded 16:9 video, subtitles are now shown in a band at the bottom (`components/chat/animation/styleRenduVideo.ts`). Without subtitles, the scene fills the whole picture as before. The 2 minute limit per video is unchanged.

## Update of 26 December 2026

The Perso section is gone. Creations is a section of the Library and also holds products (`/perso/mes-creations?onglet=produits`). Skills, Configuration, Memory and Plugins (formerly "MCP apps") live in Settings, under "Personalize"; their `/perso/...` addresses open the Settings window. Desktop or phone layout depends on the device (`lib/versionPc.ts`): a computer keeps the desktop layout even in a small window.
