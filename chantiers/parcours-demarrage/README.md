# Chantier : parcours de démarrage

Branche : `feat/parcours-demarrage` (classinus-frontend et classinus-backend, partie de main). Branche à supprimer dès qu'elle est inutile (demande de Bourama, 17/12/2026).

## État

Fait : serveur (colonne d'état, écriture de `vous/Profil`, consigne du prénom au modèle), écrans du parcours, invitation dans le chat, redirection après inscription, textes FR et EN, documentation `docs/PARCOURS_DEMARRAGE`.

## Décisions

- Une question par écran, Passer partout, Retour, Plus tard.
- L'état du parcours est gardé sur le compte (`profiles.parcours_demarrage`).
- Règles et Styles passent par la Configuration existante, le prénom et les usages par la mémoire `vous/Profil`.
- Tutoiement ou vouvoiement proposé seulement en français.

## À faire avant la fusion

- Appliquer la migration `2026_12_17_profiles_parcours_demarrage.sql` sur Supabase avant de déployer le backend.
- Essayer le parcours en staging (compte neuf, compte Google, compte existant, reprise après Plus tard).
- Supprimer ce dossier `chantiers/parcours-demarrage` de la branche avant la fusion, puis supprimer la branche des deux dépôts.
