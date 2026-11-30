# Reserved top line of the full screen chat

[English version] · [Français](LIGNE_CHAT_PLEIN_ECRAN.fr.md)

Request of 28 November 2026. On a computer, the full screen chat page has its own full width line at the top, like every other page, instead of a model button floating over the messages.

## Behaviour

- Same height and same bottom line as the page header (`components/EnTeteApp.tsx`), so the chat page looks like the other pages. The messages start right below the line: nothing passes behind it any more, and the soft fade at the top of the messages is gone on a computer.
- On the left: the title of the open conversation, on a single line (cut with an ellipsis when long), with its three dots. The menu is the same as in the history (Pin, Rename, Delete). Rename happens in the line itself; Delete asks for confirmation in a small card under the three dots. Deleting the open conversation starts a new one. A new conversation has no title yet, so only the model button shows.
- In the centre: the model button, with its list opening under the line (same component as the docked chat, `SelecteurModeleHaut.tsx` with `dansEntete`). It shows the model name followed, in grey and after a middle dot, by the applied effort level (for example "Claude Sonnet 5.5 · Medium"), with no chevron (request of 30 November 2026). A model with no effort setting shows only its name.
- On the right: room kept for the notification bell and the timers, which stay the global buttons fixed by `AppShell.tsx`, exactly like on the other pages. The line spans the chat and the reader beside it, and the reader opens below the line, so the bell and the timers always stay visible and are never hidden while the reader is open.
- Phone and narrow window (under 768 px): nothing changes. The model button still floats at the top with the hamburger, the bell and the timers, and the soft fade stays.

## Where the code lives

- `components/chat/EnTeteChatPleinEcran.tsx`: the line (title, three dots, rename, delete confirmation, model slot). Mounted only on a computer.
- `components/chat/ChatSection.tsx`: mounts the line above the chat and the reader and passes `enteteReservee` and the model slot to `ChatIA`.
- `components/chat/ChatIA.tsx`: with `enteteReservee`, no floating model row, no top fade, no extra top padding.
- `components/MasquerSiLecteurOuvert.tsx`: hides the bell and the timers while the reader is open, except on the chat page.
- `components/chat/ListeHistorique.tsx`: exports `MenuFil` (the three dots menu) and its constants, reused by the line. Its labels now exist in English.
