# Panneaux « / » et « @ » de la barre de saisie du chat

- **Statut** : code terminé sur une branche, pas encore fusionné dans `main`, pas encore fabriqué ni vu à l'écran
- **Dernière mise à jour** : 2026-12-06
- **Dépôts concernés** : classinus-frontend et classinus-backend (une migration Supabase à appliquer à la fusion, voir plus bas)
- **Branche(s)** : `feat/panneaux-contexte-chat` dans le frontend et dans le backend
- **Documentation** : `docs/PANNEAUX_CONTEXTE_CHAT.md` et `.fr.md` (frontend), section « Contexte ajouté depuis la barre de saisie » de `docs/API.md` et `API.fr.md` (backend)

## Le but, en langage clair
Avant, on ne pouvait rien ajouter au chat comme contexte depuis la barre de saisie : ni skill, ni connecteur, ni fichier de la bibliothèque, ni ressource d'un connecteur. Maintenant :
- taper `/` ouvre un panneau juste au-dessus de la barre pour choisir ce qu'on ajoute au message ; il se filtre à chaque lettre tapée ;
- taper `@` ouvre un panneau pour changer de modèle, filtrable aussi ;
- ce qui est ajouté apparaît dans une liste rangée par type juste au-dessus de la barre, avec un bouton pour retirer chaque élément et un bouton pour replier la liste.

## Ce qui est fait
Frontend :
- `lib/contexteAjoute.ts` : liste des éléments ajoutés, détection du `/` et du `@` dans le texte, filtre sans accents, forme envoyée au serveur (testé par `tests/verifier-contexte-ajoute.mjs`).
- `components/chat/contexte/` : chargement des listes (`useDonneesContexte.ts`), logique clavier et choix (`useSaisieContexte.ts`), panneau (`PanneauSaisie.tsx`), liste des éléments ajoutés (`BandeauContexteAjoute.tsx`).
- `components/chat/BarreDeSaisie.tsx` et `ChatIA.tsx` branchés ; textes français et anglais dans `lib/textesPanneauxContexte.ts`.
- Les listes (skills, connecteurs, bibliothèque) se chargent dès l'apparition de la barre, sont gardées en cache et se rafraîchissent quand un skill ou un connecteur change (`lib/invalidationContexteChat.ts`). Les ressources d'un connecteur ne se lisent que quand on ouvre ce connecteur dans le panneau.
- Plein écran de la saisie : les panneaux `/` et `@` et la liste des éléments ajoutés y fonctionnent aussi (un seul panneau ouvert à la fois).
- Un message renvoyé, régénéré ou modifié reprend ses éléments ajoutés (gardés en mémoire sur le message, `MessageAffiche.contexteAjoute`, donc perdus au rechargement de la page : le serveur ne les enregistre pas avec le message).
- Page publique Découvrir (`lib/guidesDecouvrir/classinus.ts`) et sa version anglaise (`lib/i18n/textesGuidesDecouvrir.ts`).

Backend :
- `core/contexte_ajoute.py` : transforme les éléments choisis en un court bloc de consignes ajouté au prompt système, sans aucune lecture avant l'appel du modèle (testé par `test_contexte_ajoute.py`).
- `api/chat.py` et `core/main.py` : nouveau champ `contexte_ajoute` du message.
- `connexions/mcp_personnalises.py` : nouvelle route `GET /api/mcp-personnalises/{id}/ressources`.
- `migrations/2026_12_06_guide_panneaux_contexte_chat.sql` : ajoute la section 9 (français puis anglais) à l'article 1.6 du guide, dans la table `documents`. Préparée et vérifiée en lecture seule, volontairement NON appliquée : tant que la fonctionnalité n'est pas en production, le guide ne doit pas la décrire.

## Contrôles faits le 2026-12-06
- `node tests/verifier-contexte-ajoute.mjs`, `verifier-composants-natifs.mjs`, `verifier-couleurs-theme.mjs`, `verifier-i18n.mjs` : passent.
- Syntaxe de tous les fichiers modifiés vérifiée avec TypeScript. Le contrôle de types complet et `next build` n'ont PAS pu être faits (pas de bibliothèques installées, pas de réseau).
- `python3 -m unittest test_contexte_ajoute` : 13 tests, 1 ignoré (il demande `fastapi`, absent de cette machine).

## Ce qui reste à faire
1. Fabriquer le projet (`next build`) avec ses bibliothèques et regarder à l'écran, sur ordinateur et sur téléphone, y compris la saisie en plein écran. C'est le point le plus important.
2. Essayer un vrai envoi avec un skill, un fichier, un connecteur et une ressource, puis un renvoi et une modification de la question.
3. Relancer `python3 -m unittest test_contexte_ajoute` là où `fastapi` est installé (pour le test ignoré).
4. À la fusion : appliquer la migration du guide dans Supabase (production), vérifier que la ligne 62 de `documents` a sa section 9 et que son embedding se recalcule tout seul.
5. Fusion dans `main` : backend d'abord, puis frontend. Ensuite, comme l'exige `CLAUDE.md` : supprimer les deux branches (locales et GitHub), supprimer ce sous-dossier `chantiers/panneaux-contexte-chat/` et sa ligne dans `chantiers/README.md`.

## Décisions prises par Bourama
- Le `/` ouvre un panneau filtrable pour choisir un skill, un connecteur, un élément de la bibliothèque ou une ressource d'un connecteur.
- Le `@` ouvre un panneau filtrable pour changer de modèle.
- Un panneau structuré juste au-dessus de la barre de saisie montre ce qui est ajouté.
- Travail sur une nouvelle branche, directement.
- 2026-12-06 : « continue et termine ce chantier dans sa branche et pousse » (pas de fusion demandée).

## Points ouverts
Deux questions posées à Bourama sans réponse, avec le choix pris par défaut dans le code :
- Le `@` change le modèle pour tous les messages suivants, exactement comme le sélecteur du haut du chat (à confirmer : pour ce message seulement, ou pour toute la conversation ?).
- Les éléments ajoutés avec `/` valent pour le message en cours seulement et sont vidés à l'envoi (à confirmer : ou restent-ils attachés à la conversation ?).

## Pour l'IA qui reprend ce chantier
Relire les deux branches et `git fetch` : `main` a pu avancer. Vérifier d'abord que `components/chat/BarreDeSaisie.tsx` est toujours branché sur `useSaisieContexte` (barre et plein écran), puis lancer `node tests/verifier-contexte-ajoute.mjs` et `python3 -m unittest test_contexte_ajoute` côté backend. Les outils réels que le modèle utilise sont `gerer_skill` (action consulter), `gerer_document_bibliotheque` (action lire_entier, documents PDF et texte seulement) et l'outil de lecture de ressources du connecteur.
