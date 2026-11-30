# Ligne réservée du haut du chat plein écran

[English version](LIGNE_CHAT_PLEIN_ECRAN.md) · **Version française**

Demande du 28 novembre 2026. Sur ordinateur, la page du chat plein écran a sa propre ligne pleine largeur en haut, comme toutes les autres pages, au lieu d'un bouton du modèle qui flotte par-dessus les messages.

## Comportement

- Même hauteur et même trait du bas que l'en-tête des pages (`components/EnTeteApp.tsx`), pour que la page du chat ressemble aux autres. Les messages commencent juste sous la ligne : plus rien ne passe derrière, et le fondu doux du haut des messages a disparu sur ordinateur.
- À gauche : le titre de la conversation ouverte, sur une seule ligne (coupé par des points de suspension s'il est long), avec ses trois points. Le menu est le même que dans l'historique (Épingler, Renommer, Supprimer). Le renommage se fait dans la ligne elle-même ; la suppression demande confirmation dans une petite carte sous les trois points. Supprimer la conversation ouverte en démarre une nouvelle. Une nouvelle conversation n'a pas encore de titre : seul le bouton du modèle s'affiche.
- Au centre : le bouton du modèle, dont la liste s'ouvre sous la ligne (même composant que dans le chat collé, `SelecteurModeleHaut.tsx` avec `dansEntete`). Il montre le nom du modèle puis, en gris et après un point au milieu, le niveau d'effort appliqué (par exemple « Claude Sonnet 5.5 · Moyen »), sans chevron (demande du 30 novembre 2026). Un modèle sans réglage d'effort n'affiche que son nom.
- À droite : la place est gardée pour la cloche des notifications et les minuteurs, qui restent les boutons globaux posés par `AppShell.tsx`, exactement comme sur les autres pages. La ligne couvre le chat et le lecteur à côté, et le lecteur s'ouvre en dessous : la cloche et les minuteurs restent donc toujours visibles, jamais masqués tant que le lecteur est ouvert.
- Téléphone et fenêtre étroite (moins de 768 px) : rien ne change. Le bouton du modèle flotte toujours en haut avec le hamburger, la cloche et les minuteurs, et le fondu doux reste.

## Où vit le code

- `components/chat/EnTeteChatPleinEcran.tsx` : la ligne (titre, trois points, renommage, confirmation de suppression, emplacement du modèle). Montée seulement sur ordinateur.
- `components/chat/ChatSection.tsx` : monte la ligne au-dessus du chat et du lecteur et passe `enteteReservee` et l'emplacement du modèle à `ChatIA`.
- `components/chat/ChatIA.tsx` : avec `enteteReservee`, plus de rangée flottante du modèle, plus de fondu du haut, plus de marge en plus en haut.
- `components/MasquerSiLecteurOuvert.tsx` : masque la cloche et les minuteurs tant que le lecteur est ouvert, sauf sur la page du chat.
- `components/chat/ListeHistorique.tsx` : exporte `MenuFil` (le menu des trois points) et ses constantes, réutilisés par la ligne. Ses libellés existent maintenant en anglais.
