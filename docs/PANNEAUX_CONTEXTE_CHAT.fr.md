# Panneaux de la barre de saisie : « / » pour ajouter du contexte, « @ » pour choisir le modèle

[English version](PANNEAUX_CONTEXTE_CHAT.md) · [Français]

Demande du 5 décembre 2026. La partie serveur (le champ `contexte_ajoute` et la route des ressources) est dans le dépôt backend, voir son `docs/API.fr.md`.

## Ce que voit la personne

- Taper `/` au début d'un mot ouvre un panneau filtrable juste au-dessus de la barre de saisie : les skills, les applications connectées, les fichiers de la bibliothèque et, en ouvrant une application avec sa flèche, les ressources de cette application. Il se filtre à chaque lettre (sans tenir compte des accents ni des majuscules). La souris, le toucher et le clavier (flèches, Entrée ou Tab pour choisir, flèche droite pour ouvrir une application, Échap pour fermer) fonctionnent.
- Taper `@` au début d'un mot ouvre un panneau filtrable pour changer de modèle. Il se comporte comme le sélecteur du haut du chat : le modèle choisi reste pour les messages suivants, et un modèle verrouillé mène à la page des abonnements.
- Un `/` ou un `@` au milieu d'un mot (adresse e-mail, lien, chemin) n'ouvre rien.
- Ce qui a été ajouté s'affiche au-dessus de la barre de saisie, rangé par type, avec un bouton pour retirer chaque élément et un pour replier la liste. Rien ne s'affiche tant que rien n'est ajouté.
- Les éléments valent pour le message en cours d'écriture : ils partent avec lui, puis la liste se vide. Une question renvoyée, régénérée ou modifiée reprend ses éléments (gardés en mémoire sur le message, donc pas après un rechargement de la page).
- Les deux panneaux fonctionnent aussi dans la saisie en plein écran. Un seul panneau est ouvert à la fois (celui de la barre est masqué pendant le plein écran).

## Où vivent les choses

- `lib/contexteAjoute.ts` : la liste du brouillon, la détection du déclencheur, le filtre sans accents et la forme envoyée au serveur. Contrôlé par `tests/verifier-contexte-ajoute.mjs`.
- `components/chat/contexte/` : `useDonneesContexte.ts` (chargement et cache des listes), `useSaisieContexte.ts` (clavier et choix), `PanneauSaisie.tsx` (le panneau), `BandeauContexteAjoute.tsx` (la liste des éléments ajoutés).
- `components/chat/BarreDeSaisie.tsx` et `components/chat/ChatIA.tsx` y sont branchés. `contexte_ajoute` part avec l'envoi normal, un renvoi, une régénération et une modification.
- `lib/textesPanneauxContexte.ts` : les textes en français et en anglais.

## Vitesse

Les listes (skills, connecteurs, bibliothèque) se chargent dès l'apparition de la barre, sont gardées en cache et se rafraîchissent quand un skill ou un connecteur change (`lib/invalidationContexteChat.ts`). Les ressources d'un connecteur ne sont lues que quand on ouvre ce connecteur dans le panneau. Rien ici ne fait attendre le modèle.

## Choix par défaut en attente de confirmation

- Le `@` change le modèle pour tous les messages suivants, comme le sélecteur du haut.
- Les éléments ajoutés valent pour le message en cours seulement.
