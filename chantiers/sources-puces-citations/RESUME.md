# Sources du chat : puces dans le texte

- **Statut** : code écrit et vérifié sur les types le 04/12, pas encore vu en production par Bourama
- **Dernière mise à jour** : 2026-12-04
- **Dépôts concernés** : classinus-frontend et classinus-backend
- **Branche** : `staging`

## Le but, en langage clair
Les sources du chat n'ont jamais bien marché. Bourama veut, quand l'IA s'appuie sur une source, une puce avec le logo et le nom du site, sur un fond plein (c'est le fond qui la fait remarquer), sans bordure ni carte, avec les détails au survol.

## Pourquoi les essais précédents ont échoué
On demandait à l'IA de placer elle-même les numéros dans son texte. Elle les oubliait ou se trompait. Les citations en ligne ont été désactivées le 02/09 à la demande de Bourama.

## Ce qui est fait
- Backend : chaque source web envoie maintenant un extrait du texte de la page (`extrait`, 1500 caractères au plus).
- Frontend : `lib/citationsAuto.ts` place les marqueurs en comparant chaque phrase aux sources, sans passer par l'IA et sans toucher au texte enregistré.
- Frontend : `components/chat/PuceSource.tsx`, puce commune au texte et à la liste des outils.
- Documentation : `docs/SOURCES_CHAT.md` et `.fr.md`.

## Ce qui reste à faire
1. Bourama vérifie en production (staging) sur une vraie recherche web : puces au bon endroit, survol, clic.
2. Ajuster les seuils de `citationsAuto.ts` si trop de puces manquent ou si certaines tombent sur la mauvaise phrase.

## Points ouverts
- Une source dans une autre langue que la réponse n'aura pas de puce dans le texte (elle reste dans la liste de la bulle d'outil).
- Les sources de GitHub, Notion ou Drive n'ont pas d'extrait : elles n'auront de puce dans le texte que si leur titre recoupe la phrase.

## Pour l'IA qui reprend ce chantier
- Relire le code réel : `lib/citationsAuto.ts`, `components/chat/PuceSource.tsx`, `core/execution_outils.py` (fonction des sources web) côté backend.
- Ne pas redemander à l'IA de placer les numéros elle-même.
