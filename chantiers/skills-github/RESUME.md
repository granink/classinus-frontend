# Skills trouvés sur GitHub et dans le catalogue public, montrés dans la conversation (frontend)

- **Statut** : en pause, poussé tel quel sur ordre de Bourama le 06/12 pour continuer ailleurs. Jamais compilé, jamais testé, jamais vu à l'écran.
- **Dernière mise à jour** : 2026-12-06
- **Dépôts concernés** : classinus-frontend, classinus-backend (même chantier), Railway (une variable)
- **Branche(s)** : `feat/skills-github` dans les deux dépôts, partie de `main` sans rebase

## Le but, en langage clair
Quand Classinus a cherché des skills (sur GitHub ou dans les skills publics de Classinus), il les montre dans la conversation sous forme de liste. La personne clique sur une ligne pour voir l'aperçu, puis clique elle-même sur Ajouter. Classinus ne cherche jamais seul et n'ajoute jamais rien. Voir `RESUME.md` du backend pour les règles.

## Ce qui est déjà écrit (non vérifié)
- `lib/affichageSkills.ts` : lecture prudente du bloc `skills`, textes français et anglais, aucun import.
- `lib/apiSkillsGithub.ts` : appels aperçu et ajout.
- `components/chat/affichages/CarteSkills.tsx` : la liste, une ligne cliquable par skill, aucun bouton d'ajout dans la ligne.
- `components/chat/affichages/ApercuSkillModal.tsx` : fenêtre d'aperçu montée dans le body, avertissement GitHub et scripts, bouton Ajouter, états ajout en cours, ajouté, déjà ajouté.
- `rendreAffichageRiche.tsx` : le bloc `skills` est branché.

## Ce qui reste à faire
1. `npm install`, puis `npx tsc --noEmit` et corriger ce qui casse (aucune vérification de types n'a été faite).
2. `lib/erreurs.ts`, français et anglais : ajouter `AFFICHAGE_SKILLS_INVALIDE` (utilisé par la carte, absent pour l'instant : sans lui l'erreur de lecture s'affiche vide) et les cinq codes du backend `SKILLS_GITHUB_INDISPONIBLE`, `SKILLS_GITHUB_LIMITE`, `SKILL_GITHUB_INTROUVABLE`, `SKILL_GITHUB_REFERENCE_INVALIDE`, `SKILL_GITHUB_ILLISIBLE` (textes dans `core/erreurs.py` du backend).
3. Écrire `tests/verifier-skills-github.mjs` (lecture du bloc, doublons, dépôts et dossiers douteux refusés, mêmes clés de texte en français et en anglais, aucun double tiret, aucune couleur en dur sauf `#1A0D02`, aucun bouton d'ajout dans `CarteSkills.tsx`, bloc `skills` branché) et le script `test:skills-github` dans `package.json`. Relancer `npm run test:affichages-riches` et `node tests/verifier-gestion-erreurs.mjs`.
4. Documentation bilingue : section dans `docs/AFFICHAGES_RICHES.md` et `.fr.md`, entrée dans l'index des docs.
5. Voir l'ensemble à l'écran, sur téléphone et sur ordinateur, thème clair et sombre : liste, aperçu, ajout, défilement de la fenêtre, fermeture. Vérifier aussi dans l'app native (barre du bas, zone sûre).
6. Skeleton : le chargement passe par celui de `AffichageRiche`, à confirmer visuellement.
7. Ajouter `GITHUB_TOKEN_RECHERCHE` (jeton GitHub en lecture seule, pas celui qui sert à pousser) sur Railway.
8. Essayer de bout en bout sur le staging : demander à Classinus de chercher un skill, vérifier le bloc `skills` qu'il écrit, l'aperçu, l'ajout, puis la présence du skill dans la page Skills.
9. Fusionner les deux branches, puis supprimer ce dossier, sa ligne dans `chantiers/README.md` et les branches.

## Décisions prises par Bourama
- Classinus cherche sur GitHub et dans les skills publics de Classinus.
- Il ne cherche jamais seul : sur demande, ou après avoir proposé et reçu un oui.
- Il montre les skills, la personne clique pour voir l'aperçu puis clique elle-même sur Ajouter.
- 06/12 : pousser tel quel sur une nouvelle branche, sans rebase, et continuer ailleurs.

## Points ouverts
- L'action `activer` de l'outil de l'IA (catalogue de Classinus) existe toujours : l'IA peut ajouter un skill public après accord dans la conversation. À garder ou à retirer pour que seul le clic ajoute ?
- Un même skill GitHub ajouté deux fois crée deux copies.
- La branche n'a pas été remise à jour sur `main` : d'autres chantiers ont pu toucher les mêmes fichiers (`rendreAffichageRiche.tsx`, `lib/erreurs.ts`, `core/profils_agents.py`).

## Pour l'IA qui reprend ce chantier
Lire d'abord `chantiers/skills-github/RESUME.md` du backend et `docs/chantiers/skills-github/README.md`. Vérifier `git log` et `git diff main` sur `feat/skills-github` dans les deux dépôts avant d'agir, relancer `test_skills_github.py` côté backend (avec `PYTHONPATH=core:.` et des variables Supabase factices).
