# Contenus riches du chat

- **Statut** : graphiques refaits et poussés sur staging, à vérifier par Bourama ; les autres contenus restent à faire
- **Dernière mise à jour** : 2026-12-16
- **Dépôts concernés** : classinus-frontend et classinus-backend
- **Branche** : `staging`

## Le but, en langage clair
Corriger les contenus riches du chat (certains dans leur taille, d'autres en entier). Couleurs des graphiques choisies par Classinus lui-même.

## Fait
- Courbes, aires, barres (groupées, empilées, couchées), camembert et anneau : titres, unités, axes, légende, valeurs, pourcentages, total, source, téléchargement.
- Code : `components/chat/GraphiqueDonnees.tsx`, `components/chat/graphique/`, `lib/graphiques.ts`, test `tests/verifier-graphiques.mjs`, consigne dans `core/profils_agents.py`.

## Reste
Liste numérotée des autres contenus riches (1 à 28 dans la conversation avec Bourama), à traiter un par un avec lui.

## Widgets et animations 2D et 3D (16/12/2026, numéros 4, 5 et 6)
- Posés à plat : plus de cadre autour de la scène, lecteur épuré, conteneur principal des widgets sans carte, hauteur des animations qui suit la largeur.
- Couleurs choisies par Classinus (`PALETTES_VISUELS` dans `lib/paletteIframe.ts`, consigne dans `core/profils_agents.py`). Les dessins SVG et les sites publiés gardent leur mise en page.
- Retrait des cadres des boutons d'action repris de main.
- À vérifier par Bourama sur staging.
