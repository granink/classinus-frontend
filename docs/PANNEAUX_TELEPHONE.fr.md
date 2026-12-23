# Panneaux et taille du texte sur téléphone

[English version](PANNEAUX_TELEPHONE.md) · [Français]

Demande du 8 décembre 2026. Sur téléphone (largeur sous 768 px, le même seuil que la classe `md:` de Tailwind et que `useEstDesktop`), le chat ne déplie plus de listes dans le fil et ne fait plus flotter de menus à côté de leur bouton. Trois affichages sont mélangés, chacun pour ce qui lui convient.

## Les trois affichages

- **Petit menu flottant**, posé par `FlottantAncre` : les petits menus liés à un seul bouton (actions d'une carte, menu du profil, bulles du fil). Inchangé.
- **Panneau du bas**, `components/FeuilleBas.tsx` : une sélection ou une liste. Il monte du bord bas, prend la hauteur de son contenu (85 % de l'écran au plus, puis il défile à l'intérieur), assombrit le fond, et se ferme avec son bouton Fermer, un appui sur le fond, un glissement vers le bas sur sa barre du haut, la touche Echap ou le bouton retour du téléphone.
- **Plein écran** : le contenu qu'on lit ou sur lequel on travaille, par `PanneauFlottant` avec l'option `pleineMobile`, ou par `PleinEcranApercu`.

## Qui va où

| Élément | Sur téléphone |
| --- | --- |
| Liste des outils d'un tour | Panneau du bas « Outils utilisés » (`OutilResultatBulle.tsx`) |
| Sources d'un outil, bouton « N sources » sous la réponse, puce de source dans le texte | Panneau du bas « Sources » (`BlocSources.tsx`, `BoutonSourcesTour.tsx`, `PuceSource.tsx`) |
| Dépôts GitHub, pages Notion | Panneau du bas (`BarreDeSaisie.tsx`) |
| Menu Plus, Mode de réponse, Réglages (barre de saisie) | Panneau du bas (`barre/MenuPlus.tsx`, `BoutonModeReponse.tsx`, `BoutonReglages.tsx`). Le menu Plus est au style C : quatre raccourcis ronds, puis des lignes simples |
| « Ajouter du contexte » du menu Plus ou du bouton des calques de la barre (toucher) | Panneau du bas à quatre onglets (`PanneauContexteToucher` dans `contexte/EntreeContexteMenuPlus.tsx`) |
| Choix de la vidéo jointe | Panneau du bas (`MenuChoixVideoJointe.tsx`) |
| Menu Plus du chat flottant | Panneau du bas (`mobile/MenuPlusChatFlottant.tsx`) |
| Menu hamburger hors du chat | Menu latéral qui glisse depuis la gauche, sur environ trois quarts de la largeur, le reste de l'écran assombri (`mobile/TiroirMenuLateral.tsx`, ouvert par `MenuHamburgerWeb.tsx` et `MenuHamburgerNatif.tsx`). Même contenu Plus que le panneau du bas, au style C : quatre raccourcis ronds puis une courte liste (`EspacePlus.tsx`). Se ferme en touchant la zone sombre, en glissant vers la gauche, avec Echap ou le bouton retour du téléphone |
| Fichiers de code, PDF, Office, texte et notes (la puce repliée) | Plein écran, ouvert directement depuis la puce (`BlocExpansible.tsx`) |
| Texte collé, fenêtre média, canvas de dessin, éditeur de maths | Plein écran (`pleineMobile`) |

Règles tirées des guides de référence (NN/g, Material 3, Apple HIG) :

- Un panneau du bas a toujours un bouton Fermer visible, jamais seulement un glissement.
- Un seul panneau du bas à la fois. Les sources ouvertes depuis le panneau « Outils utilisés » se déplient sur place (`ContexteDansFeuille` dans `BlocSources.tsx`).
- Un contenu long ou complexe va en plein écran, pas dans un panneau du bas.

Sur ordinateur, rien ne change.

## Taille du texte sur téléphone

`app/globals.css` définit un seul coefficient, `--dj-echelle-texte` (1,12), actif sous 768 px. Il multiplie les tailles Tailwind `text-xs` à `text-xl` et les tailles en pixels écrites dans les composants (`text-[8px]` à `text-[16px]`) : le texte des réponses passe de 16 px à environ 18 px, et les plus petits libellés de 11 px à environ 12 px. Références : corps de texte d'au moins 17 pt sur iOS, 16 sp sur Android, 16 px sur le web mobile. Les champs de saisie restent à 16 px au minimum, car en dessous Safari sur iPhone zoome la page à chaque focus. Pour changer la taille de tout le téléphone, il suffit de changer cette valeur. Une nouvelle taille de texte écrite en pixels demande sa propre ligne dans ce bloc, sinon elle n'est pas agrandie.

## Limites connues

- Les widgets et les animations affichés directement dans le fil (mode `direct` de `BlocExpansible.tsx`) restent dans le fil : ils doivent démarrer dans la page et y être filmés.
- Les blocs de code écrits dans le texte de la réponse (`BlocCode.tsx`) restent dans le fil avec leur bouton Agrandir.
- Une ligne d'outil seule (non groupée) se déplie dans le fil.
- Choisir un élément dans un panneau du bas le ferme sans l'animation de descente. Le fermer par son bouton, le fond, un glissement ou Echap joue l'animation.

## Fond sombre derrière les panneaux (12 décembre 2026)

Le flou ajouté le 9 décembre a été retiré le 12 décembre à la demande de Bourama : la page est seulement assombrie (noir à 50 %), comme derrière les panneaux du bas. Le composant partagé est `components/FondSombre.tsx`, posé dans le corps de la page, juste sous les panneaux ancrés (`COUCHE_MAX_APPLICATION - 3`), donc toujours sous la couche de l'agent. Il ne gère aucun clic.

- **Ordinateur** : seul le panneau du bouton « N sources » sous une réponse l'utilise (`PanneauSources.tsx`, `avecFond`). La puce de source dans le texte n'en a pas, car le fond gênerait la souris.
- **Téléphone** : la liste des modèles en haut (`SelecteurModeleHaut.tsx`) et les panneaux « / » et « @ » (`contexte/PanneauSaisie.tsx`). Pour « / » et « @ », l'assombrissement s'arrête au bord haut de la barre de saisie.
