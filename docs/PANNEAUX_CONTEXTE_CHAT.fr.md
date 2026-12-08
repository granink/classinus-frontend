# Panneaux de la barre de saisie : « / » pour ajouter du contexte, « @ » pour choisir le modèle

[English version](PANNEAUX_CONTEXTE_CHAT.md) · [Français]

Demande du 5 décembre 2026, refonte du 7 décembre 2026 (panneau étroit à onglets, noms dans la barre, éléments gardés pour toute la conversation). La partie serveur (le champ `contexte_ajoute` et la route des ressources) est dans le dépôt backend, voir son `docs/API.fr.md`.

## Ce que voit la personne

- Taper `/` au début d'un mot ouvre un petit panneau étroit juste au-dessus de la barre de saisie, de la taille d'un menu, jamais de la largeur de la barre. Il a quatre onglets, dans cet ordre : Skills, Connecteurs, Ressources, Bibliothèque. Seul l'onglet actif montre son nom, les autres montrent leur icône. Le panneau se filtre à chaque lettre (sans tenir compte des accents ni des majuscules). La souris, le toucher et le clavier (flèches, Entrée pour choisir, Tab et Maj+Tab pour changer d'onglet, Échap pour fermer) fonctionnent. Aucun rappel de touches n'est affiché.
- Dans l'onglet Ressources, la liste est celle des applications connectées : un clic ouvre les ressources de l'application choisie (flèche de retour en haut), puis un clic ajoute la ressource. Dans l'onglet Connecteurs, un clic ajoute le connecteur lui-même.
- Taper `@` au début d'un mot ouvre un panneau, étroit lui aussi, pour changer de modèle. Il se comporte comme le sélecteur du haut du chat : le modèle choisi reste pour les messages suivants, et un modèle verrouillé mène à la page des abonnements.
- Un `/` ou un `@` au milieu d'un mot (adresse e-mail, lien, chemin) n'ouvre rien.
- Ce qui est joint s'affiche dans la barre de saisie elle-même : icône (logo du connecteur, icône des Skills ou du format du fichier) et nom sur un fond neutre, sans couleur par type, avec une petite croix pour retirer. La recherche web forcée et la position jointe s'y affichent de la même façon (prochain message seulement). Rien ne s'affiche tant que rien n'est joint.
- Les éléments valent pour le message ET pour toute la suite de la conversation : c'est une mention constante posée par la personne. Ils repartent avec chaque message tant qu'ils ne sont pas retirés, et le modèle doit toujours en tenir compte (un skill, un fichier ou une ressource sont lus avant de répondre, une seule fois par conversation).
- Chaque conversation a sa propre liste. Elle est gardée dans la session du navigateur (`sessionStorage`), donc elle survit à un rechargement de la page, mais pas à la fermeture de l'onglet. Une question renvoyée, régénérée ou modifiée reprend ses éléments, sinon ceux de la conversation.
- Les deux panneaux fonctionnent aussi dans la saisie en plein écran. Un seul panneau est ouvert à la fois (celui de la barre est masqué pendant le plein écran).

## Où vivent les choses

- `lib/contexteAjoute.ts` : la liste des éléments de la conversation affichée (une liste par conversation, gardée dans `sessionStorage`), la détection du déclencheur, le filtre sans accents et la forme envoyée au serveur. Contrôlé par `tests/verifier-contexte-ajoute.mjs`.
- `components/chat/contexte/` : `useDonneesContexte.ts` (chargement et cache des listes), `useSaisieContexte.ts` (clavier et choix), `PanneauSaisie.tsx` (le panneau étroit à onglets, ancré avec `FlottantAncre`), `ContexteDansBarre.tsx` (ce qui est joint, dans la barre).
- `components/chat/BarreDeSaisie.tsx` et `components/chat/ChatIA.tsx` y sont branchés. `ChatIA` annonce la conversation affichée (`activerConversationContexte`) et `contexte_ajoute` part avec chaque envoi, un renvoi, une régénération et une modification.
- `lib/textesPanneauxContexte.ts` : les textes en français et en anglais.

## Vitesse

Les listes (skills, connecteurs, bibliothèque) se chargent dès l'apparition de la barre, sont gardées en cache et se rafraîchissent quand un skill ou un connecteur change (`lib/invalidationContexteChat.ts`). Les ressources d'un connecteur ne sont lues que quand on ouvre ce connecteur dans le panneau. Rien ici ne fait attendre le modèle.

## Décisions de Bourama (7 décembre 2026)

- Les éléments joints s'affichent dans la barre de saisie, pas au-dessus.
- Le panneau du `@` est lui aussi étroit.
- Les éléments ajoutés valent pour le message et pour toute la conversation (mention constante posée par la personne, que le modèle doit toujours prendre en compte).
- Le `@` change le modèle pour tous les messages suivants, comme le sélecteur du haut.

- Un clic sur un élément joint l'ouvre : panneau du connecteur, fichier ou ressource dans le lecteur à droite. Le panneau "/" reste ouvert après un ajout et se ferme en cliquant ailleurs. Un connecteur sans ressources n'apparaît pas dans l'onglet Ressources.

## Le bouton « Ajouter du contexte » du menu « + » (8 décembre 2026)

- Le menu « + » de la barre de saisie se termine par un bouton **Ajouter du contexte**. Il ajoute les mêmes éléments que le panneau « / » (Skills, Connecteurs, Ressources, Bibliothèque) sans rien taper.
- À la souris : survoler le bouton ouvre la liste des quatre types, survoler un type ouvre son contenu à côté. Rien ne se ferme tant que le pointeur reste sur le bouton, sur l'un des panneaux ou en route de l'un à l'autre (court délai de grâce). Un clic ajoute un élément, ou épingle le panneau : il ne se ferme alors plus qu'en cliquant ailleurs, avec Échap, ou en refermant le menu « + », pour ajouter plusieurs éléments à la suite. Un élément ajouté affiche une coche.
- Au toucher (pas de survol) : un tap ouvre un seul panneau avec les quatre onglets, mêmes listes.
- Mêmes données et même cache que le panneau « / » (`useContexteMenu.ts` réutilise `useDonneesContexte.ts`), mêmes éléments envoyés avec le message. Absent du menu « + » du canal en direct.
- Fichiers : `components/chat/contexte/EntreeContexteMenuPlus.tsx` (bouton et panneaux, ancrés avec `FlottantAncre`, marqués `data-menu-plus-flottant` pour que le clic extérieur de `components/chat/barre/MenuPlus.tsx` les ignore), `components/chat/contexte/useContexteMenu.ts` (listes), textes dans `lib/textesPanneauxContexte.ts`.
- Le bouton **Applications** de la barre de saisie (icône en grille) n'ouvre plus une liste d'applications : un clic ouvre le même panneau que taper « / » (il écrit un « / » au curseur), un second clic le ferme. Les applications se choisissent désormais dans l'onglet Connecteurs de ce panneau.
