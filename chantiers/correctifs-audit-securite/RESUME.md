# Security audit fixes of 7 December 2026

[English version] · [Français](RESUME.fr.md)

- **Status:** in progress. The code is written on the branch. Remaining: check the build, review by Bourama, merge into `main`.
- **Last updated:** 2026-12-09
- **Repositories and services involved:** classinus-frontend (this repository), classinus-backend (same worksite, see its `chantiers/correctifs-audit-securite` folder), Supabase
- **Branch(es):** `chantier/correctifs-audit-securite-reprise` in classinus-frontend and classinus-backend (the older `chantier/correctifs-audit-securite` branches are kept untouched)

## Goal in plain language
Fix the first six risks found by the repository audit. Frontend side: the website security headers (point 5) and the signature of the phone app updates (point 6).

## Verified work completed
Checked in the code:
- `vercel.json`: `Content-Security-Policy` (frame-ancestors, base-uri, object-src), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` headers.
- Signed OTA updates: `lib/signatureOta.mjs`, `scripts/generer-latest-ota.mjs`, `lib/miseAJourOta.ts`, `.github/workflows/ota.yml`. `npm run test:signature-ota` passes.
- A signing key pair was generated; the public key is in `lib/miseAJourOta.ts`. The `OTA_CLE_PRIVEE` secret is NOT yet set on GitHub.

## Remaining work
0. Set the repository secret `OTA_CLE_PRIVEE` on GitHub with the private key matching the embedded public key. The private key is written nowhere in the repository; it only existed in the session that prepared the branch, so a new pair must be generated and `CLE_PUBLIQUE_OTA` replaced. Without this, do NOT merge into `main`: the OTA workflow would stop and apps would receive no more updates.
1. Run a real build (`npm ci` then `npx next build` and `npm run build:capacitor`): not done here, dependencies were not installed. The compiler has not checked the typing of the `lib/signatureOta.mjs` import in `lib/miseAJourOta.ts`.
2. After the merge into `main`: check that the OTA workflow publishes a `latest.json` with a `signature` field, and that the phone app installs the update (try on a device).
3. Check in a real browser that the headers break nothing (voice, screen sharing, embedded previews).
4. Separate worksite: a full `script-src` and `connect-src` policy, starting with `Content-Security-Policy-Report-Only`.
5. Review with Bourama, merge, delete the branches and this folder.

## Decisions made by the project owner
- 7 December: fix the first six audit points, in a new branch, unless a justification is found in the repository.

## Open questions and uncertainty
- The default address of `latest.json` points to the GitHub account `petitboura`, while the current public repositories are under `granink`: check which account really owns the updates repository (the workflow variable `OTA_DEPOT` decides where publication goes).
- The desktop (PC) update channel was not audited or changed.

## Instructions for the next reviewer or AI
First check the real repository and GitHub for the state of each point. Never write the signing private key in the repository or in documentation.

## Update of 9 December 2026
- **What this branch is:** the work as it stands. The changes of `chantier/correctifs-audit-securite` (security headers, signed OTA updates) were replayed on top of the current `staging` and committed here. Nothing from the frontend was pushed to `staging`, and the old branch was not rebased.
- **Conflicts settled when replaying:** `package.json` keeps both test scripts (`test:skills-github` and `test:signature-ota`). `vercel.json` takes the final version of the old branch (it already contains the later retouches of the Vercel deployment rules).
- **Test:** `npm run test:signature-ota` passes. A full build was still not run.

### Open points found while replaying
1. The `STAGING ONLY` block described in CLAUDE.md (`X-Robots-Tag: noindex, nofollow` and its guard) is NOT present in `next.config.mjs` of `staging` today. The history shows it was removed from `main` on 28 October and 5 November. Check what `staging.classinus.com` really sends (the page could not be reached from the session). Do NOT put this block in `main`.
2. `components/chat/WidgetSandbox.tsx` still posts to the frame with the target `"*"`, which is needed without `allow-same-origin`. Check that the listener on the page side verifies that the message comes from the expected frame (`event.source`).
3. The audit points 7 and later that concern the backend are listed in the backend summary of the same name.
