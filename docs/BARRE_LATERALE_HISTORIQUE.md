# Sidebar: history in the sidebar, chat pushed to the right

[English version] · [Français](BARRE_LATERALE_HISTORIQUE.fr.md)

Request of 27 November 2026.

## What the user sees (desktop, chat page)

- **The conversation history is shown directly in the sidebar**, under the navigation icons (Dashboard, Desk, Library...), instead of a floating window opened from an "History" button. The list keeps pinned conversations, rename, delete and loading the next conversations while scrolling. A small button next to the "History" title opens the full screen history.
- **The open sidebar pushes everything to the right**, whether a page, the reader or the chat. The sidebar opens on hover and covers nothing: the content narrows by the same width, with a smooth transition. (Chat on 27 November 2026, everywhere since 5 December 2026.)
- **A narrow icon rail stays visible when the sidebar is closed.** There is no "History" button: hovering opens the sidebar and the list appears.
- **Only the top and bottom of the sidebar stay fixed.** At the top, the Classinus name and its line. At the bottom, a line followed by Install, More and the profile, with a “Subscribe” pill to its right when the sidebar is open. “Download for PC” is inside “More”. Everything between the two lines (sections, history) scrolls together and disappears sharply at the line, with no fade. (Request of 28 November 2026.)
- **“Create”** (pencil icon) opens a new conversation from any page: to the right of the Classinus name, visible on every page when the sidebar is open; when it is closed, it stays below the logo on the chat page only. On large screens the new chat opens on the right; on phones, full screen (the button is also at the top of the More menu). With the sidebar closed, buttons without sub-sections (Dashboard, Editor, and Create on the chat page) show their name on hover. Only pinned conversations keep the small bubble before their title. (Request of 6 December 2026.)
- **When the chat is closed**, a small bird head stuck to the middle of the right edge opens it; the chat slides in from the right and goes back there when closed.
- **Hovering a conversation** (mouse) shows a bubble with its full name and, underneath, the full date with weekday and time.
- **A conversation from today** shows the elapsed time ("just now", "12 min ago", "3 h ago") instead of a date, on the line and in the bubble; it refreshes every minute.
- **The sidebar stays open while a conversation is being edited** (three dots menu open, rename field, delete confirmation), even if the mouse leaves it. It folds back once the edit ends and the mouse is away.

On a very short screen the scrolling part keeps a minimum height and the whole sidebar scrolls: nothing overlaps.

## On phones

- **The conversation list is shown directly in the menu**, below the sections, with no "History" button. As on desktop, the Classinus name and its line stay at the top, a line followed by Download, More and the profile stay at the bottom, and everything else scrolls together.
- **Tapping "Create" closes the menu** and shows the empty chat. (Request of 28 November 2026.)
- **A long press on a conversation** shows the bubble (full name and date) above the line; it closes when you touch elsewhere or scroll. A short tap opens the conversation.
- **The menu closes as soon as a conversation is chosen**, from its list or from the full screen history. Tapping the conversation already open closes it too. (Request of 28 November 2026.)
- **A swipe to the right opens the menu**, from anywhere on the chat screen, in addition to the button. (Request of 28 November 2026.)

The swipe does nothing when another gesture comes first: a code block, a table or a row of images already moved to the right (once back at the start, the next swipe opens the menu), a slider, a field being typed in, selected text, a small menu of the input bar or a window open over the chat, a page zoomed with two fingers. Interactive widgets keep their own gestures.

## What does not change

- On phones, the menu is still a drawer drawn over the chat.

## History list behaviour (18 December 2026)

- **No ellipsis, no date on the line.** In the sidebars a conversation shows only the first three words of its title. The "…" that the server adds to titles longer than 80 characters is never shown, neither in the list nor in the hover bubble, which shows the whole title. The full screen history keeps the whole title. The date and time are only in the hover bubble.
- **Titles use the whole line.** The options button only appears over the end of the line on hover (it no longer keeps an empty column), and the fade at the end of a title is short, so the first words stay readable. The bottom of the list keeps a fixed height while more conversations load, so the panel does not shake.
- **Folding never stops the loading.** Folding a group or a line while more conversations exist keeps loading the next ones, so the titles of the following groups are visible as if everything were loaded.
- **The open conversation is found again.** When the panel opens, the list loads the pages needed (up to 15) and centres the line of the open conversation.
- **Pinned conversations.** The Pinned section stays open or closed as it was left (saved in the browser). A pinned conversation moves up or down by dragging its handle (mouse or finger) or with Move up and Move down in its menu. The order is saved by the server (`PUT /api/historique/{agent_id}/epingles/ordre`).

## Where it lives

- `components/AppSidebar.tsx`: the box `data-rail-lateral` reserves the width of the sidebar. It follows the open or closed state of the sidebar, which is what pushes the content.
- `components/chat/ListeHistorique.tsx`: the `onOccupe` property tells the sidebar when a line is being edited; the `defilementParent` property says that the sidebar area is what scrolls, and is used to load the next conversations.
- `components/chat/BulleFil.tsx`: the hover bubble of a conversation.
- `lib/datesHistorique.ts`: line and bubble dates, in French and English.
- `lib/useGlissementOuvreMenu.ts`: the swipe that opens the menu. It listens to the area marked `data-zone-glissement-menu` (`components/chat/ChatSection.tsx`). A small menu laid over the chat carries `data-sans-glissement` to suspend the gesture.
- The `onChoisirActive` property of `ListeHistorique` and `HistoriquePleinEcran` closes the menu when the conversation already open is tapped.

## Known trade-off

Because the sidebar opens on hover and pushes the content, the content width changes each time the mouse enters or leaves the sidebar. This was the explicit choice of Bourama (27 November 2026, extended to every screen on 5 December 2026).
