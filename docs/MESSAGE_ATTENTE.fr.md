# Message d'attente du chat

[English version](MESSAGE_ATTENTE.md) · **Version française**

Demande du 27 novembre 2026.

## Ce que voit l'utilisateur

- Entre l'envoi d'une question et le premier signe de réponse (outil, réflexion ou texte), un court message s'affiche. Aucun nom d'agent n'y figure.
- Le texte change parmi douze : tous passent, dans un ordre mélangé, avant qu'un seul revienne (même d'un message à l'autre). Chacun reste entre 2 et 5 secondes, tirées au hasard (réglages `DUREE_ATTENTE_MIN_MS` et `DUREE_ATTENTE_MAX_MS`).
- Une seule animation, la même que la roue des outils : la nouvelle ligne monte de 5 px en apparaissant, l'ancienne monte de 5 px en s'estompant.
- Trois points sautillent toujours à la suite du texte.
- Si la personne a demandé à son appareil de réduire les animations, les mouvements sont remplacés par un simple fondu.
- Un lecteur d'écran n'entend qu'une seule annonce.

## Code

- `lib/messageAttente.ts` : les textes, la durée et le mélange.
- `components/IndicateurReflexion.tsx` : l'affichage.
- `tailwind.config.ts` : les animations (`dj-roue-fondu-entree` et `dj-roue-fondu-sortie`, partagées avec la roue des outils).
- `lib/i18n/interface.ts` : l'anglais des textes. Tout nouveau texte doit y avoir sa version anglaise.

## Bouton « aller en bas »

Demande du 16 décembre 2026. Quand il reste du contenu à lire sous la zone visible, un bouton rond avec une flèche vers le bas apparaît juste au dessus de la barre de saisie (`components/chat/BoutonAllerEnBas.tsx`, posé dans l'enveloppe de la barre dans `components/chat/ChatIA.tsx`, sa place ne change jamais par rapport à elle). La visibilité suit le contenu réellement affiché (`components/chat/useContenuSousLEcran.ts`), pas le geste : il disparaît dès que la fin est visible. Pendant que Classinus travaille ou affiche encore sa réponse, la flèche est remplacée par l'animation de réflexion (`IconeReflexion.tsx`, les mêmes sept animations, trois points qui sautillent compris) : on voit que la réponse n'est pas finie. Une fois terminée, la flèche revient. Un clic fait descendre en douceur ; tant que le texte se découvre encore, il rend seulement à la liste le suivi de la réponse (`EVENEMENT_REPRISE_SUIVI` dans `lib/revelationContinue.ts`). Au survol (ou au focus clavier), la flèche remplace l'animation : on voit ce que fait un clic. Le bouton apparaît et disparaît en fondu, et ses textes existent en français et en anglais.

## Cube d'attente

Un petit cube 2 × 2 d'une seule couleur dorée (`components/chat/CubeAttente.tsx`) se place devant les textes d'attente, puis devant la ligne visible des outils ou de la réflexion tant qu'elle travaille. Il ne s'affiche pas sous le texte de la réponse. Il remplace aussi la flèche du bouton « aller en bas » pendant que Classinus travaille. Son rythme change sans cesse (très vite, très lentement, dans les deux sens, avec des arrêts). Avec la réduction des animations, il reste immobile. Les lecteurs d'écran l'ignorent.
