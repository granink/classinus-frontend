# Panneaux « / » et « @ » de la barre de saisie du chat

- **Statut** : refonte du 7 décembre faite sur la branche, vérifiée par les types et les tests mais pas encore vue à l'écran ; pas fusionné dans `main`
- **Dernière mise à jour** : 2026-12-08
- **Dépôts concernés** : classinus-frontend et classinus-backend (une migration Supabase à appliquer à la fusion, voir plus bas)
- **Branche(s)** : `feat/panneaux-contexte-chat` dans le frontend et dans le backend
- **Documentation** : `docs/PANNEAUX_CONTEXTE_CHAT.md` et `.fr.md` (frontend), section « Contexte ajouté depuis la barre de saisie » de `docs/API.md` et `API.fr.md` (backend)

## Le but, en langage clair
Taper `/` dans la barre de saisie ajoute du contexte à la conversation, taper `@` change le modèle. Refonte demandée par Bourama le 7 décembre 2026, parce que la première version était « complètement nulle » :
- le panneau `/` est **étroit** (taille d'un menu, comme la capture envoyée) et a **quatre onglets** (Skills, Connecteurs, Ressources, Bibliothèque) au lieu d'une longue liste empilée ; il n'y a plus de ligne d'aide sur les touches en bas ;
- le panneau `@` est étroit lui aussi ;
- un élément ajouté s'affiche seulement par **son nom en couleur dans la barre de saisie** (une couleur par type, une croix pour le retirer), sans zone remplie au-dessus ;
- l'élément vaut pour **le message et pour toute la conversation**, comme une mention constante : le modèle doit toujours en tenir compte, car c'est la personne qui l'a ajouté.

## Ce qui est fait
Frontend :
- `lib/contexteAjoute.ts` : liste des éléments ajoutés, détection du `/` et du `@` dans le texte, filtre sans accents, forme envoyée au serveur (testé par `tests/verifier-contexte-ajoute.mjs`).
- `components/chat/contexte/` : chargement des listes (`useDonneesContexte.ts`), logique clavier, onglets et choix (`useSaisieContexte.ts`), panneau étroit à onglets ancré avec `FlottantAncre` (`PanneauSaisie.tsx`), noms colorés dans la barre (`ContexteDansBarre.tsx`). `lib/couleursContexte.ts` donne la couleur de chaque type. L'ancien bandeau `BandeauContexteAjoute.tsx` est supprimé.
- `lib/contexteAjoute.ts` : une liste par conversation (annoncée par `ChatIA`), gardée dans `sessionStorage`, jamais vidée à l'envoi ; `elementsPourEnvoi` la joint à chaque message, y compris une question renvoyée, régénérée ou modifiée.
- `components/chat/BarreDeSaisie.tsx` et `ChatIA.tsx` branchés ; textes français et anglais dans `lib/textesPanneauxContexte.ts`.
- Les listes (skills, connecteurs, bibliothèque) se chargent dès l'apparition de la barre, sont gardées en cache et se rafraîchissent quand un skill ou un connecteur change (`lib/invalidationContexteChat.ts`). Les ressources d'un connecteur ne se lisent que quand on ouvre ce connecteur dans le panneau.
- Plein écran de la saisie : les panneaux `/` et `@` et les noms colorés y fonctionnent aussi (un seul panneau ouvert à la fois).
- La liste de la conversation survit à un rechargement de la page (session du navigateur) ; le serveur ne garde rien, le navigateur renvoie la liste avec chaque message.
- Page publique Découvrir (`lib/guidesDecouvrir/classinus.ts`) et sa version anglaise (`lib/i18n/textesGuidesDecouvrir.ts`).

Backend :
- `core/contexte_ajoute.py` : transforme les éléments choisis en un court bloc de consignes ajouté au prompt système, sans aucune lecture avant l'appel du modèle (testé par `test_contexte_ajoute.py`). Depuis le 7 décembre, l'en-tête parle d'une mention constante pour toute la conversation, et chaque consigne demande de lire le skill, le fichier ou la ressource seulement s'ils n'ont pas déjà été lus dans la conversation.
- `api/chat.py` et `core/main.py` : nouveau champ `contexte_ajoute` du message.
- `connexions/mcp_personnalises.py` : nouvelle route `GET /api/mcp-personnalises/{id}/ressources`.
- `migrations/2026_12_06_guide_panneaux_contexte_chat.sql` (texte revu le 7 décembre : onglets, noms colorés, mention constante) : ajoute la section 9 (français puis anglais) à l'article 1.6 du guide, dans la table `documents`. Préparée et vérifiée en lecture seule, volontairement NON appliquée : tant que la fonctionnalité n'est pas en production, le guide ne doit pas la décrire.

## Contrôles faits le 2026-12-08
- Frontend, avec les bibliothèques installées : `tsc --noEmit` sans erreur ; `verifier-contexte-ajoute.mjs` (étendu : une liste par conversation, rechargement, stockage absent, contenu illisible), `verifier-composants-natifs.mjs`, `verifier-couleurs-theme.mjs`, `verifier-i18n.mjs`, `verifier-touches-clavier.mjs`, `verifier-garde-clavier.mjs` : passent. ESLint n'a pas pu tourner (le dépôt n'a pas de fichier `eslint.config`).
- Backend : `python3 -m pytest test_contexte_ajoute.py` : 13 passent, 1 ignoré (il demande `fastapi`, absent de cette machine).
- PAS fait : `next build`, et aucun rendu à l'écran. Le panneau étroit, les onglets, les noms colorés dans la barre et le placement (au dessus de la barre, sur ordinateur, téléphone et plein écran) n'ont pas été vus.

## Ce qui reste à faire
1. Regarder à l'écran, sur ordinateur et sur téléphone, y compris la saisie en plein écran : largeur du panneau, onglets (le nom de l'onglet actif tient-il ?), noms colorés dans la barre (lisibles en clair et en sombre, retour à la ligne quand il y en a beaucoup). C'est le point le plus important.
2. Essayer un vrai envoi avec un skill, un fichier, un connecteur et une ressource, puis un deuxième message dans la même conversation (les éléments doivent repartir), puis changer de conversation (la liste doit changer).
3. Relancer `test_contexte_ajoute.py` là où `fastapi` est installé (pour le test ignoré).
4. À la fusion : appliquer la migration du guide dans Supabase (production), vérifier que la ligne 62 de `documents` a sa section 9 et que son embedding se recalcule tout seul.
5. Fusion dans `main` : backend d'abord, puis frontend. Ensuite, comme l'exige `CLAUDE.md` : supprimer les deux branches (locales et GitHub), supprimer ce sous-dossier `chantiers/panneaux-contexte-chat/` et sa ligne dans `chantiers/README.md`.

## Décisions prises par Bourama
- Le `/` ouvre un panneau filtrable pour choisir un skill, un connecteur, un élément de la bibliothèque ou une ressource d'un connecteur.
- Le `@` ouvre un panneau filtrable pour changer de modèle.
- 2026-12-06 : un panneau au-dessus de la barre montrait ce qui est ajouté (remplacé le 7 décembre, voir plus bas).
- Travail sur une nouvelle branche, directement.
- 2026-12-06 : « continue et termine ce chantier dans sa branche et pousse » (pas de fusion demandée).
- 2026-12-07 : panneaux `/` et `@` étroits ; onglets Skills, Connecteurs, Ressources, Bibliothèque pour le `/` ; plus d'indication de navigation en bas ; noms en couleur dans la barre de saisie ; éléments valables pour le message et pour toute la conversation (mention constante posée par la personne) ; le `@` garde son comportement actuel.

## Points ouverts
- Une liste est liée à l'identifiant de la conversation affichée. Si deux fenêtres de chat sont ouvertes en même temps (page et fenêtre flottante) avec des conversations différentes, la dernière affichée l'emporte.
- Après la fermeture de l'onglet du navigateur, la liste est perdue (elle est gardée dans la session du navigateur, pas sur le serveur). À confirmer avec Bourama si elle doit aussi survivre à la fermeture.

## Pour l'IA qui reprend ce chantier
Relire les deux branches et `git fetch` : `main` a pu avancer. Vérifier d'abord que `components/chat/BarreDeSaisie.tsx` est toujours branché sur `useSaisieContexte` (barre et plein écran), puis lancer `node tests/verifier-contexte-ajoute.mjs` et `python3 -m unittest test_contexte_ajoute` côté backend. Les outils réels que le modèle utilise sont `gerer_skill` (action consulter), `gerer_document_bibliotheque` (action lire_entier, documents PDF et texte seulement) et l'outil de lecture de ressources du connecteur.
