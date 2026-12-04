# Sources dans les réponses du chat

[English version](SOURCES_CHAT.md) · [Français]

Demande du 4 décembre 2026. La partie serveur (le texte de la page envoyé avec chaque source web) est dans le dépôt backend.

## Ce que voit la personne

- Quand l'IA s'appuie sur une source, une petite puce apparaît à la fin de la phrase : le logo et le nom du site, sur un fond plein, sans bordure.
- Au survol de la puce : le titre de la page, le site, la page ou la minute quand il y en a une, et le début du passage utilisé.
- Un clic sur la puce ouvre la source dans le lecteur de l'appli.
- Pour un fichier de la bibliothèque, la puce affiche le titre du fichier avec une icône de document.
- La liste des sources dans chaque bulle d'outil utilise la même puce : le style est identique partout.
- Les puces apparaissent quand la réponse a fini d'arriver, avec un court fondu, jamais mot par mot.

## Comment les puces sont placées

L'IA n'écrit plus elle-même les numéros de sources : elle les oubliait ou se trompait, et les essais précédents ont été désactivés le 2 septembre 2026. Désormais `lib/citationsAuto.ts` compare chaque phrase de la réponse au titre et au texte de la page de chaque source, et ajoute un marqueur à la fin de la phrase quand le rapprochement est net :

- au moins 3 mots utiles en commun, et au moins 35 % des mots utiles de la phrase ;
- un mot présent chez toutes les sources compte moins ;
- au plus 2 sources par phrase, une seule puce par source dans une ligne, 12 puces au maximum par réponse ;
- les blocs de code, tableaux, titres, citations, liens et formules ne sont jamais touchés ;
- au moindre doute, rien n'est placé.

Le texte enregistré dans la conversation n'est jamais modifié : les marqueurs n'existent que le temps de l'affichage. Si un texte contient déjà des marqueurs, rien n'est ajouté.

## Où est le code

- `lib/citationsAuto.ts` : la logique de placement.
- `components/chat/PuceSource.tsx` : la puce, partagée par le texte et la liste.
- `components/chat/composantsMarkdownRiches.tsx` et `components/chat/RenduMarkdownAutonome.tsx` : transforment un marqueur en puce.
- `components/chat/SourcesBulle.tsx` : la liste sous le résultat d'un outil.
- `components/chat/BulleMessage.tsx` : appelle le placement avec les sources du message.

## Limite connue

Une source écrite dans une autre langue que la réponse partage peu de mots avec elle : sa puce peut ne pas apparaître dans le texte. Elle reste visible dans la liste de la bulle d'outil.
