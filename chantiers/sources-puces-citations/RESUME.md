# Sources du chat : puces dans le texte

- **Statut** : cause trouvée et corrigée le 04/12 (poussée sur staging), à vérifier en production par Bourama
- **Dernière mise à jour** : 2026-12-05 (numérotation de toute la conversation et panneau au clic)
- **Dépôts concernés** : classinus-frontend et classinus-backend
- **Branche** : `staging`

## Le but, en langage clair
Quand l'IA s'appuie sur une source, une puce avec le logo et le nom du site, sur un fond plein (le fond la fait remarquer), sans bordure ni carte, avec les détails au survol. C'est **l'IA qui place les marqueurs**, pas l'appli (décision de Bourama le 04/12, après l'échec d'un placement automatique).

## Pourquoi ça n'avait jamais marché
Le moteur de rendu du texte (`react-markdown`) vide toute adresse de lien dont le protocole n'est pas http, https, mailto, irc ou xmpp. Le lien `citation:5` arrivait vide, donc un simple chiffre s'affichait. Correction : `transformerAdresse` dans `BulleMessage.tsx`, passée en `urlTransform`. Vérifié sur un exemple : avant, adresse vide ; après, `citation:5` ; un lien `javascript:` reste bloqué.

## Ce qui est fait
- Frontend : `transformerAdresse` (cause de l'échec), `components/chat/PuceSource.tsx` (puce du texte uniquement).
- Backend : consigne de base `<citations_sources>` (`REGLE_CITATIONS_SOURCES`, `core/profils_agents.py`, branchée dans `core/construction_system_prompt.py`) et note avec les numéros ajoutée à chaque résultat sourcé (`core/execution_outils.py`).
- La ligne d'outils (`SourcesBulle.tsx`) n'est pas touchée : Bourama ne voulait pas qu'on y change quoi que ce soit.
- Documentation : `docs/SOURCES_CHAT.md` et `.fr.md`.

## Ajusté le 05/12 (retour de Bourama après test)
- Plusieurs sources sur le même passage : une seule puce (logo et titre de la première, puis `+N`), la liste de toutes les sources dans la bulle au survol. Les marqueurs voisins `[[3]] [[4]]` ou `[[3, 4]]` sont fusionnés en `citation:3,4` par `normaliserCitations`.
- Puce plus courte : titre limité à 120 px avec fondu au bord.
- Le titre affiché est celui de la page (vérifié en base : la recherche web renvoie de vrais titres) ; le nom du site ne sert que si la source n'a pas de titre.

## Ajouté le 05/12 (deuxième retour de Bourama)
- Une puce à plusieurs sources ouvre, au clic, un petit panneau sous la puce qui liste toutes les sources (PC et téléphone). La bulle au survol ne reste que pour une source unique.
- Puce deux fois plus courte : titre limité à 60 px, largeur du titre quand il est plus court.
- Citer de nouveau les sources d'anciens messages : numérotation sur toute la conversation côté backend, et `ContexteSourcesConversation` côté appli pour retrouver les sources des autres messages.

## Ajouté le 05/12 (troisième retour de Bourama, dans main)
- Puce à plusieurs sources : panneau au survol et au clic, lignes cliquables dans les deux cas ; icônes en cercles qui se chevauchent (`CerclesSources.tsx`, comme les lignes d'outils).
- Backend : consigne `<citations_sources>` réécrite plus courte (placement et traitement des sources).

- Même panneau (survol et clic, reste ouvert au clic) pour une source seule ; la bulle de survol de la puce est retirée.

- Extraits dans le panneau, source seule ou multiple (`extrait` ou `apercu`).

## Ajouté le 05/12 (quatrième retour de Bourama : un seul panneau partout)
- Les sources des lignes d'outils et celles de la ligne « Sources (N) » de fin se déplient vers le bas, sous la ligne, comme un résultat d'outil (`components/chat/BlocSources.tsx`, même cadre et même dépliage que `BlocRequeteResultat.tsx`). Première version faite en panneau flottant par-dessus, refusée par Bourama : il veut le même rendu que les résultats d'outils, pas un panneau par-dessus. `SourcesBulle.tsx` n'est plus utilisée par les lignes d'outils (`LigneOutil.tsx`, `LigneSourcesTour.tsx`).
- La liste (logo, titre, site, passage, empilés) est commune : `ListeSources` dans `PanneauSources.tsx`. La puce du texte garde son panneau flottant, posé par `FlottantAncre` (plus de position calculée à la main dans `PuceSource.tsx`), avec l'ouverture au survol et au clic, aussi pour une source seule ; les extraits (`extrait` ou `apercu`) sont affichés dans cette liste commune.
- Fusionné dans `main` le 05/12/2026 (branche `feat/panneau-sources-unique`), en gardant les décisions déjà dans `main` : panneau aussi pour une source seule, extraits dans la liste.

## Ce qui reste à faire
1. Bourama vérifie sur staging avec une vraie recherche web : puces au bon endroit, survol, clic.
1bis. Bourama regarde le bloc de sources déplié depuis une ligne d'outil et depuis la ligne « Sources (N) », sur téléphone et sur PC.
2. Si certains modèles oublient les marqueurs, renforcer la consigne ou la note.

## Pour l'IA qui reprend ce chantier
- Ne pas refaire de placement automatique. Les lignes d'outils utilisent le bloc `BlocSources.tsx` (liste commune de `PanneauSources.tsx`) depuis le 05/12 (demande de Bourama) ; `SourcesBulle.tsx` reste utilisée seulement par `RenduMarkdownAutonome.tsx`.
- Les modèles de la liste peuvent ne pas tous suivre la consigne de la même façon : regarder une vraie réponse avant de conclure.
