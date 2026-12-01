# Public skills (frontend)

**English version** · [Version française](README.fr.md)

Chantier of 24 November 2026. The backend side is described in the backend repository (`docs/chantiers/skills-publics/`).

## What changed on screen

- **Skills catalogue**: see the 25 to 30 November section below.
- **My skills** (`components/SkillsIndependants.tsx`): a "Public" badge in the list, and a Publish / Withdraw button in the editor (save first to publish). The catalogue "Edit in My skills" action opens `/comportements?skill=ID`.
- **Removed:** `ModifierSkillPublicModal` and `ActionsSkillPublic` (editing happens in the personal editor).
- **API:** `lib/api.ts` (`rechercherSkillsPublics`, `obtenirSkillPublic`, `ajouterSkillPublic`, `publierSkill`, `retirerSkillPublic`, `listerMisesAJourSkills`, `mettreAJourCopieSkill`). Error codes added in `lib/erreurs.ts`, English texts in `lib/i18n/interface.ts`.
- **Chat refresh:** `gerer_comportement_public` refreshes the Skills list.

## Not built on purpose

No update banner in the interface: the AI informs the user and proposes the update in chat, as decided. `listerMisesAJourSkills` and `mettreAJourCopieSkill` are ready if a banner is wanted later.

## 25 to 30 November 2026: a public skill looks like a private skill

Bourama's decision: a public skill is not a .md file.

- **Card catalogue**: name, description, number of files, additions and stars.
- **Skill page** (`components/skills-publics/PageSkillPublic.tsx`): it replaces the small preview popup. Files and folders (`lib/arborescenceFichiers.ts`), Formatted or Raw content, a message for files that are not text. Read only: add, star, share, use with AI, activity and comments; the author also has Edit and Remove. The address stays `/skills-publics?skill=ID`, so links already shared open the page. Two columns depending on the available width, stacked on narrow screens.
- **Publishing** (`components/skills-publics/PublierUnSkill.tsx`): you pick one of your own skills, published whole. Uploading and downloading .md files are removed.
- **API:** `lireFichierSkillPublic`, and `nb_fichiers` on every public skill.
- **Test:** `npm run test:arborescence-fichiers`.
- **Fixed along the way:** the "Open in the Classinus app" banner was shifted to the right (its animation overrode the centering).
- **Merge with `main` (1 December 2026):** the server-side initial rendering and the new Community section addresses are carried over to this version. Prepared on the `skills-publics-vers-main` branch, to be merged into `main` only after the production database and backend are updated.
