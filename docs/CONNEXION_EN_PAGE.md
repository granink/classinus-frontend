# Sign up and sign in as real pages of the app

[English version] · [Français](CONNEXION_EN_PAGE.fr.md)

Request of 30 November 2026. The sign up page (`/inscription`) and the sign in page (`/connexion`) are real pages of the app: the sidebar is there, the chat stays docked on the right, and the form is the page itself, not a card or a panel.

## Behaviour

- The two pages keep the same addresses but live in the `(app)` route group (`app/(app)/inscription/page.tsx`, `app/(app)/connexion/page.tsx`), so they are shown inside the app shell: sidebar, page header, and the chat docked on the right (`pageAccepteChatLateral` accepts them, see [Chat docked on the right of the pages](./CHAT_LATERAL.md)).
- The form (Google button, email or phone, password) is laid out directly on the page background. There is no bordered card with a shadow any more, no logo and no "Classinus" name above it, and spacing is tightened so the page fits on one screen without scrolling. The loading skeleton follows the same layout.
- The title is a welcome message instead of "Create an account" or "Sign in": "Welcome to Classinus" on sign up and "Welcome back to Classinus" on sign in (English entries in `lib/i18n/interface.ts`).
- The chat stays open when the person goes to these pages from the full screen chat. Every entry point calls `useGarderLeChatOuvert` (see `lib/useGarderLeChatOuvert.ts`) just before navigating, like the sidebar sections do: the "Sign in" button of the sidebar and of the command palette, the "Sign in" and "Create an account" buttons of the home screen (`BoutonsCompteVisiteur`), and the "Sign in" button of the chat error banner (`BandeauErreurReponse`).
- The "Account required" window (`CompteRequisModal`) is unchanged.

## Where the code lives

- `app/(app)/inscription/page.tsx` and `app/(app)/connexion/page.tsx`: the two pages, without their own full screen wrapper (the app shell already handles the phone safe areas).
- `app/(app)/layout.tsx`: comment updated, the two pages are now inside the group.
- `components/AppSidebar.tsx`, `components/PaletteCommandes.tsx`, `components/BoutonsCompteVisiteur.tsx`, `components/chat/BandeauErreurReponse.tsx`: the entry points that keep the chat open.

## Points to watch

- Other screens still outside the app shell: terms, copyright, OAuth consent, password reset.
- On a phone or in a window narrower than 768 px, navigation is unchanged (the chat is not docked there).
