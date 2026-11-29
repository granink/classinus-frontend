# Sign up and sign in as pages, not a panel

[English version] · [Français](CONNEXION_EN_PAGE.fr.md)

Request of 29 November 2026. When an action needs an account, Classinus no longer opens a small "Account required" window on top of the page. It opens the real sign up page, inside the app, with the sidebar and the chat docked on the right like on every other page.

## Behaviour

- `CompteRequisModal` (`components/CompteRequisModal.tsx`) no longer draws anything. When it appears, it sends the person to `/inscription?retour=<current page>` and immediately calls `onFerme`, so the caller's "account required" state goes back to false. The roughly 30 callers keep their current code.
- `/inscription` is still the default page, as decided before: the default form is account creation. A link on the page leads to `/connexion` ("Already have an account? Sign in"), and `/connexion` has the matching link back.
- The pages `/inscription` and `/connexion` keep the same addresses but now live in the `(app)` route group (`app/(app)/inscription/page.tsx`, `app/(app)/connexion/page.tsx`). They are therefore shown inside the app shell: sidebar, page header, and the chat docked on the right (`pageAccepteChatLateral` accepts them, see [Chat docked on the right of the pages](./CHAT_LATERAL.md)).
- Coming back: once the account is created or the person is signed in, the app returns to the page where the account was required (the `retour` parameter, internal paths only, see `lib/cheminRetour.ts`). Without a `retour`, it goes to `/`. The Google button also receives the return path.
- If the person is already on `/inscription` or `/connexion`, nothing opens (no loop).
- The text "Create an account to continue." that the old window showed is no longer displayed. The `texte` and `zIndex` properties of `CompteRequisModal` are kept only so the callers do not change.

## Where the code lives

- `components/CompteRequisModal.tsx`: the redirect.
- `lib/cheminRetour.ts`: `cheminRetourSur` (internal path check) and `adresseAvecRetour` (page address with its return path).
- `app/(app)/inscription/page.tsx` and `app/(app)/connexion/page.tsx`: the two pages, now without their own full screen wrapper (the app shell already handles the phone safe areas).
- `app/(app)/layout.tsx`: comment updated, `/connexion` and `/inscription` are now inside the group.

## Points to watch

- A guest who reaches the guest message limit in the full screen chat page goes to `/inscription` and comes back to `/chat`. The guest conversation may not be kept; to verify on a real device.
- Other screens still outside the app shell: terms, copyright, OAuth consent, password reset.
