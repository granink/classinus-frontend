# Getting-started path

[English version] · [Français](PARCOURS_DEMARRAGE.fr.md)

After signing up, a person is guided through a short path so Classinus knows them a little and follows their rules and style from the first message. Every step can be skipped, and everything can be changed later.

## Steps

One question per screen, a progress bar, and four exits on every screen: **Continue**, **Skip**, **Back** and **Later** (leaves the whole path).

1. **First name.** Prefilled from the account name. Written to the memory file `vous/Profil`; the first name is also placed in its one-line summary, the only part of memory the model always receives.
2. **What the person wants to do** (several choices plus a free field). Written to `vous/Profil`.
3. **Style.** Informal or formal address (French only), tone, and answer length. Address and tone become **Style** items of Configuration; length sets the existing answer mode (Short, Balanced, Detailed).
4. **Rules.** Four example rules to pick and a free field. They become **Rule** items of Configuration.
5. **Import from another AI** (optional, existing component `ImportDepuisAutreIA`).
6. **End screen.** What was saved and what was skipped, then "Start chatting" opens a new conversation with a first message prefilled from the first chosen use.

Each step is saved as soon as Continue is pressed, so leaving halfway loses nothing. Going back and continuing again never creates duplicates: Style items are found by name and updated, Rules already present are not added again.

## What the model receives

No new prompt mechanism: Rules and Styles of Configuration are already given to the model with every message, and the memory summary is already injected. The chat memory instruction now also asks the model to call the person by the first name found in the summary of `vous/Profil` (`core/memoire_eleve.py` on the server).

## Where it starts

- A new account goes to `/demarrage` right after sign-up.
- Other accounts (older, or created with Google) see a small invitation at the top of the chat: never seen, left halfway, or steps skipped. "Not now" hides it until the next session.
- The page `/demarrage` can be opened at any time to redo or finish the path. It is reserved to accounts.

## State

The state lives on the account (`profiles.parcours_demarrage`, JSON: `etat` `en_cours`, `termine` or `reporte`, `etape`, `passees`), read once with `/moi/statut` (`lib/contexteStatutUtilisateur.tsx`) and written with `PATCH /api/profiles/me`. It follows the person on any device. `null` means the path was never seen.

## Code

- Screens: `components/parcours/` (container `ParcoursDemarrage.tsx`, one file per kind of step, `InvitationParcours.tsx` for the invitation).
- Logic and calls: `lib/parcoursDemarrage.ts`. Texts in French and English: `lib/i18n/textesParcours.ts`.
- Server: `api/parcours_demarrage.py` (`POST /api/parcours-demarrage/profil`), `core/parcours_demarrage.py`, migration `2026_12_17_profiles_parcours_demarrage.sql`.
