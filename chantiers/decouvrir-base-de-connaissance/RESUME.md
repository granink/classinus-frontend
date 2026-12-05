# Page Découvrir remise à jour d'après la base de connaissance

- **Statut** : prêt à relire par Bourama (branche poussée, pas encore fusionnée dans `main`)
- **Dernière mise à jour** : 2026-12-05
- **Dépôts concernés** : classinus-frontend (aucune modification de Supabase ni du backend)
- **Branche(s)** : `feat/decouvrir-base-de-connaissance`

## Le but, en langage clair
Bourama a constaté que la page Découvrir n'avait plus rien à voir avec l'appli, ni dans son organisation ni dans son contenu. Les articles de la base de connaissance (Supabase, table `documents`) sont à jour et documentent tout : la page doit s'y conformer.

## Ce qui est déjà fait
* 25 guides écrits d'après les articles de la base, en français et en anglais (`lib/guidesDecouvrir/`, dictionnaire anglais dans `lib/i18n/textesGuidesDecouvrir.ts`) : Classinus (conversation, modèles, fichiers, outils, réponses, exécuteur de code, minuteurs), Éditeur, Communauté (bibliothèque, skills, produits), Higgsfield, Perso (bibliothèque, produits, skills, mémoire, configuration, appli MCP), Tableau de bord, Paramètres (et profil), Abonnements, Connecter Claude.
* Une seule page affiche tous les guides (`app/decouvrir/[...guide]/page.tsx`). Cartes, FAQ, bouton « Ouvrir », données structurées, plan du site et `/llms.txt` en sont tirés.
* Anciennes pages supprimées (bibliothèque, personnaliser, produits, profil, higgsfield, éditeur sous Bureau) et leurs adresses redirigent vers les nouvelles (`next.config.mjs`). Bureau et Concentration restent masqués, sans suppression de code.
* Vérifié : compilation TypeScript sans erreur, tests i18n, connexions, couleurs, composants natifs. Le test `verifier-mcp-personnalises` échoue déjà sur `main` (libellé OAuth du formulaire), sans lien avec ce chantier.

## Ce qui reste à faire
1. Bourama relit la page à l'écran (web et mobile) et dit ce qu'il faut corriger.
2. Vérifier la page Thonny (non réécrite) contre l'article `10-thonny-classinus`.
3. La compilation complète n'a pas pu être menée jusqu'au bout ici (variables d'environnement absentes) : à vérifier au premier déploiement de prévisualisation.
4. Quand c'est validé et fusionné : supprimer ce sous-dossier, sa ligne dans la liste et la branche (locale et GitHub).

## Décisions prises par Bourama
* « Les articles de la base de connaissance sont des sources, ils sont parfaitement à jour et documentent tout. »
* « Pousse les branches telles quelles, ce sont des branches, tu ne casses rien. » (pas de poussée directe dans `main`)

## Points ouverts
* Les pages Bureau et Concentration restent accessibles par leur adresse directe tout en étant masquées des listes : à confirmer si Bourama veut qu'elles renvoient une erreur 404.
* Les textes d'usage (`/decouvrir/usages/...`) n'ont pas été réécrits, seulement leurs liens.

## Pour l'IA qui reprend ce chantier
Relire `docs/DECOUVRIR_GUIDES.fr.md`, comparer un guide à son article de la base de connaissance avant de le modifier, et vérifier l'état réel de `main` (fetch) avant toute fusion.
