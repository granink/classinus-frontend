# Automatic deployment on Vercel

[English version] · [Français](DEPLOIEMENT_AUTOMATIQUE.fr.md)

Every push to `main` or `staging` starts the workflow `.github/workflows/deploiement-vercel.yml`, which calls the Vercel Deploy Hook of that branch. `main` goes to production, `staging` to the test copy.

Why: from 6 December 2026, no automatic deployment was seen after the repository moved to the `granink` organization.

## Secrets

| GitHub Actions secret | Deploy Hook (Vercel, Settings, Git) |
| --- | --- |
| `VERCEL_HOOK_MAIN` | hook of branch `main` |
| `VERCEL_HOOK_STAGING` | hook of branch `staging` |

A hook address lets anyone start a deployment: never write it in the repository.

If Vercel's own Git trigger works again, each push deploys twice: then remove the workflow.
