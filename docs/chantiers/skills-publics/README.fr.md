# Skills publics (frontend)

[English version](README.md) · **Version française**

Chantier du 24 novembre 2026. Le côté backend est décrit dans le dépôt backend (`docs/chantiers/skills-publics/`).

## Ce qui change à l'écran

- **Catalogue des skills** : voir la section du 25 au 30 novembre ci-dessous.
- **Mes skills** (`components/SkillsIndependants.tsx`) : un badge « Public » dans la liste, et un bouton Publier / Retirer dans l'éditeur (enregistrer d'abord pour publier). L'action « Modifier dans Mes skills » du catalogue ouvre `/comportements?skill=ID`.
- **Supprimés :** `ModifierSkillPublicModal` et `ActionsSkillPublic` (la modification se fait dans l'éditeur personnel).
- **API :** `lib/api.ts` (`rechercherSkillsPublics`, `obtenirSkillPublic`, `ajouterSkillPublic`, `publierSkill`, `retirerSkillPublic`, `listerMisesAJourSkills`, `mettreAJourCopieSkill`). Codes d'erreur ajoutés dans `lib/erreurs.ts`, textes anglais dans `lib/i18n/interface.ts`.
- **Rafraîchissement du chat :** `gerer_comportement_public` rafraîchit la liste des skills.

## Volontairement pas construit

Pas de bandeau de mise à jour dans l'interface : l'IA prévient la personne et propose la mise à jour dans le chat, comme décidé. `listerMisesAJourSkills` et `mettreAJourCopieSkill` sont prêtes si un bandeau est voulu plus tard.

## 25 au 30 novembre 2026 : un skill public se présente comme un skill privé

Décision de Bourama : un skill public n'est pas un fichier .md.

- **Catalogue en cartes** : nom, description, nombre de fichiers, d'ajouts et d'étoiles.
- **Page d'un skill** (`components/skills-publics/PageSkillPublic.tsx`) : elle remplace la petite fenêtre d'aperçu. Fichiers et dossiers (`lib/arborescenceFichiers.ts`), contenu Formaté ou Brut, un message pour les fichiers qui ne sont pas du texte. Lecture seule : ajouter, étoile, partager, utiliser avec l'IA, activité et commentaires ; l'auteur a aussi Modifier et Retirer. L'adresse reste `/skills-publics?skill=ID`, donc les liens déjà partagés ouvrent la page. Deux colonnes selon la largeur disponible, empilées sur écran étroit.
- **Publier** (`components/skills-publics/PublierUnSkill.tsx`) : on choisit un de ses skills, publié en entier. L'envoi et le téléchargement de fichiers .md sont retirés.
- **API :** `lireFichierSkillPublic`, et `nb_fichiers` sur chaque skill public.
- **Test :** `npm run test:arborescence-fichiers`.
- **Corrigé au passage :** le bandeau « Ouvrir dans l'appli Classinus » était décalé vers la droite (son animation écrasait le centrage).
- **Réunion avec `main` (1er décembre 2026) :** l'affichage initial côté serveur et les nouvelles adresses de la section Communauté sont reportés sur cette version. Préparé sur la branche `skills-publics-vers-main`, à mettre dans `main` seulement après la mise à jour de la base et du backend de production.
