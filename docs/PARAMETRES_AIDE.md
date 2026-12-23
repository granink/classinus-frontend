# Settings: Help, About and Report a problem

[English version] · [Français](PARAMETRES_AIDE.fr.md)

Layout of the Help (`/parametres/aide`) and About (`/parametres/a-propos`) screens, changed on 21 December 2026 (Settings audit, batch D).

## Help: a gateway

The screen is no longer a list of topics written in the code. It has four rows, in the style of the Settings home (bare rows, a line after the icon):

| Row | Destination |
| --- | --- |
| Documentation | `/documentation` (articles written from `/admin/blog`) |
| What's new | `/news` |
| Ask Classinus a question | the chat |
| Report a problem | `components/SignalerProblemeModale.tsx` dialog (accounts only) |

Topic texts stay in `lib/aideSections.tsx`, because the "i" bubbles use them. The "Learn more" link of a bubble leads to the documentation when the topic has a page (`lienDecouvrir`). Otherwise it leads to `/parametres/aide?aide=<id>`, and the screen then shows that topic's text at the top. Topics concerned today: accessibility, audit and corrections, broadcast, write a subject, reminders, connect Claude. Once they have a documentation page, setting `lienDecouvrir` is enough.

## Report a problem

- The message goes to `POST /api/signalements` with type `probleme_application` (`signalerProbleme` in `lib/api.ts`). Maximum length: 4000 characters, the same on the server (`LONGUEUR_MAX_PROBLEME`).
- Name and email come from the account, on the server, never from the form. No declaration of good faith. Without an account the server answers 401.
- It arrives in the admin reports screen (`components/EspaceAdminSignalements.tsx`), with a "Problem" label. It is marked "handled" (action `traite`), never "removed".
- No migration: the `signalements_bibliotheque` table has no constraint on `type_signalement`.

## About

- The legal pages (terms, copyright, privacy) are real links.
- The Classinus star and comments are no longer on this screen.
- The "App version" line comes from `lib/versionInstallee.ts`. It only appears on phone and PC, and stays absent on the web or when the version cannot be read.

## Translations

Every visible text has its English version in `lib/i18n/interface.ts` ("Version de l'appli : X" is a regular expression at the end of the file).
