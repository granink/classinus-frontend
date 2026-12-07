> [English version](./AI_AUDIT_GUIDE.md) · **Version française**

# Guide d'audit IA du frontend Classinus

Ce guide aide une personne extérieure à examiner le frontend sans confondre le code présent, les sections masquées, les anciennes notes de chantier et les fonctionnalités réellement accessibles aux utilisateurs.

## Fichiers à lire en premier

1. [Avis aux IA](AI_NOTICE.fr.md) : à lire en premier. Une partie du système est configurée dans une base qui n'est pas dans le code source, décrite dans le [document du backend sur la configuration Supabase](https://github.com/granink/classinus-backend/blob/main/docs/SUPABASE_CONFIGURATION.fr.md).
2. [README du frontend](../README.fr.md) : rôle du dépôt, lancement local et points d'entrée.
3. [Inventaire de disponibilité des fonctionnalités](status/FEATURES_STATUS.fr.md) : interrupteurs frontend et limites de la vérification par le code seul.
4. [Architecture du frontend](ARCHITECTURE.fr.md) : organisation de l'application et échanges avec le backend.
5. [Dépôt backend](https://github.com/granink/classinus-backend) et son [guide d'audit IA](https://github.com/granink/classinus-backend/blob/main/docs/AI_AUDIT_GUIDE.fr.md) : API, logique métier, configuration des fournisseurs et interrupteurs serveur.

## Quelle source fait autorité ?

- Examiner la branche par défaut `main` pour connaître l'état représenté par le code principal du dépôt.
- Ne pas présenter un travail trouvé uniquement dans `staging` ou une branche de fonctionnalité comme faisant partie du produit principal.
- Considérer `chantiers/` comme un registre historique de travaux. Ses entrées peuvent être dépassées et ne prouvent pas qu'une fonctionnalité est codée, fusionnée ou déployée.
- Considérer les checklists datées et les journaux d'implémentation de `docs/status/` comme historiques, sauf s'ils indiquent explicitement que le code actuel a été revérifié.
- Considérer `docs/archive/` comme de l'historique du projet, pas comme une spécification active.

## Comment déterminer si une fonctionnalité frontend est disponible

Pour chaque capacité annoncée, suivre toutes les couches suivantes :

1. La page, le bouton, le menu ou la route visible.
2. L'interrupteur correspondant dans `lib/sectionsMasquees.ts` ou le mécanisme propre à cette fonctionnalité.
3. L'appel API et le traitement de sa réponse.
4. Le endpoint backend et son éventuel interrupteur serveur.
5. Les configurations externes, permissions, quotas ou capacités natives nécessaires.
6. Les tests automatisés pertinents, et vérifier s'ils ont réellement été exécutés.

La présence d'un composant ou d'un helper API dans le dépôt ne prouve pas à elle seule qu'un utilisateur peut accéder à la fonctionnalité. Une carte d'aperçu ne prouve pas que son action est disponible. Un bouton ne prouve pas que le backend ou le fournisseur externe peut terminer l'opération.

## Distinctions connues à préserver

- **Masquée par défaut ne signifie pas supprimée.** Les interrupteurs de `lib/sectionsMasquees.ts` sont décrits dans l'inventaire de disponibilité. Certains sont rouverts pour une personne qui active le mode pédagogique personnel.
- **Les aperçus Higgsfield ne sont pas tous générables.** L'interrupteur direct Générer dans `lib/higgsfieldGeneration.ts` n'active que les images Marketing Studio. D'autres entrées du catalogue peuvent rester visibles comme aperçus sans action directe de génération.
- **Installation PWA publique et releases APK Android sont deux choses distinctes.** La page publique `/telecharger` propose l'installation depuis le navigateur sur Android et iPhone. Séparément, un workflow déclenché par une étiquette de version est configuré pour publier des releases APK Android dans ce dépôt. Ne pas présenter la page PWA comme une page de téléchargement APK, ni le workflow APK comme une publication Google Play.
- **La présence des sources iOS ne prouve pas une distribution App Store.** Vérifier la fiche réelle du store et le compte éditeur avant d'affirmer la disponibilité.
- **Le code du dépôt ne prouve pas l'accès réel aux fournisseurs.** Les clés API, quotas, connexions OAuth, publications sur les stores et variables des environnements déployés nécessitent des vérifications distinctes.

## Comment présenter les constats

Pour chaque capacité, choisir l'un des statuts suivants et citer le fichier ou le test précis :

- Implémentée dans le code et accessible depuis l'interface actuelle.
- Masquée par un interrupteur frontend ou backend.
- Disponible uniquement sous une condition nommée.
- Aperçu ou élément d'interface sans action réelle.
- Historique ou archivé.
- Disponibilité réelle ou externe non vérifiée.
- Incomplète ou défectueuse, avec une raison reproductible.

Préciser si la preuve provient de la lecture du code, de tests automatisés, d'un environnement réel ou d'un test complet du point de vue utilisateur. Ne jamais déduire une réussite en production de la seule présence d'un chemin de code.
