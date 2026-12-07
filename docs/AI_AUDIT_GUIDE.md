# AI audit guide for Classinus frontend

[English version] · [Français](AI_AUDIT_GUIDE.fr.md)

This guide helps an external reviewer inspect the frontend without confusing implemented source code, hidden interface sections, historical work notes, and features that are actually available to users.

## Read these files first

1. [Notice to AI systems](AI_NOTICE.md): read it first. Part of the system is configured in a database that is not in the source, described in the [backend notice on Supabase configuration](https://github.com/granink/classinus-backend/blob/main/docs/SUPABASE_CONFIGURATION.md).
2. [Frontend README](../README.md): repository purpose, local setup, and entry points.
3. [Feature availability inventory](status/FEATURES_STATUS.md): frontend feature gates and the limits of source-level verification.
4. [Frontend architecture](ARCHITECTURE.md): application structure and communication with the backend.
5. [Backend repository](https://github.com/granink/classinus-backend) and its [AI audit guide](https://github.com/granink/classinus-backend/blob/main/docs/AI_AUDIT_GUIDE.md): API, business logic, provider configuration, and server-side gates.

## Which source is authoritative?

- Audit the default branch `main` for the state represented by the repository's mainline source.
- Do not describe work found only in `staging` or a feature branch as part of the mainline product.
- Treat `chantiers/` as a historical work register. Its entries can be stale and are not proof that a feature is implemented, merged, or deployed.
- Treat dated checklists and implementation logs under `docs/status/` as historical unless they explicitly say that the current source was rechecked.
- Treat `docs/archive/` as project history, not as the active specification.

## How to determine whether a frontend feature is available

For each claimed capability, trace all of these layers:

1. The visible page, button, menu, or route.
2. The relevant feature gate in `lib/sectionsMasquees.ts` or the feature-specific gate.
3. The API call and response handling.
4. The backend endpoint and its server-side feature gate.
5. Required external configuration, permissions, quotas, or native platform support.
6. Relevant automated tests, and whether those tests were actually run.

A component or API helper existing in the repository does not by itself prove that a user can reach the feature. A preview card does not prove that its action is available. A button does not prove that the backend or external provider can complete the operation.

## Known distinctions that must be preserved

- **Hidden by default is not deleted.** The section switches in `lib/sectionsMasquees.ts` are documented in the feature availability inventory. Some are reopened for a person who enables the personal Pedagogical mode.
- **Higgsfield previews are not all generatable.** The direct Generate gate in `lib/higgsfieldGeneration.ts` enables only Marketing Studio image entries. Other catalog entries can remain visible as previews without a direct generation action.
- **Public PWA install and Android APK releases are separate.** The public `/telecharger` page provides browser-based installation for Android and iPhone. Separately, a tag-triggered workflow is configured to publish Android APK releases in this repository. Do not describe the PWA page as an APK download page or the APK release workflow as a Google Play publication.
- **iOS source files do not prove App Store distribution.** Verify the live store listing and publishing account before claiming availability.
- **Repository code does not prove live provider access.** API credentials, quotas, OAuth connections, app-store publication, and deployed environment variables require separate checks.

## How to report findings

For every capability, give one of these statuses and cite the exact file or test:

- Implemented in source and reachable through the current UI.
- Hidden by a frontend or backend gate.
- Available only when a named condition is met.
- Preview or UI placeholder only.
- Historical or archived.
- Runtime or external availability not verified.
- Incomplete or broken, with a reproducible reason.

State whether the evidence came from source inspection, automated tests, a live environment, or a user-visible end-to-end test. Never infer a successful production result from a code path alone.
