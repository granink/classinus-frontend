# Settings: Preferences screen

[English version] · [Français](PARAMETRES_PREFERENCES.fr.md)

How the Preferences screen (`/parametres/preferences`) is organized, changed on 21 December 2026 (Settings audit, batch B).

Reminders moved to the Notifications screen on 21 December 2026 (see `PARAMETRES_SECURITE.md`).

## Groups

The settings are split into titled groups instead of one long column. `components/GroupeParametres.tsx` draws a group: a small uppercase title above rows separated by a thin line.

| Group | Contents |
| --- | --- |
| Appearance | Theme (three previews), interface language |
| Classinus | Automatic reader opening, teaching mode, "I am a teacher" (only when Desktop is visible) |
| Code | Error translation language, automatic error translation |
| This computer | Start with Windows, update, phone relay (installed PC app only) |

The first three come from `components/ParametresPreferences.tsx`. The fourth is added by the page, through `components/GroupeCetOrdinateur.tsx`. It renders nothing, title included, outside the installed PC app.

## Components

- `components/ReglageInterrupteur.tsx`: one two-state row (title, short description, `Interrupteur`, status feedback). Every switch row of the screen uses it.
- `components/ChoixThemeApercu.tsx`: the theme choice. Each option is a small preview (light, dark, or half and half for System). The preview colors are fixed on purpose, because a "Light" preview must stay light when the app is dark. They are the values of `app/globals.css`, to be updated here if the palette changes. The selected option uses the neutral selected look (`bg-dj-choisi`).
- `components/GroupeParametres.tsx`: the group title and its rows.

## Languages

Both language settings use `SelectPersonnalise`. Changing the interface language also aligns the error translation language (`definirLangueInterface` in `lib/contexteStatutUtilisateur.tsx`); the error language can then be changed on its own in the Code group. The saved value stays the French name sent to the server; the label follows the interface language (`libelleLangueErreurs` in `lib/languesTraductionErreurs.ts`).

## Skeleton and translations

- `components/ParametresPreferencesSkeleton.tsx` mirrors the three groups. Update it with every change to the screen.
- Every visible text has its English version in `lib/i18n/interface.ts`, including the texts of the PC cards and their dynamic update messages (regular expressions at the end of the file).
