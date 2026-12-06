# Published sites: frontend implementation notes

[English version] · [Français](RESUME.fr.md)

> Source snapshot: 6 December 2026. This note records the frontend implementation described by the work log. The browser test mentioned in the original note was not rerun during this repository cleanup, and production behavior was not checked here.

Backend details: [granink/classinus-backend, published sites](https://github.com/granink/classinus-backend/blob/main/chantiers/sites-publies/RESUME.md).

## Implementation recorded on main

- `lib/scriptRouteurSite.ts`: adds two small scripts to the site inside the isolated iframe. It provides fallback storage (the iframe does not have localStorage or sessionStorage) and link routing for sections (`#...`), other site pages, external links opened in a new tab, and forms without a destination. The original work note says this was tested in a real browser; that test was not rerun during this audit.
- `components/partage/SitePublie.tsx`: displays the site alone, full-frame, without a surrounding card.
- `components/partage/PagePartageVisuel.tsx`: public pages for shared sites display the site full-screen with a small “Created with Classinus” label in the corner. Drawings and animations keep their usual page layout. The page refreshes automatically when the version changes (every 15 seconds).
- `components/chat/ContenuSiteLecteur.tsx` and `VoletLecteur.tsx`: the right-hand panel polls for a new version every 4 seconds and reloads automatically, including when the same page is reopened after a response.
- Related files: `lib/useSurveillanceVersion.ts` and `lib/partagesVisuels.ts`.

## Known limits recorded in the original note

- A site that uses real persistent storage (`localStorage`) keeps it only for the duration of the visit.
- Browser back navigation between different pages is not handled; anchor sections are handled.

## Verification boundary

This is an implementation note. It does not prove that every public route is reachable in production or that new versions reload in every browser. Those behaviors require separate live tests.
