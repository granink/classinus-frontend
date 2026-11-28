# Ce qui reste à faire

[English version](RESTE_A_FAIRE.md) · **Version française**

[Retour au chantier](README.fr.md)

## 0. Mettre la branche à niveau avec `main` (à faire en premier)

Au moment de l'envoi, `main` avait 15 commits de plus que le départ de la branche (`ce9d8c3`, `main` à `c79f2f8`) : roue des outils, message d'attente, chat collé à droite, modèle dans l'en-tête, tableaux. Rien n'a été fusionné ni réécrit.

Un essai de fusion donne deux conflits, `components/AppSidebar.tsx` et `components/MenuGroupeRail.tsx`. `components/EspaceBibliotheque.tsx`, `components/chat/ChatIA.tsx` et les deux index de documentation se fusionnent seuls, à relire. Garder les deux travaux, puis relancer les contrôles et vérifier que le menu masqué reste en place dans la nouvelle barre latérale.

## 1. Traductions anglaises (obligatoire)

Ajouter dans `lib/i18n/interface.ts` (clé française exacte), liste relevée le 28 novembre 2026, à revérifier :

* Éditeur
* Communauté
* Documents
* Skills
* Appli MCP
* Personnalisés
* Articles
* Produits
* Bientôt
* Cette section arrive bientôt
* Relie tes applications et tes serveurs MCP à Classinus
* Thème, relances proactives et démarrage avec Windows
* à tes applications MCP
* Écris et lance du code, avec tes fichiers sous la main
* Les articles de la communauté
* Les produits de la communauté
* Crée des procédures, règles, comportements et styles pour guider les réponses de Classinus. Chaque type a son propre format ; active les éléments utiles.
* La Configuration regroupe quatre types d'éléments [...] Tu peux créer ou modifier ces éléments et activer ceux dont tu as besoin. (texte complet dans `lib/aideSections.tsx`)
* Crée et modifie tes consignes personnelles pour adapter les réponses de Classinus.
* Tes consignes perso pour Classinus. Tu peux en ajouter plusieurs, clique sur l'une d'elles pour l'ouvrir en grand et la modifier tranquillement.

Vérifier aussi les textes composés, que le relevé ne couvre pas : « Connecte-toi ou crée un compte pour gérer tes applications MCP. » et les libellés « Aller à ... » de la palette de commandes.

## 2. Pages Découvrir et référencement (rien n'est commencé)

Fichiers : `app/decouvrir/**`, `components/*Decouvrir*.tsx`, `lib/sectionsDecouvrir.tsx`, `lib/questionsDecouvrir.ts`, `lib/usagesDecouvrir.ts`, `lib/usagesPlateformeDecouvrir.ts`, `lib/ctaDecouvrir.ts`, `app/llms.txt/route.ts`, `app/sitemap.ts`, `app/robots.ts`, `lib/i18n/positionnementDecouvrir.ts`, `lib/i18n/interface.ts`.

Proposition de Claude (non validée par Bourama) :

* Les pages qui ne décrivent que des parties masquées (Bureau sauf l'éditeur, les trois pages Concentration, `/decouvrir/bibliotheque/telephone`) sortent de toutes les listes et renvoient ailleurs avec `redirect()` (comme `app/mon-espace`), sous condition de `MASQUAGE`, sans suppression.
* La page `/decouvrir/bureau/editeur` reste, présentée comme l'éditeur seul (adresse inchangée).
* Retirer ou conditionner toute mention des parties masquées ; appliquer les nouveaux noms et chemins ; présenter Communauté.
* Plan du site : retirer les établissements, remplacer `/bibliotheque` par `/bibliotheque/publique`.
* `robots.ts` : ajouter `/communaute` aux pages privées.
* `ctaDecouvrir` : vérifier les libellés « Ouvrir X dans Y » avec les nouveaux groupes.

## 3. Serveur (rien n'est désactivé)

Voir le dossier du même nom dans `classinus-backend`. Tant que ce n'est pas fait, l'IA peut encore programmer des rappels, utiliser les codes et les outils masqués, et les fichiers reçus par code apparaissent encore dans l'activité récente du tableau de bord.

## 4. Vérifications

* Captures et essais sur téléphone et ordinateur : débordements, clics, bouton retour, barre du bas, fenêtres flottantes du chat, tiroir, anciennes adresses, thèmes clair et sombre, interface en anglais.
* Vérifier l'application PC et l'application mobile (export statique).
* Relecture indépendante.
* Mettre à jour la documentation générale (`docs/ARCHITECTURE`, `docs/CARTOGRAPHIE_TECHNIQUE`, README) en français et en anglais.

## 5. Points à confirmer avec Bourama

* Noms des sous onglets « Applications » et « Personnalisés ».
* Carte de mise à jour visible seulement dans l'application installée sur téléphone.
* Réglage « Je suis prof » masqué.
* Sort des éléments de Configuration réglés sur « destinataires seulement » : sans codes, ils ne s'appliquent plus à personne et leur propriétaire ne peut plus changer ce choix. Compter les cas dans Supabase avant de décider.
