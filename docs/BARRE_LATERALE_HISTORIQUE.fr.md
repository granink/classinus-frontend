# Barre latérale : historique dans la barre, chat poussé vers la droite

[English version](BARRE_LATERALE_HISTORIQUE.md) · **Version française**

Demande du 27 novembre 2026.

## Ce que voit l'utilisateur (ordinateur, page du chat)

- **L'historique des conversations s'affiche directement dans la barre latérale**, sous les icônes de navigation (Tableau de bord, Bureau, Bibliothèque...), au lieu d'une fenêtre flottante ouverte depuis un bouton « Historique ». La liste garde les conversations épinglées, le renommage, la suppression et le chargement de la suite au défilement. Un petit bouton à côté du titre « Historique » ouvre l'historique en plein écran.
- **La barre ouverte pousse tout vers la droite**, que ce soit une page, le lecteur ou le chat. La barre s'ouvre au survol et ne recouvre rien : le contenu se rétrécit de la même largeur, avec une transition fluide. (Le chat le 27 novembre 2026, partout depuis le 5 décembre 2026.)
- **Un rail étroit d'icônes reste visible quand la barre est fermée.** Il n'y a pas de bouton « Historique » : le survol ouvre la barre et la liste apparaît.
- **Seuls le haut et le bas de la barre restent fixes.** En haut, le nom Classinus et son trait. En bas, un trait puis Installer, Plus et le profil, avec la pastille « S'abonner » à sa droite quand la barre est ouverte. « Télécharger pour PC » est dans « Plus ». Tout ce qui est entre les deux traits (sections, historique) défile ensemble et disparaît net au trait, sans fondu. (Demande du 28 novembre 2026.)
- **« Créer »** (icône crayon) ouvre une nouvelle conversation depuis n'importe quelle page : à droite du nom Classinus, visible sur toutes les pages quand la barre est dépliée ; barre fermée, il reste sous le logo sur la page du chat seulement. Sur grand écran le chat neuf s'ouvre à droite ; sur téléphone, en grand (bouton aussi en tête du menu Plus). Barre fermée, les boutons sans sous-section (Tableau de bord, Éditeur, et Créer sur la page du chat) montrent leur nom au survol. Seules les conversations épinglées gardent la petite bulle devant leur titre. (Demande du 6 décembre 2026.)
- **Chat fermé**, une petite tête d'oiseau collée au milieu du bord droit l'ouvre ; le chat glisse depuis la droite et y retourne à la fermeture.
- **Au survol d'une conversation** (souris), une bulle montre son nom complet et, en dessous, la date complète avec le jour et l'heure.
- **Une conversation du jour** affiche le temps écoulé (« à l'instant », « il y a 12 min », « il y a 3 h ») au lieu d'une date, sur la ligne et dans la bulle ; il se met à jour chaque minute.
- **La barre reste ouverte pendant la modification d'une conversation** (menu des trois points ouvert, champ de renommage, confirmation de suppression), même si la souris la quitte. Elle se replie quand la modification est finie et que la souris est partie.

Sur un écran très peu haut, la partie qui défile garde une hauteur minimale et c'est toute la barre qui défile : rien ne se superpose.

## Sur téléphone

- **La liste des conversations est affichée directement dans le menu**, sous les sections, sans bouton « Historique ». Comme sur ordinateur, le nom Classinus et son trait restent en haut, un trait puis Télécharger, Plus et le profil restent en bas, et tout le reste défile ensemble.
- **Toucher « Créer » referme le menu** et affiche le chat vide. (Demande du 28 novembre 2026.)
- **Un appui long sur une conversation** montre la bulle (nom complet et date) au dessus de la ligne ; elle se ferme quand on touche ailleurs ou qu'on fait défiler. Un appui court ouvre la conversation.
- **Le menu se referme dès qu'on choisit une conversation**, dans sa liste comme dans l'historique en plein écran. Toucher la conversation déjà ouverte le referme aussi. (Demande du 28 novembre 2026.)
- **Un glissement du doigt vers la droite ouvre le menu**, depuis n'importe où sur l'écran du chat, en plus du bouton. (Demande du 28 novembre 2026.)

Le glissement ne fait rien quand un autre geste est prioritaire : un bloc de code, un tableau ou une rangée d'images déjà avancés vers la droite (revenus au début, le glissement suivant ouvre le menu), un curseur de réglage, un champ en cours de saisie, du texte sélectionné, un petit menu de la barre de saisie ou une fenêtre ouverte par dessus le chat, une page agrandie avec deux doigts. Les widgets interactifs gardent leurs propres gestes.

## Ce qui ne change pas

- Sur téléphone, le menu reste un tiroir dessiné par dessus le chat.

## Comportement de la liste d'historique (18 décembre 2026)

- **Pas de points de suspension, pas de date sur la ligne.** Dans les barres latérales, une conversation n'affiche que les trois premiers mots de son titre. Le « … » que le serveur ajoute aux titres de plus de 80 caractères n'est jamais montré, ni dans la liste ni dans la bulle de survol, qui montre le titre en entier. L'historique plein écran garde le titre entier. La date et l'heure ne sont que dans la bulle de survol.
- **Les titres prennent toute la ligne.** Le bouton d'options n'apparaît qu'au survol, posé sur la fin de la ligne (il ne garde plus une colonne vide), et le fondu en fin de titre est court, donc les premiers mots restent lisibles. Le bas de la liste garde une hauteur fixe pendant le chargement de la suite, donc le panneau ne tremble pas.
- **Replier n'arrête jamais le chargement.** Replier un groupe ou une ligne alors qu'il reste des conversations continue de charger la suite, pour voir le titre des groupes suivants comme si tout était chargé.
- **La conversation ouverte est retrouvée.** À l'ouverture du panneau, la liste charge les pages nécessaires (15 au plus) et centre la ligne de la conversation ouverte.
- **Conversations épinglées.** La section Épinglés reste ouverte ou fermée comme on l'a laissée (retenu dans le navigateur). Une conversation épinglée monte ou descend en faisant glisser sa poignée (souris ou doigt) ou avec Monter et Descendre dans son menu. L'ordre est enregistré par le serveur (`PUT /api/historique/{agent_id}/epingles/ordre`).

## Où ça se passe

- `components/AppSidebar.tsx` : la boîte `data-rail-lateral` réserve la largeur de la barre. Elle suit l'état ouvert ou fermé de la barre, ce qui pousse le contenu.
- `components/chat/ListeHistorique.tsx` : la propriété `onOccupe` prévient la barre quand une ligne est en cours de modification ; la propriété `defilementParent` indique que c'est la zone de la barre qui défile, et sert à charger la suite.
- `components/chat/BulleFil.tsx` : la bulle de survol d'une conversation.
- `lib/datesHistorique.ts` : les dates des lignes et de la bulle, en français et en anglais.
- `lib/useGlissementOuvreMenu.ts` : le glissement qui ouvre le menu. Il écoute la zone marquée `data-zone-glissement-menu` (`components/chat/ChatSection.tsx`). Un petit menu posé sur le chat porte `data-sans-glissement` pour suspendre le geste.
- La propriété `onChoisirActive` de `ListeHistorique` et de `HistoriquePleinEcran` referme le menu quand on touche la conversation déjà ouverte.

## Compromis connu

Comme la barre s'ouvre au survol et pousse le contenu, sa largeur change à chaque entrée ou sortie de la souris dans la barre. C'est le choix explicite de Bourama (27 novembre 2026, étendu à tous les écrans le 5 décembre 2026).
