# Settings: sensitive actions, profile saving and password

[English version] · [Français](PARAMETRES_SECURITE.fr.md)

Rules for the Settings screens (`/parametres`), changed on 20 December 2026 and 21 December 2026 (Settings audit, batch E).

## Confirmation windows

- Export, sign out, clear memory and delete account never use `window.confirm` or `window.prompt`. They open `components/ConfirmationModale.tsx`, which follows the theme, animates in and out, closes with Escape, and keeps its error message inside the window.
- A confirmation can have several steps. Clearing the memory and deleting the account have two: the question, then typing a word (`OUBLIER`, `SUPPRIMER`). Only the last step runs the action.
- The two permanent actions sit in the "Danger zone" section of the Data category. Sign out is not part of it.
- `lib/confirmationOubliMemoire.ts` still uses the browser windows for the single-file "forget" action of the Memory screen. It is not migrated yet.

## Profile saving

- One Save button covers name, bio, age and public profile. It is disabled until something changes, and "Unsaved changes" is shown next to it.
- Going from "under 18" to "18 or older" asks for a confirmation before saving. The other direction does not.
- The public page link uses the saved value of the public profile switch, not the one being edited.

## Password

- The current password is checked first (a sign-in with the account's own email or phone). An account that only signs in with Google has no current password, so the field is not shown.
- The minimum length is `LONGUEUR_MINI_MOT_DE_PASSE` in `lib/reinitialisationMotDePasse.ts` (8), shared with the reset page. Sign-up is limited only by the Supabase server setting.
- Errors go through `messageErreurAuthentification(e, "changement")`. The raw Supabase text is never shown.
- The check lives in `lib/verifierMotDePasseActuel.ts`, shared with the email change. It signs in on a throwaway client that keeps nothing in the browser and signs out at once. With the app's own client, every check would open one more session in the account: it would show up as a fake device in "Connected devices" and replace the current session.

## Email address

- `components/ParametresEmail.tsx`. Supabase sends a confirmation link and only changes the address once it is opened (and, depending on the project setting, from the old address too). The current password is asked first.
- A Google-only account has no address of its own to change here: the screen says it is changed in the Google account.

## Connected devices

- `components/ParametresAppareils.tsx` lists the sessions of the account (`GET /api/mes-sessions`) and signs one out (`DELETE /api/mes-sessions/{id}`). The browser cannot read Supabase sessions, so two server-only SQL functions do it (`migrations/2026_12_21_securite_sessions_notifications.sql` in the backend). The IP address is never returned or shown.
- The current device cannot be signed out from the list (the server refuses it): use "Sign out" in the Account category.
- "Sign out everywhere" calls Supabase directly with the `global` scope, then goes back to the sign-in page. Access tokens already issued can stay valid for a short time, the server refuses a session that no longer exists.

## Notifications

- `components/ParametresNotifications.tsx` (`/parametres/notifications`). The categories and their state come from `GET /api/mes-notifications`; the screen only keeps their texts, and ignores a category it does not know yet. Reminders keep their profile setting (`notifications_proactives_actives`).
- To add a category: add it to `CATEGORIES_PAR_DEFAUT` in the backend `core/preferences_notifications.py`, pass `categorie="..."` to `envoyer_notification_push` where it is sent, then add its texts here and in `lib/i18n/interface.ts`.

## Switch and status feedback

- Every two-state setting uses `components/Interrupteur.tsx` (Preferences and public profile). It has a visible keyboard focus, a label for screen readers (`titre`) and an indicator inside the knob while saving (`enCours`).
- Setting confirmations and errors go through `components/RetourEtat.tsx` and its `useRetourEtat` hook. A success message fades out by itself after a few seconds. An error stays visible until the next action.
- In the profile screen, editing a field clears the feedback of the previous save.

## Account category layout

- The profile comes first (photo, name, bio, age, public profile), then the public page and contacts, then the Account section: email address (from the sign-in session), plan (links to `/abonnements`) and sign out. These are flat rows, with no card.
- Then, in framed groups: Preferences, Notifications, Memory, MCP apps and Privacy and security; Help and About; Export my data (a single bare row); the Sensitive area last. The phone and accessibility group stays where it was, hidden on the installed PC app.
- Memory and MCP apps take their name and icon from `lib/sectionsPersonnaliser.tsx`, so they follow any change made there.
