# Feature availability inventory

[English version] · [Français](FEATURES_STATUS.fr.md)

**Source snapshot: 6 December 2026.** This document describes what the repository source code says. It is not a production monitoring report. API credentials, live provider responses, deployed environment variables, billing status, and user-facing behavior in production were not checked as part of this inventory.

## Status meanings

- **Hidden by default:** the source has an explicit feature gate set to `true`.
- **Conditionally available:** a personal setting can reopen the relevant gate.
- **Preview only:** the catalog can show an example, but the interface does not expose the generation action.
- **Runtime unverified:** source code exists, but a successful live request has not been confirmed.

## Sections hidden by default

Source of truth: `lib/sectionsMasquees.ts`.

| Key | Default state | Can the personal pedagogical mode reopen it? |
|---|---|---|
| `bureau` | Hidden | Yes |
| `codes` | Hidden | Yes |
| `modes_conversation` | Hidden | Yes |
| `concentration` | Hidden | No |
| `telephone` | Hidden | No |
| `accessibilite` | Hidden | No |
| `rappels` | Hidden | No |
| `pourquoi_classinus` | Hidden | No, interface-only switch |

The only sections reopened by the personal **Mode pédagogique** setting are `bureau`, `codes`, and `modes_conversation`. The source explicitly describes `pourquoi_classinus` as a frontend-only section; it has no matching backend switch.

The backend has a corresponding gate in `core/fonctions_desactivees.py`. Consult the backend repository's `docs/status/FEATURES_STATUS.md` for its route-level details. Do not assume that the frontend and backend gates are interchangeable: each side must be checked separately.

## Higgsfield generation shown by the interface

Source of truth: `lib/higgsfieldGeneration.ts`, function `estGenerationDisponible`.

- The direct **Generate** action is enabled only for catalog entries whose model is `Marketing Studio` and whose type is `image`.
- Genjutsu, Viral, Soul 2.0, and Marketing Studio video entries may appear as previews, but they do not receive the direct Generate action through this gate.
- A visible preview is not proof that the corresponding effect can be generated.
- An enabled frontend action is not proof that the provider is configured or that a live generation will succeed.

The backend exposes Higgsfield routes, but runtime availability depends on provider credentials, account quota, and the deployed service configuration. Those were not verified here. This inventory does not include a dated development journal; its scope is the source-code gates and the verification limits stated above.

## Naming distinction: legacy Programme and code-linked notions

The old Programme implementation is isolated under the backend repository's `_desactive_programme/` directory and marked as code that must never be reused.

That legacy system is distinct from the later code-linked notion system. The frontend and backend source contain a separate `notions` flow tied to a share code. The backend registers `/api/notions` and `/api/programmes-catalogue-public` behind the `bureau` gate. The corresponding core modules state that they do not reuse the legacy Programme tables or code.

Therefore:
- Do not claim that the legacy class/subject/chapter Programme system is active.
- Do not claim that every code path whose name contains `programme` is dead.
- The code-linked notion and public-catalogue routes are hidden by default with the Bureau gate and can be reopened when the personal pedagogical mode reopens that gate.

## Verification boundary

This inventory checks source-level feature gates and route registration only. It does not certify production deployment, external accounts, API keys, quotas, successful generation, app-store distribution, or database migration state. Those claims require separate live verification.
