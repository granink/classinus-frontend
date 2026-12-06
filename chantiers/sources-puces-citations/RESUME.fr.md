> [English version](./RESUME.md) · **Version française**

# Sources de la conversation : puces de citation dans le texte

- **Statut :** le journal de travail indique que la cause du problème d'affichage a été corrigée le 4 décembre et que les améliorations du panneau multi-sources ont été fusionnées dans `main` le 5 décembre. Une vérification réelle en production par le responsable du projet reste attendue.
- **Dernière mise à jour de la note :** 5 décembre 2026.
- **Dépôts concernés :** `granink/classinus-frontend` et `granink/classinus-backend`.
- **Branche historique :** la note initiale mentionne `staging` ; des changements ultérieurs consignés dans le même document ont été fusionnés dans `main`. Ne pas traiter l'ancien nom de branche comme l'état actuel.

## Objectif

Lorsque l'IA utilise une source, afficher dans le texte de sa réponse une petite puce avec le logo et le titre du site source. C'est l'IA qui écrit le marqueur de citation ; l'application l'affiche. Le placement automatique par l'application a été refusé après avoir produit des emplacements incorrects.

## Pourquoi l'affichage initial échouait

Le moteur `react-markdown` supprimait les adresses dont le protocole ne figurait pas dans sa liste autorisée. L'adresse `citation:5` arrivait donc vide et seul un chiffre apparaissait. Le correctif consigné ajoute `transformerAdresse` dans `BulleMessage.tsx` et le passe comme `urlTransform`. Le test initial indiquait que `citation:5` était conservé tandis que les liens `javascript:` restaient bloqués. Ce test n'a pas été rejoué pendant le nettoyage du dépôt.

## Implémentation frontend consignée dans le journal

- `transformerAdresse` traite l'adresse personnalisée de citation.
- `components/chat/PuceSource.tsx` affiche la puce de source dans le texte.
- Plusieurs sources qui justifient le même passage sont regroupées dans une seule puce, avec un compteur et un panneau listant les sources.
- Le panneau s'ouvre au survol et au clic, y compris pour une source unique. Il affiche le titre de la page, le domaine, l'extrait du passage et l'indicateur de source.
- Les marqueurs voisins comme `[[3]] [[4]]` ou `[[3, 4]]` sont normalisés en une citation combinée.
- `ContexteSourcesConversation` retrouve les informations de sources des anciens messages afin que l'IA puisse citer des sources de tours précédents.
- La ligne d'outils et la section finale « Sources (N) » utilisent le composant commun de liste de sources `BlocSources.tsx` / `PanneauSources.tsx` ; le journal indique que leur liste se déplie sous la ligne au lieu d'apparaître en superposition.

## Dépendances backend

Le backend fournit les consignes de citation et la numérotation des sources. Voir [la note de travail backend](https://github.com/granink/classinus-backend/blob/main/chantiers/sources-puces-citations/RESUME.fr.md), `REGLE_CITATIONS_SOURCES` dans `core/profils_agents.py` et le contexte de numérotation des sources envoyé au modèle.

## Vérifications restantes

La note initiale demande au responsable du projet de tester une vraie recherche Web sur staging et d'examiner les panneaux de sources dépliés sur ordinateur et téléphone. Elle signale aussi que certains modèles peuvent ne pas suivre de manière fiable les consignes de marqueur de citation. Ces vérifications ne sont pas certifiées par le présent nettoyage du dépôt.
