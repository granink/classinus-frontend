# Hidden sections, Community and Perso workstream (interface)

**English version** · [Version française](README.fr.md)

Opened on 28 November 2026 at Bourama's request. Branch `feature/sections-communaute-perso`, created from `main`, in both repositories. **The work is not finished: do not merge it into `main` as it stands.**

| Document | Content |
| --- | --- |
| This page | The request, the decisions and the status |
| [What is done](FAIT.md) | Changes already in the branch |
| [What remains](RESTE_A_FAIRE.md) | Everything missing, with pointers to resume |

The server side is described in the same folder of the `classinus-backend` repository.

## The request

Hide some parts of the interface and disable them on the server, **without deleting code** (deletion would be too expensive). Add a "Communauté" (Community) section and rename "Personnaliser Classinus" to "Perso".

## Bourama's decisions

### Menu

| Screen | Entries |
| --- | --- |
| Desktop | Dashboard, Editor, Community, Higgsfield, Perso |
| Phone bottom bar | Editor, Community, Higgsfield, Perso |

The chat drawer on phones, floating windows, the desktop chat rail and the "More" menus follow the same organization.

### Sections

| Section | Content |
| --- | --- |
| Editor | The code editor, on its own, one click away |
| Community | Library (public), Articles (coming soon), Products (coming soon), Skills (public). Nothing else |
| Higgsfield | Unchanged |
| Perso | Documents (former personal library), Skills (former "Mes skills"), Memory (former "Ma mémoire"), Configuration, MCP apps (former "Connected applications") split into two sub tabs |

The Articles and Products rows are greyed out with a "Bientôt" tag; tapping them shows "Cette section arrive bientôt".

### Hidden and disabled parts

1. The Bureau, except the code editor: weekly audit, my codes, curriculum and public curriculum catalogue, enter a code, schools, reports.
2. Codes everywhere: the "Depuis un code" library tab, the "Codes" tabs in skills and Configuration, linking a folder or skill to a code, the "Code enseignant" row in chat settings, the teacher report flag under answers.
3. Phone folders.
4. The whole Concentration section.
5. Phone capabilities and Accessibility.
6. Reminders: the screen **and** the AI's ability to schedule them.
7. The phone chat shortcuts "Dossier du phone" and "Temps d'écran", with no replacement.

### Other decisions

* Minors without a code are no longer blocked in the chat.
* The app update card sits directly on the Settings home page, outside any sub section.
* Update shortcuts, help texts and the Découvrir pages, in French **and** English.

### Kept (outside the request)

* Chat timers.
* Android screen vision.
* Content reporting in the public library (`api/signalements`), which is a different system.

## Status on 29 November 2026

| Part | Status |
| --- | --- |
| New menu, Community, Perso, MCP apps | Done |
| Hiding in the app (Bureau, codes, Concentration, phone, reminders) | Done for the places identified |
| Help texts and English translations | Done |
| Branch up to date with `main` | Done on 29 November (check again before deployment) |
| Server | Written, see `classinus-backend` |
| Découvrir pages and SEO | **Not done** |
| Visual check on phone and desktop | Done with a fake account, not yet with a real one |
| Independent review | **Not done** |

## Checks run on 29 November 2026

| Check | Result |
| --- | --- |
| Type check (`tsc --noEmit`) after the last merge | Passed |
| `npm run build` with dummy settings | Passed after the last merge of `main` |
| All `tests/verifier-*.mjs` | 7 failures (PC channel, amounts, incoming links, custom MCP, pointing, Electron bridge, Windows UIA), **the same as on `main`** |
| `tests/auditer-i18n.mjs` | No missing text beyond those of `main` |
