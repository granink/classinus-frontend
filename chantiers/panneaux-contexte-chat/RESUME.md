# Panneaux « / » et « @ » de la barre de saisie du chat

- **Statut** : en cours, code écrit sur une branche, pas encore fusionné dans `main`, pas encore vu à l'écran par Bourama
- **Dernière mise à jour** : 2026-12-06
- **Dépôts concernés** : classinus-frontend et classinus-backend (aucun changement dans Supabase)
- **Branche(s)** : `feat/panneaux-contexte-chat` dans le frontend et dans le backend

## Le but, en langage clair
Avant, on ne pouvait rien ajouter au chat comme contexte depuis la barre de saisie : ni skill, ni connecteur, ni fichier de la bibliothèque, ni ressource d'un connecteur. Maintenant :
- taper `/` ouvre un panneau juste au-dessus de la barre pour choisir ce qu'on ajoute au message ; il se filtre à chaque lettre tapée ;
- taper `@` ouvre un panneau pour changer de modèle, filtrable aussi ;
- ce qui est ajouté apparaît dans une liste rangée par type juste au-dessus de la barre, avec un bouton pour retirer chaque élément et un bouton pour replier la liste.

## Ce qui est déjà fait
Frontend :
- `lib/contexteAjoute.ts` : liste des éléments ajoutés, détection du `/` et du `@` dans le texte, filtre sans accents, forme envoyée au serveur (testé par `tests/verifier-contexte-ajoute.mjs`).
- `components/chat/contexte/` : chargement des listes (`useDonneesContexte.ts`), logique clavier et choix (`useSaisieContexte.ts`), panneau (`PanneauSaisie.tsx`), liste des éléments ajoutés (`BandeauContexteAjoute.tsx`).
- `components/chat/BarreDeSaisie.tsx` et `ChatIA.tsx` branchés ; textes français et anglais dans `lib/textesPanneauxContexte.ts`.
- Les listes (skills, connecteurs, bibliothèque) se chargent dès l'apparition de la barre, sont gardées en cache et se rafraîchissent quand un skill ou un connecteur change (`lib/invalidationContexteChat.ts`). Les ressources d'un connecteur ne se lisent que quand on ouvre ce connecteur dans le panneau.

Backend :
- `core/contexte_ajoute.py` : transforme les éléments choisis en un court bloc de consignes ajouté au prompt système, sans aucune lecture avant l'appel du modèle (testé par `test_contexte_ajoute.py`).
- `api/chat.py` et `core/main.py` : nouveau champ `contexte_ajoute` du message.
- `connexions/mcp_personnalises.py` : nouvelle route `GET /api/mcp-personnalises/{id}/ressources`.

## Ce qui reste à faire
1. Fabriquer le projet (`next build`) et regarder à l'écran, sur ordinateur et sur téléphone : ce contrôle n'a pas pu être fait depuis la session qui a écrit le code (pas de bibliothèques installées, donc ni types complets ni build).
2. Essayer un vrai envoi avec un skill, un fichier, un connecteur et une ressource.
3. Décider du plein écran de la saisie (voir points ouverts).
4. Fusionner dans `main` (backend d'abord, puis frontend), puis supprimer les branches.

## Décisions prises par Bourama
- Le `/` ouvre un panneau filtrable pour choisir un skill, un connecteur, un élément de la bibliothèque ou une ressource d'un connecteur.
- Le `@` ouvre un panneau filtrable pour changer de modèle.
- Un panneau structuré juste au-dessus de la barre de saisie montre ce qui est ajouté.
- Travail sur une nouvelle branche, directement.

## Points ouverts
Deux questions posées à Bourama sans réponse, avec le choix pris par défaut dans le code :
- Le `@` change le modèle pour tous les messages suivants, exactement comme le sélecteur du haut du chat (à confirmer : pour ce message seulement, ou pour toute la conversation ?).
- Les éléments ajoutés avec `/` valent pour le message en cours seulement et sont vidés à l'envoi (à confirmer : ou restent-ils attachés à la conversation ?).

Autres points :
- La zone de saisie en plein écran n'a pas encore les panneaux `/` et `@`.
- Un message renvoyé ou régénéré ne reprend pas les éléments ajoutés.
- Le guide de Classinus (Supabase) ne parle pas encore du `/` et du `@` ; à ajouter en français et en anglais.

## Pour l'IA qui reprend ce chantier
Relire les deux branches et `git fetch` : `main` a pu avancer. Vérifier d'abord que `components/chat/BarreDeSaisie.tsx` est toujours branché sur `useSaisieContexte`, puis lancer `node tests/verifier-contexte-ajoute.mjs` et `python3 -m unittest test_contexte_ajoute` côté backend. Les outils réels que le modèle utilise sont `gerer_skill` (action consulter), `gerer_document_bibliotheque` (action lire_entier, documents PDF et texte seulement) et l'outil de lecture de ressources du connecteur.
