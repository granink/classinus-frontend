# Settings: screen layout

[English version] · [Français](PARAMETRES_PREFERENCES.fr.md)

Settings layout, changed on 26 December 2026. Settings is a window (`components/parametres/FenetreParametres.tsx`): categories on the left, content on the right.

## One shape only: flat rows

No card and no frame. Every screen is made of titled sections (`components/GroupeParametres.tsx`) and rows (`components/LigneReglage.tsx`): title and description on the left, control on the right, a thin line between rows. Anything new in Settings uses these components.

- `LigneReglage`: a value, a field, a list, a button.
- `LigneNavigation`: the whole row is clickable, a button on the right shows it.
- `ReglageInterrupteur`: a row with a switch.
- `SqueletteLigne` and `SqueletteGroupe`: the loading state with the same shape.

## Preferences sections

| Section | Content |
| --- | --- |
| Appearance | Theme (list), interface language |
| Chat | Automatic reader opening |
| Teaching | Teaching mode, "I am a teacher" (only when the Office is visible) |
| Code | Error translation language, automatic error translation |
| This computer | Start with Windows, update, phone relay (installed PC app only) |

The first four come from `components/ParametresPreferences.tsx`, the last one from `components/GroupeCetOrdinateur.tsx`. Outside the installed PC app it shows nothing, title included.

## Other categories

| Category | Sections |
| --- | --- |
| Account | Profile, Public page, Contacts, Account (address, plan, sign out) |
| Notifications | When Classinus notifies you, Reminders |
| Privacy and security | Account sign in (the form unfolds under its row), Connected devices |
| Data | My data, Danger zone |
| Help and support | Learn more, Get help |
| About | Legal, Project |

## Languages

Both language settings use `SelectPersonnalise`. Changing the interface language also aligns the error translation language (`definirLangueInterface` in `lib/contexteStatutUtilisateur.tsx`); the error language can then be changed on its own in the Code group. The saved value stays the French name sent to the server; the label follows the interface language (`libelleLangueErreurs` in `lib/languesTraductionErreurs.ts`).

## Skeleton and translations

- `components/ParametresPreferencesSkeleton.tsx` follows the sections. Update it with every change of the screen.
- Every visible text has its English version (`lib/i18n/`).
