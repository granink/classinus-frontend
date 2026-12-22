# Sources dans les réponses du chat

[English version](SOURCES_CHAT.md) · [Français]

Demande du 4 décembre 2026. La partie serveur (la consigne et les numéros donnés à l'IA) est dans le dépôt backend.

## Ce que voit la personne

- Quand l'IA s'appuie sur une source, une petite puce apparaît juste après le passage : le logo et le titre de la page, sur un fond plein, sans bordure. Un titre long n'est pas coupé par des points de suspension : il s'estompe sur le bord. Quand l'outil ne donne pas de vrai titre, le nom du site s'affiche à la place.
- Quand plusieurs sources s'appuient sur le même passage (`[[3, 4]]`, ou `[[3]] [[4]]` côte à côte sur une ligne), il n'y a qu'une seule puce : les logos des sites en cercles qui se chevauchent (les mêmes que sur les lignes d'outils, `CerclesSources.tsx`, un cercle par site, cinq au plus), le titre de la première source, puis `+N` (le nombre des autres sources). Au survol comme au clic, le panneau de sources s'ouvre sous la puce (voir « Un seul panneau de sources » plus bas) ; un clic sur une ligne ouvre cette source. Ouvert au survol, il se ferme quand la souris quitte la puce et le panneau ; ouvert au clic, il reste jusqu'au clic ailleurs. Dans les deux cas il se ferme aussi à Échap ou au défilement. Une puce à source unique ouvre le même panneau, au survol comme au clic, avec sa seule ligne.
- La puce est courte : le titre s'estompe au bout de 60 pixels au plus (`max-w-[60px]` dans `PuceSource.tsx`) et la puce prend la largeur de son titre quand il est plus court.
- Dans le panneau, chaque source montre aussi son passage (trois lignes au plus) quand il existe : le passage utilisé (`extrait`, bibliothèque) ou le début de la page (`apercu`, recherche web).
- Un clic sur une ligne du panneau ouvre la source dans le lecteur de l'appli.
- Pour un fichier de la bibliothèque, la puce affiche le titre du fichier avec une icône de document.
- Sur une ligne d'outil, la flèche reste juste après le nom de l'outil, à la même place que sur toutes les autres lignes, et les logos des sources viennent après elle (19 décembre 2026). Les sources de cet outil s'affichent en petits logos de sites qui se chevauchent ; un clic dessus déplie les sources sous la ligne, vers le bas dans le chat comme un résultat d'outil (pas de panneau par-dessus la page). Sous la réponse, sur la rangée des boutons d'action, le bouton « N sources » (trois logos au plus) ouvre le panneau de sources, avec les sources de tous les outils du tour. La rangée commence à gauche par le logo et le nom du modèle qui a répondu (`SignatureModele.tsx`). Quand le modèle choisi est le routeur gratuit OpenRouter, la rangée montre le modèle gratuit qui a réellement répondu (son nom et le logo de son créateur, lus dans `modeleReel`, voir `lib/modeleReponse.ts`), jamais « OpenRouter » ; un créateur sans logo reçoit celui d'OpenRouter. Quand le chat est étroit (moins de 34rem de large, popup ou colonne réduite), la rangée passe sur deux lignes : les boutons d'action en haut, puis le modèle et le bouton « N sources » dessous ; le nom du modèle se coupe alors avec des points de suspension avant de repousser le bouton. Le bouton écrit « 1 source » au singulier.
- **Pendant la recherche** (12 décembre 2026), sous les outils : cinq petites icônes qui se remplacent en continu tant que Classinus cherche (16 décembre 2026 : rapide, un remplacement toutes les 300 ms avec des animations de 150 ms, la nouvelle grossit en apparaissant, les autres avancent, la plus ancienne s'estompe sur place ; plus rien ne glisse hors du cadre, donc aucun logo n'est coupé ; les sources arrivent d'un coup à la fin de chaque outil, c'est donc cette rangée qui fabrique l'effet continu et elle doit rester ; les logos des sources en attente sont chargés d'avance et le fondu d'un logo dure 150 ms), avec le compteur « N sources », sans clic (`RangeeSourcesRecherche.tsx`). La rangée disparaît quand il commence à écrire, et le bouton sous la réponse n'apparaît qu'une fois la réponse terminée.

## Une seule liste de sources

Demande du 5 décembre 2026. Partout où l'on peut ouvrir des sources, elles se présentent de la même façon : une seule liste, les sources empilées les unes sous les autres, chacune avec son logo, son titre, son site (ou son repère) et, quand il y en a un, son passage (trois lignes au plus). La liste est `ListeSources`, dans `PanneauSources.tsx`. Elle s'affiche de deux façons :

- **Dans le fil** : `BlocSources.tsx` la déplie vers le bas dans le chat, dans le même cadre et avec le même dépliage animé que le résultat d'un outil (`BlocRequeteResultat.tsx`), depuis les cercles d'une ligne d'outil (`LigneOutil.tsx`, sources de cet outil). Un clic sur une ligne ouvre cette source dans le lecteur de l'appli.
- **Dans le texte** : le bouton « N sources » sous la réponse (`BoutonSourcesTour.tsx`) et la puce d'un passage (`PuceSource.tsx`, une source ou plusieurs) ouvrent un panneau flottant (`PanneauSources`, posé par `FlottantAncre`, donc jamais hors de l'écran). Il se ferme au clic ailleurs, à Échap, ou à un second clic sur la puce, avec un court fondu. `usePanneauSources` gère son ouverture et sa fermeture animée.

`SourcesBulle.tsx` (la liste de puces qui passent à la ligne) n'est plus utilisée par les lignes d'outils ; seul le rendu de texte autonome (`RenduMarkdownAutonome.tsx`) s'en sert encore.

## Comment ça marche

1. Chaque outil qui renvoie des sources donne un numéro à chacune (`numero`, attribué par le backend).
2. Le backend donne ces numéros à l'IA avec le résultat de l'outil, et une consigne de base (`<citations_sources>`) lui demande d'écrire `[[n]]` après chaque passage qui s'appuie sur la source n.
3. `normaliserCitations` dans `BulleMessage.tsx` transforme `[[n]]` en lien `[n](citation:n)`. Plusieurs marqueurs voisins sur la même ligne (`[[3, 4]]`, `[[3]] [[4]]`) deviennent un seul lien `[3,4](citation:3,4)`, donc une seule puce.
4. Le gestionnaire de liens `a` dans `composantsMarkdownRiches.tsx` (et dans `RenduMarkdownAutonome.tsx`) retrouve les sources par leur numéro (`sourcesDuMarqueur`) et dessine une seule `PuceSource.tsx`.

C'est l'IA qui écrit les marqueurs elle-même. Un placement automatique par l'appli a été essayé le 4 décembre puis retiré le jour même, car c'est à l'IA de les écrire.

## Pourquoi ça n'a jamais marché

`react-markdown` filtre toutes les adresses de liens après notre propre filtre : un lien dont le protocole n'est pas http, https, mailto, irc ou xmpp est vidé. Le lien `citation:5` arrivait vide, donc la page affichait un simple chiffre au lieu d'une puce, quoi que l'IA écrive. `transformerAdresse` dans `BulleMessage.tsx` laisse maintenant passer le format exact `citation:<nombre>` ou `citation:<nombre>,<nombre>` et laisse toute autre adresse au filtre normal (un lien `javascript:` reste bloqué). Elle est passée en `urlTransform` à tous les `ReactMarkdown` qui affichent des réponses du chat.

## Limites connues

- Cela dépend de l'IA qui suit la consigne. Un numéro qui ne correspond à aucune source s'affiche comme un simple chiffre. Les marqueurs peuvent aussi désigner des sources d'un message précédent : voir « Sources de toute la conversation ».
- Le panneau Thonny ne reçoit pas la consigne, puisqu'il n'affiche aucun élément du site.

## Sources de toute la conversation
Le backend numérote les sources sur la conversation entière (voir `docs/chantiers/SOURCES_CONVERSATION.fr.md` du backend) : l'IA peut citer de nouveau, dans un message ultérieur, une source trouvée plus tôt. `ChatIA.tsx` fournit la liste de toutes les sources de la conversation (`ContexteSourcesConversation.tsx`, `useSourcesConversation`) ; chaque message cherche d'abord les sources de son propre message, puis celles du reste de la conversation (`sourcesPourMarqueurs`). Dans une ancienne conversation où un même numéro revient dans plusieurs messages, la source du message le plus récent l'emporte, mais le message qui a lancé la recherche retrouve toujours la sienne.

## Sur téléphone

Depuis le 8 décembre 2026, sur téléphone les sources ne se déplient plus dans le fil et ne s'ouvrent plus dans un panneau flottant : les cercles d'une ligne d'outil, le bouton « N sources » sous la réponse et la puce de source dans le texte ouvrent tous un panneau du bas « Sources » avec la même liste. Voir [Panneaux et taille du texte sur téléphone](./PANNEAUX_TELEPHONE.fr.md).

## Quand la rangée de recherche tourne (16 décembre 2026)

La rangée d'icônes qui tournent ne s'affiche que pendant qu'un outil de recherche (catégorie « rechercher » : recherche web, extraction, exploration) tourne vraiment. Elle s'arrête au même moment que la ligne de recherche, et ne continue plus de tourner pendant que Classinus réfléchit ou lance un autre outil. Les sources d'une recherche n'arrivent qu'à sa fin : la rangée montre donc les sources des recherches précédentes pendant qu'une suivante tourne. Le bouton « N sources » sous la réponse terminée ne change pas.

## Image des sources et pages de Documentation

Chaque source affiche une image (`components/chat/VignetteSource.tsx`) : une page de Documentation son image claire ou sombre selon le thème, une page web son image d'aperçu, demandée seulement quand la source est visible, une vidéo sa vignette. L'outil de la base de connaissance renvoie le lien de Documentation de chaque fiche trouvée (`core/pages_documentation.py` dans le backend), affiché comme source.
