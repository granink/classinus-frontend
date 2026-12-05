# Résumé des outils du chat (05/12/2026)

Branche : feat/resume-outils-participe-passe (depuis staging).

## Ce que veut Bourama
- La ligne « X outils utilisés » devient une phrase au participe passé : « Lu 2 documents, cherché sur le web, exécuté 1 commande ».
- Elle commence toujours par un verbe, jamais par un chiffre, sans icône (la flèche de dépliage reste).
- Dès que l'IA reprend la parole, le groupe d'outils précédent est terminé et se replie. Seul le dernier groupe, pas encore suivi de texte, reste en mode travail.

## Familles
Lu, cherché (sur le web si tout vient du web), exécuté, créé, généré, consulté (application connectée de famille inconnue, avec son nom), autre action.
Trois familles affichées au plus, le reste dans « et autres actions ». Singulier et pluriel gérés, français et anglais.
Un connecteur personnalisé garde la famille de son outil si elle est connue, sinon « Consulté NomDuConnecteur ».

## Fichiers
- lib/resumeOutils.ts : famille de chaque outil et phrase.
- components/chat/OutilResultatBulle.tsx : affichage du résumé à la place de l'ancien texte.
- components/chat/BulleMessage.tsx : un groupe suivi de texte est terminé tout de suite.
- lib/i18n/interface.ts : anciennes traductions « tools used » retirées.

## Reste à faire
- Vérifier en production après le push sur staging.
- Cas non gérés : un outil en échec est compté comme les autres (aucune information d'échec disponible dans la ligne).
