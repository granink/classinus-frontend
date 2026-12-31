# Déploiement automatique sur Vercel

[English](DEPLOIEMENT_AUTOMATIQUE.md) · [Version française]

Chaque envoi sur `main` ou `staging` lance l'automatisation `.github/workflows/deploiement-vercel.yml`, qui appelle le Deploy Hook Vercel de la branche. `main` part en production, `staging` sur la copie de test.

Pourquoi : à partir du 6 décembre 2026, plus aucun déploiement automatique n'a été vu après le passage du dépôt dans l'organisation `granink`.

## Secrets

| Secret GitHub Actions | Deploy Hook (Vercel, Settings, Git) |
| --- | --- |
| `VERCEL_HOOK_MAIN` | lien de la branche `main` |
| `VERCEL_HOOK_STAGING` | lien de la branche `staging` |

Un lien permet à n'importe qui de lancer un déploiement : ne jamais l'écrire dans le dépôt.

Si le déclenchement propre à Vercel remarche, chaque envoi déploie deux fois : retirer alors l'automatisation.
