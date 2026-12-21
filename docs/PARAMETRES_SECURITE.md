# Settings: sensitive actions, profile saving and password

[English version] · [Français](PARAMETRES_SECURITE.fr.md)

Rules for the Settings screens (`/parametres`), changed on 20 December 2026.

## Confirmation windows

- Export, sign out, clear memory and delete account never use `window.confirm` or `window.prompt`. They open `components/ConfirmationModale.tsx`, which follows the theme, animates in and out, closes with Escape, and keeps its error message inside the window.
- A confirmation can have several steps. Clearing the memory and deleting the account have two: the question, then typing a word (`OUBLIER`, `SUPPRIMER`). Only the last step runs the action.
- The two permanent actions sit in their own "Sensitive area" block at the bottom of the home screen. Sign out is not part of it.
- `lib/confirmationOubliMemoire.ts` still uses the browser windows for the single-file "forget" action of the Memory screen. It is not migrated yet.

## Profile saving

- One Save button covers name, bio, age and public profile. It is disabled until something changes, and "Unsaved changes" is shown next to it.
- Going from "under 18" to "18 or older" asks for a confirmation before saving. The other direction does not.
- The public page link uses the saved value of the public profile switch, not the one being edited.

## Password

- The current password is checked first (a sign-in with the account's own email or phone). An account that only signs in with Google has no current password, so the field is not shown.
- The minimum length is `LONGUEUR_MINI_MOT_DE_PASSE` in `lib/reinitialisationMotDePasse.ts` (8), shared with the reset page. Sign-up is limited only by the Supabase server setting.
- Errors go through `messageErreurAuthentification(e, "changement")`. The raw Supabase text is never shown.

## Switch and status feedback

- Every two-state setting uses `components/Interrupteur.tsx` (Preferences and public profile). It has a visible keyboard focus, a label for screen readers (`titre`) and an indicator inside the knob while saving (`enCours`).
- Setting confirmations and errors go through `components/RetourEtat.tsx` and its `useRetourEtat` hook. A success message fades out by itself after a few seconds. An error stays visible until the next action.
- In the profile screen, editing a field clears the feedback of the previous save.

## Home screen layout

- The account card comes first: photo, name with the plan name, email, then the Subscription row (links to `/abonnements`) and Sign out. The email comes from the sign-in session, the plan name from the profile.
- Then, in framed groups: Preferences, Memory, MCP apps and Privacy and security; Help and About; Export my data (a single bare row); the Sensitive area last. The phone and accessibility group stays where it was, hidden on the installed PC app.
- Memory and MCP apps take their name and icon from `lib/sectionsPersonnaliser.tsx`, so they follow any change made there.
