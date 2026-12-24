# Account-only buttons in the chat input bar

[English version] · [Français](COMPTE_REQUIS_CHAT.fr.md)

A visitor without an account used to see an error after picking a file, because the server refuses every upload without an account. Now the button itself explains it.

- The buttons stay visible. A click opens the existing window `CompteRequisModal` ("Create an account or sign in to ...") before anything else happens.
- Guarded actions: attach a file, take a photo, draw, voice dictation, voice mode. Writing (within the visitor limit), web search, location and formulas stay free.
- Logic: `components/chat/barre/useExigerCompte.tsx`, used once in `BarreDeSaisie.tsx`. It reads the session with `useIdentifiantCompte`. While the session is not yet read, nothing is blocked (the server stays the last guard). The window is rendered in a portal on `document.body`, so no parent can hide it.
- The same bar serves the full page, the floating chat and the bottom panel on phones, so one change covers them all.
- The "/" panel needs no guard: for a visitor its lists are simply empty. Connecting an application happens in the Connections page, which already shows an account prompt.
- Texts live in `lib/i18n/interface.ts` with their English version.

Other pages and buttons that need an account are handled one by one, after the chat.

Expired session: when the server refuses the token, the app closes the session on the device after Supabase confirms it (`lib/sessionRefusee.ts`), so the buttons above then ask for an account. Other pages follow the rule "Anything that needs an account must ask for one" in CLAUDE.md.
