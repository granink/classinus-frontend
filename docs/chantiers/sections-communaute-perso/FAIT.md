# What is done in the interface

**English version** · [Version française](FAIT.fr.md)

[Back to the workstream](README.md)

## The single switch

`lib/sectionsMasquees.ts` holds `MASQUAGE` (`bureau`, `codes`, `concentration`, `telephone`, `accessibilite`, `rappels`, all `true`). Setting a value to `false` shows that part again. The same file lists the redirects for old addresses, applied by `components/GardeSectionsMasquees.tsx` (wired in `components/AppShell.tsx`).

| Old address | Redirect |
| --- | --- |
| `/bibliotheque` | `/perso/bibliotheque` (always) |
| `/bureau` | `/bureau/editeur` |
| Other `/bureau` pages, `/etablissements`, `/signalements`, `/controle-session`, `/rappels` | `/` |
| `/bibliotheque/telephone` | `/perso/bibliotheque` |
| `/parametres/capacites-telephone`, `/parametres/accessibilite` | `/parametres` |

The renames (Perso, Documents, Skills, Mémoire, Appli MCP) do not depend on the switch.

## New addresses (29 November 2026)

Bourama's request: the library and public skills pages take the addresses of their section.

| Page | New address | Old address (redirects to the new one) |
| --- | --- | --- |
| Documents (personal library) | `/perso/bibliotheque` | `/bibliotheque/perso` |
| One personal file | `/perso/bibliotheque/[id]` | `/bibliotheque/perso/[id]` |
| Public library | `/communaute/bibliotheque` | `/bibliotheque/publique` |
| Public skills (catalogue) | `/communaute/skills` | `/skills-publics` |

* Single source: `lib/routesBibliotheque.ts` and `lib/routesPersonnaliser.ts` (`skillsPublics`). Personal file share links (`ButtonPartager`) and a folder's file list (`ConsultationDossierBibliothequePerso`) now use them instead of a hard-coded address.
* Old addresses redirect with their parameters (`?fichier=`, `?dossier=`, `?skill=`) kept: `next.config.mjs` on the website, `lib/sectionsMasquees.ts` in the installed apps (static export). Without the website redirect, `/bibliotheque/perso` would be read as a public file with id "perso".
* Unchanged: `/skills/[id]`, `/bibliotheque/[id]` and `/dossiers/[id]` (shareable public pages read by search engines), `/personnaliser`, `/memoire`, `/configuration`, `/comportements`, `/applications-connectees`.
* `AndroidManifest.xml`: `/communaute` and `/perso` added, `/skills-publics` kept for links already shared; `tests/verifier-liens-entrants.mjs` knows it.
* `app/robots.ts`: `/perso` added to the private pages. `/communaute` is not: its catalogue is public and in the sitemap.
* Sitemap: `/communaute/bibliotheque` and `/communaute/skills` replace the old addresses.

## Menu and new sections

* `lib/groupesRail.ts`: Editor (single entry), Community, Higgsfield, Perso; Bureau and Concentration only when not hidden.
* Community: `lib/routesCommunaute.ts`, `lib/sectionsCommunaute.tsx`, `app/(app)/communaute/page.tsx`.
* "Bientôt" rows: `components/SectionBientot.tsx`, supported by `ListeSections`, `SectionPage` and `MenuGroupeRail`.
* Perso: `lib/sectionsPersonnaliser.tsx`.
* Same entries in `AppSidebar` (home, command palette, drawer) and `BarreOngletsWeb`.
* `EspacePlus`: Reminders row hidden. `lib/raccourcisChat.ts`: new names, "Dossier du phone" and "Temps d'écran" shortcuts hidden.
* The editor page no longer shows the Bureau group.

## MCP apps

`components/connexions/EspaceConnexions.tsx` has two sub tabs, "Applications" and "Personnalisés" (names chosen by Claude, **to be confirmed**). `lib/ongletsMcp.ts` opens the second one directly with `?onglet=personnalises`, used when returning from a connection.

## Settings

* The Phone capabilities and Accessibility rows are hidden.
* The update card is on the Settings home page (`MiseAJourCarte`, option `seulementDansLAppli`): it shows **only in the installed phone app**, not on the website opened on a phone (**to be confirmed**).
* In Preferences, the "I am a teacher" setting is hidden together with the Bureau (**to be reported to Bourama**); the loading skeleton was updated.

## Codes, reports, minors

* Library: the "Depuis un code" tab and a folder's "Codes" button are hidden. Folders and files received through a code are therefore no longer visible there.
* Skills and Configuration: "Codes" tabs, "Link to a code" action, recipient choice and badge hidden.
* Chat: `useModeActif` no longer loads any code and no longer blocks a minor (the "Code enseignant" row disappears with it). The teacher report flag is hidden (`ChatIA`).

## Help and presentation

* `lib/aideSections.tsx`: topics of hidden parts removed from the list; "Documents", "Skills", "Mémoire" and Configuration texts updated.
* `components/CatalogueClovis.tsx`: "Share with a code" and "Scheduled reminders" removed.

## Addresses aligned with the names (29/11/2026, Bourama's request)

* The Perso addresses follow the displayed names: `/perso`, `/perso/bibliotheque`, `/perso/skills`, `/perso/memoire`, `/perso/configuration`, `/perso/appli-mcp`. The editor is at `/editeur`. The page is called "Bibliothèque" (not "Documents") and keeps the address `/perso/bibliotheque`.
* Old addresses (`/personnaliser`, `/comportements`, `/memoire`, `/configuration`, `/applications-connectees`, `/bibliotheque/perso`, `/bureau/editeur`) redirect to the new ones: website (`next.config.mjs`) and installed apps (`lib/sectionsMasquees.ts`).
* `/editeur` added to the Android manifest (links opened in the app) and to the private pages of `robots.ts`. The personal document page keeps `generateStaticParams`, required to build the installed apps.
* Perso, Produits is at `/perso/produits` (old address `/produits/mes-produits` redirects). Hidden sections (Bureau, Concentration, phone folders) keep their addresses while they stay hidden.
* **Incoming-links test failing on `main` (before this change)**: the Android manifest declares `/bambara` (no page in `app/`) and does not declare `/produits`.
