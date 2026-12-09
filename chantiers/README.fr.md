[English version](README.md) · **Version française**

# Registre des travaux en cours

Ce dossier contient les travaux qui n'ont pas encore été confirmés comme terminés par le responsable du projet. C'est un registre de coordination, pas une liste des fonctionnalités du produit.

> **Important :** les entrées sont des notes issues de sessions de travail antérieures. Leur statut peut avoir changé. Avant de reprendre un élément, vérifier la branche actuelle, le code, les tests et le déploiement. Une note dans ce fichier ne prouve pas qu'une fonctionnalité est disponible pour les utilisateurs.

## Règles de travail

1. Expliquer les travaux techniques dans un langage clair et éviter le jargon inutile.
2. Ne pas deviner lorsqu'une décision produit ou un critère d'acceptation manque. Noter explicitement l'incertitude.
3. Considérer les résumés comme du contexte historique. Vérifier le dépôt et la branche réels avant de s'y fier.
4. Employer le nom **Classinus** dans les textes visibles. Conserver les identifiants du code.
5. Retirer un chantier de ce registre uniquement après fusion et vérification du résultat par le responsable du projet.
6. Supprimer une branche uniquement après fusion de ses modifications et vérification du résultat. Si la suppression est bloquée, consigner la branche dans `branches-a-supprimer/`.

## Qu'est-ce qu'un chantier ?

Un chantier est une modification en plusieurs étapes qui n'a pas encore été fusionnée ou acceptée. Un élément fusionné qui attend encore la vérification du responsable du projet reste ouvert jusqu'à cette vérification.

## Organisation des dossiers

- Un dossier par chantier, nommé en minuscules avec des tirets.
- Chaque dossier contient un fichier `RESUME.md` indiquant l'objectif, le statut actuel, les dépôts concernés, les branches, les travaux terminés et les questions ouvertes.
- `_modele/RESUME.md` est le modèle des nouveaux chantiers.

## Entrées actuelles

- [Page Bambara : réponses plus rapides](bambara-vitesse/RESUME.md) : en attente de la décision du responsable du projet sur la combinaison de l'ancienne approche de diffusion progressive avec la lecture par blocs.
- [Visibilité de Classinus auprès des systèmes d'IA](visibilite-ia-publications/RESUME.md) : travail de publication. Le relevé du 27 novembre indique plusieurs canaux comme publiés et d'autres démarches restantes. Le statut des publications externes doit être revérifié avant toute présentation comme information actuelle.
- [Page Bambara : recherche d'images et de vidéos](page-bambara-visuels/RESUME.md) : les notes décrivent du travail dans `staging`. Ne pas le présenter comme faisant partie du code de production sans vérifier sa présence dans `main` et dans l'application déployée.
- [Lecteurs à côté de la conversation](lecteurs-volet-cote-chat/RESUME.md) : les notes indiquent une fusion dans `main` et `staging` le 27 novembre, mais une vérification visuelle par le responsable du projet reste attendue. Le chantier reste ouvert jusqu'à l'enregistrement de cette vérification.
- [Sites publiés](sites-publies/RESUME.fr.md) : la note du 6 décembre décrit des changements frontend dans `main`, notamment les pages publiques affichant uniquement le site et le rafraîchissement automatique. Le test navigateur mentionné dans la note n'a pas été rejoué pendant cet audit ; les limites connues y sont conservées.
- [Sources citées dans le texte de la conversation](sources-puces-citations/RESUME.fr.md) : la note du 5 décembre consigne des changements dans `main` et des vérifications visuelles encore attendues du responsable du projet. Ne pas traiter les notes de test sur `staging` comme une preuve de production.
- [Résumé des outils utilisés](resume-outils-chat/RESUME.fr.md) : l'ancienne note mentionne encore `feat/resume-outils-participe-passe`, absente de la liste exhaustive des branches consultée le 6 décembre. L'implémentation du résumé est maintenant visible dans `main` (`lib/resumeOutils.ts` et son import dans `components/chat/OutilResultatBulle.tsx`) ; l'ancienne note de vérification en production doit être revérifiée avant de reprendre le travail.
- [Correctifs de l'audit de sécurité](correctifs-audit-securite/RESUME.fr.md) : partie frontend des correctifs de l'audit du 7 décembre (en-têtes de sécurité du site, mises à jour signées de l'appli téléphone). Code écrit ; reste le build et l'essai sur un appareil.

## Source de vérité

L'implémentation actuelle est le code de la branche examinée, appuyé par les tests et la configuration. Ce registre sert uniquement à retrouver les travaux inachevés ou en attente de validation. Il ne doit pas être utilisé seul pour affirmer qu'une fonctionnalité est activée.
