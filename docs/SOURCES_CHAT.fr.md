# Sources dans les réponses du chat

[English version](SOURCES_CHAT.md) · [Français]

Demande du 4 décembre 2026. La partie serveur (la consigne et les numéros donnés à l'IA) est dans le dépôt backend.

## Ce que voit la personne

- Quand l'IA s'appuie sur une source, une petite puce apparaît juste après le passage : le logo et le titre de la page, sur un fond plein, sans bordure. Un titre long n'est pas coupé par des points de suspension : il s'estompe sur le bord. Quand l'outil ne donne pas de vrai titre, le nom du site s'affiche à la place.
- Au survol de la puce : le titre de la page, le site, la page ou la minute quand il y en a une, et le début du passage quand la source en a un.
- Un clic sur la puce ouvre la source dans le lecteur de l'appli.
- Pour un fichier de la bibliothèque, la puce affiche le titre du fichier avec une icône de document.
- La liste des sources dans chaque bulle d'outil (`SourcesBulle.tsx`) n'est pas concernée et garde son propre style.

## Comment ça marche

1. Chaque outil qui renvoie des sources donne un numéro à chacune (`numero`, attribué par le backend).
2. Le backend donne ces numéros à l'IA avec le résultat de l'outil, et une consigne de base (`<citations_sources>`) lui demande d'écrire `[[n]]` après chaque passage qui s'appuie sur la source n.
3. `normaliserCitations` dans `BulleMessage.tsx` transforme `[[n]]` en lien `[n](citation:n)`. Plusieurs sources dans un même marqueur (`[[3, 4]]`) deviennent un lien chacune, côte à côte ; la consigne demande de toute façon à l'IA d'écrire `[[3]] [[4]]`.
4. Le gestionnaire de liens `a` dans `composantsMarkdownRiches.tsx` (et dans `RenduMarkdownAutonome.tsx`) retrouve la source par son numéro et dessine `PuceSource.tsx`.

C'est l'IA qui écrit les marqueurs elle-même. Un placement automatique par l'appli a été essayé le 4 décembre puis retiré le jour même, car c'est à l'IA de les écrire.

## Pourquoi ça n'a jamais marché

`react-markdown` filtre toutes les adresses de liens après notre propre filtre : un lien dont le protocole n'est pas http, https, mailto, irc ou xmpp est vidé. Le lien `citation:5` arrivait vide, donc la page affichait un simple chiffre au lieu d'une puce, quoi que l'IA écrive. `transformerAdresse` dans `BulleMessage.tsx` laisse maintenant passer le format exact `citation:<nombre>` et laisse toute autre adresse au filtre normal (un lien `javascript:` reste bloqué). Elle est passée en `urlTransform` à tous les `ReactMarkdown` qui affichent des réponses du chat.

## Limites connues

- Cela dépend de l'IA qui suit la consigne. Un numéro qui ne correspond à aucune source s'affiche comme un simple chiffre.
- Le panneau Thonny ne reçoit pas la consigne, puisqu'il n'affiche aucun élément du site.
