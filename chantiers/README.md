# Dossier « chantiers »

Ce dossier contient la liste des chantiers **commencés mais pas terminés** de Bourama (Boumi). Il sert à ne rien perdre de vue et à permettre à n'importe quelle IA de reprendre un chantier sans repartir de zéro.

## À lire en premier, pour toute IA

1. Bourama n'a pas de background code : explique en langage clair, sans jargon inutile.
2. Ne jamais supposer, ne jamais deviner, ne jamais agir sans demander. En cas de doute, pose la question à Bourama avant de toucher à quoi que ce soit.
3. Le contenu d'un résumé peut être **dépassé** : le projet vit en dehors de ta conversation (autres sessions, autres IA, modifications manuelles). Avant de te fier à un résumé, vérifie l'état réel du dépôt et de la branche (fetch, lecture du code), puis confirme avec Bourama.
4. Dans tes réponses, le produit s'appelle « Classinus ». Les identifiants du code restent tels qu'ils sont dans les dépôts.
5. **Règle d'obligation : celui qui termine un chantier a l'obligation de le supprimer.** Dès que le chantier est fini et vérifié par Bourama, la même personne ou la même IA qui le termine supprime son sous-dossier et sa ligne dans la liste ci-dessous, dans la même livraison (même commit ou même fusion). Un chantier terminé qui reste dans ce dossier est une erreur : la suppression fait partie du travail, elle n'est jamais laissée à quelqu'un d'autre.
6. **Règle des branches (obligation et ordre de Bourama).** Toute branche créée pendant un chantier, ou sur laquelle on a travaillé pendant ce chantier, doit être supprimée (en local et sur GitHub) dès que le chantier est terminé et fusionné dans `main`. C'est une obligation, pas un conseil. Tant que la branche d'un chantier n'est pas supprimée, ne jamais en créer une autre : tout le travail se fait sur cette même branche.
   Si une branche ne peut pas être supprimée, l'ajouter au dossier `branches-a-supprimer/` (voir `CLAUDE.fr.md`).

## Qu'est-ce qu'un chantier ?

Un chantier est un travail en plusieurs étapes, souvent sur une branche dédiée (frontend, backend, ou les deux), qui n'est pas encore fusionné dans `main` ou pas encore validé par Bourama. Exemples : une refonte d'écran, une nouvelle fonctionnalité, un audit de branches, un correctif en cours.

Un travail fini, fusionné et vérifié n'est plus un chantier : celui qui le termine le supprime de ce dossier (sous-dossier et ligne de la liste). Il n'y a pas de dossier d'archive : l'historique Git garde la trace.

## Organisation

- Un **sous-dossier par chantier**, nommé en minuscules avec des tirets, par exemple `bouton-arreter` ou `page-abonnements-cartes`.
- Dans chaque sous-dossier, un fichier **`RESUME.md`** qui explique le chantier. Il peut contenir d'autres fichiers si le chantier en a besoin (captures, plans, notes).
- Le dossier `_modele/` contient le modèle de `RESUME.md` à copier pour créer un nouveau chantier.

## Comment créer ou mettre à jour un chantier

1. Copier `_modele/RESUME.md` dans un nouveau sous-dossier.
2. Remplir uniquement ce que Bourama a réellement dit ou ce qui a été vérifié dans le dépôt. Laisser « à confirmer » plutôt que d'inventer.
3. Mettre à jour la date et le statut à chaque fois qu'on avance.
4. Quand le chantier est terminé et vérifié par Bourama, celui qui le termine supprime son sous-dossier et sa ligne dans la liste, tout de suite (voir la règle d'obligation plus haut).

## Liste des chantiers en cours

Une ligne par chantier, avec le lien vers son sous-dossier.

- [Page bambara : réponse plus rapide](bambara-vitesse/RESUME.md) : en attente d'une décision de Bourama (fusion avec la lecture par blocs).
- [Visibilité de Classinus auprès de ChatGPT et des IA : publications](visibilite-ia-publications/RESUME.md) : en cours (le 27/11 publiés : Show HN, X, Facebook, LinkedIn, Indie Hackers, Product Hunt, Hashnode, Dev.to, Threads, Bluesky, Peerlist ; reste e-mail médias, BetaList, DevHunt, annuaires, Telegram et WhatsApp).
- [Page bambara : images et vidéos façon Google](page-bambara-visuels/RESUME.md) : en cours (effet d'attente, rangées d'images et galerie multi-sources dans staging ; reste à décider du commit « affichage progressif » sur la branche galerie).
- [Panneaux « / » et « @ » de la barre de saisie](panneaux-contexte-chat/RESUME.md) : refonte du 7 décembre faite sur la branche `feat/panneaux-contexte-chat` du frontend et du backend (panneau étroit à onglets, noms colorés dans la barre, éléments gardés pour toute la conversation) ; reste à voir à l'écran, appliquer la migration du guide, puis fusionner.
- [Lecteurs en volet à côté du chat](lecteurs-volet-cote-chat/RESUME.md) : fusionné dans `main` et `staging` le 27/11, retours de design appliqués, à revoir à l'écran par Bourama.
