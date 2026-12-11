# Panneaux de la barre de saisie : « / » pour ajouter du contexte, « @ » pour choisir le modèle

[English version](PANNEAUX_CONTEXTE_CHAT.md) · [Français]

Demande du 5 décembre 2026, refonte du 7 décembre 2026 (panneau étroit à onglets, noms dans la barre, éléments gardés pour toute la conversation). La partie serveur (le champ `contexte_ajoute` et la route des ressources) est dans le dépôt backend, voir son `docs/API.fr.md`.

## Ce que voit la personne

- Taper `/` au début d'un mot ouvre un petit panneau étroit juste au-dessus de la barre de saisie, de la taille d'un menu, jamais de la largeur de la barre. Il a quatre onglets, dans cet ordre : Skills, Connecteurs, Ressources, Bibliothèque. Seul l'onglet actif montre son nom, les autres montrent leur icône. Le panneau a une barre de recherche sous les onglets et se filtre à chaque lettre (sans tenir compte des accents ni des majuscules). La barre et le texte tapé après le « / » sont la même chose : écrire dans l'une ou dans l'autre filtre, et l'autre suit. La souris, le toucher et le clavier (flèches, Entrée pour choisir, Tab et Maj+Tab pour changer d'onglet, Échap pour fermer) fonctionnent. Aucun rappel de touches n'est affiché.
- L'onglet Ressources liste, d'un coup, les ressources de toutes nos applications connectées (GitHub, Notion, Vercel, Railway, Supabase et les autres) et de tous les connecteurs personnalisés connectés : un clic ajoute une ressource. Une application dont le serveur n'offre aucune ressource n'ajoute simplement rien à la liste. Les routes du serveur sont `/api/applications/{nom}/ressources` et `/api/applications/{nom}/ressource` pour nos applications, `/api/mcp-personnalises/{id}/...` pour les connecteurs personnalisés ; le panneau les distingue par l'identifiant (`app:nom` pour une application, voir `lib/api.ts`). L'onglet Connecteurs commence par nos applications connectées, puis les connecteurs personnalisés : un clic ajoute le connecteur lui-même.
- Taper `@` au début d'un mot ouvre un panneau, étroit lui aussi, pour choisir le modèle de CETTE question seulement (décision du 10 décembre 2026, voir plus bas). Il liste tous les modèles comme le sélecteur du haut du chat, sans ses filtres et sans titres de fournisseur : les modèles disponibles en haut, les verrouillés en bas, séparés par une ligne. Un modèle verrouillé montre son verrou (ou son badge) et mène à la page des abonnements. Il se filtre pendant la frappe.
- Un `/` ou un `@` au milieu d'un mot (adresse e-mail, lien, chemin) n'ouvre rien.
- Ce qui est joint s'affiche dans la barre de saisie elle-même : icône (logo du connecteur, icône des Skills ou du format du fichier) et nom sur un fond neutre, sans couleur par type, avec une petite croix pour retirer. La recherche web forcée et la position jointe s'y affichent de la même façon (prochain message seulement). Rien ne s'affiche tant que rien n'est joint.
- À l'envoi (décision du 8 décembre 2026), les éléments quittent la barre et s'attachent au message. Ils s'affichent au-dessus du texte dans la bulle du message et sont écrits dans un bloc de contexte à la fin du message enregistré, donc ils reviennent après un rechargement de la page. Le modèle les utilise selon la demande.
- Chaque conversation a sa propre liste. Elle est gardée dans la session du navigateur (`sessionStorage`), donc elle survit à un rechargement de la page, mais pas à la fermeture de l'onglet. Une question renvoyée, régénérée ou modifiée reprend les éléments de son message.
- Les deux panneaux fonctionnent aussi dans la saisie en plein écran. Un seul panneau est ouvert à la fois (celui de la barre est masqué pendant le plein écran).

## Où vivent les choses

- `lib/contexteAjoute.ts` : la liste des éléments de la conversation affichée (une liste par conversation, gardée dans `sessionStorage`), la détection du déclencheur, le filtre sans accents et la forme envoyée au serveur. Contrôlé par `tests/verifier-contexte-ajoute.mjs`.
- `components/chat/contexte/` : `useDonneesContexte.ts` (chargement et cache des listes), `useSaisieContexte.ts` (clavier et choix), `PanneauSaisie.tsx` (le panneau étroit à onglets, ancré avec `FlottantAncre`), `ContexteDansBarre.tsx` (ce qui est joint, dans la barre).
- `components/chat/BarreDeSaisie.tsx` et `components/chat/ChatIA.tsx` y sont branchés. `ChatIA` annonce la conversation affichée (`activerConversationContexte`) et `contexte_ajoute` part avec chaque envoi, un renvoi, une régénération et une modification.
- `lib/textesPanneauxContexte.ts` : les textes en français et en anglais.

## Vitesse

Les listes (skills, connecteurs, bibliothèque) se chargent dès l'apparition de la barre, sont gardées en cache et se rafraîchissent quand un skill ou un connecteur change (`lib/invalidationContexteChat.ts`). Les ressources de toutes nos applications et de tous les connecteurs ne sont lues que quand l'onglet Ressources est affiché, dans le panneau « / » ou dans le menu « + ». Rien ici ne fait attendre le modèle.

## Décisions de Bourama (7 décembre 2026)

- Les éléments joints s'affichent dans la barre de saisie, pas au-dessus.
- Le panneau du `@` est lui aussi étroit.
- Les éléments ajoutés valaient pour le message et pour toute la conversation (remplacé le 8 décembre 2026 : ils s'attachent désormais au message à l'envoi).
- Le `@` changeait le modèle pour tous les messages suivants, comme le sélecteur du haut (remplacé le 10 décembre 2026 : il vaut maintenant pour une seule question, voir plus bas).

- Un clic sur un élément joint l'ouvre : panneau du connecteur, fichier ou ressource dans le lecteur à droite. Le panneau "/" reste ouvert après un ajout et se ferme en cliquant ailleurs. Dans le message envoyé, les éléments de la bulle sont aussi cliquables et s'ouvrent de la même façon (un skill et l'entrée d'une de nos applications dans l'onglet Connecteurs n'ont rien à ouvrir, ils ne sont donc pas cliquables ; une ressource d'une de nos applications s'ouvre dans le lecteur comme les autres).

## Le bouton « Ajouter du contexte » du menu « + » (8 décembre 2026)

- Le menu « + » de la barre de saisie se termine par un bouton **Ajouter du contexte**. Il ajoute les mêmes éléments que le panneau « / » (Skills, Connecteurs, Ressources, Bibliothèque) sans rien taper.
- À la souris : survoler le bouton ouvre la liste des quatre types, survoler un type ouvre son contenu à côté. Rien ne se ferme tant que le pointeur reste sur le bouton, sur l'un des panneaux ou en route de l'un à l'autre (court délai de grâce). Un clic ajoute un élément, ou épingle le panneau : il ne se ferme alors plus qu'en cliquant ailleurs, avec Échap, ou en refermant le menu « + », pour ajouter plusieurs éléments à la suite. Un élément ajouté affiche une coche.
- Au toucher (pas de survol) : un tap ouvre un seul panneau avec les quatre onglets, mêmes listes.
- Mêmes données et même cache que le panneau « / » (`useContexteMenu.ts` réutilise `useDonneesContexte.ts`), mêmes éléments envoyés avec le message. Absent du menu « + » du canal en direct.
- L'onglet Ressources du menu montre les ressources de toutes nos applications et de tous les connecteurs personnalisés d'un coup, comme le panneau « / ». Une note apparaît quand un serveur a coupé sa liste à sa limite (taper « / » dans la barre pour chercher) et quand certaines applications ou certains connecteurs n'ont pas répondu (avec un bouton Réessayer), pour qu'une ressource absente ne le soit jamais en silence.
- Fichiers : `components/chat/contexte/EntreeContexteMenuPlus.tsx` (bouton et panneaux, ancrés avec `FlottantAncre`, marqués `data-menu-plus-flottant` pour que le clic extérieur de `components/chat/barre/MenuPlus.tsx` les ignore), `components/chat/contexte/useContexteMenu.ts` (listes), textes dans `lib/textesPanneauxContexte.ts`.
- Le bouton **Applications** de la barre de saisie (icône de couches, la même que l'entrée du menu) n'ouvre plus une liste d'applications : un clic ouvre le même panneau que taper « / » (il écrit un « / » au curseur), un second clic le ferme. Les applications se choisissent désormais dans l'onglet Connecteurs de ce panneau.

## Bouton de contexte de la barre et modèle par question (10 décembre 2026)

- Le bouton **Ajouter du contexte** de la barre de saisie (icône des calques, à côté du mode de réponse) est maintenant exactement le même composant que l'entrée « Ajouter du contexte » du menu « + » (`EntreeContexteMenuPlus.tsx`, `variante="icone"`). À la souris, le survol ouvre les quatre types, le survol d'un type ouvre sa liste à côté, un clic épingle le panneau et un second clic sur le bouton le ferme. Au toucher, un tap ouvre le panneau du bas à quatre onglets sur téléphone, et le panneau flottant à onglets sur un écran d'ordinateur tactile. Il n'écrit plus de « / » dans le texte.
- Chaque liste a une **barre de recherche** (`ChampRecherche.tsx`) : dans la cascade au survol, dans les panneaux à onglets et dans le panneau « / ». Dans le panneau « / », la barre reflète ce qui est tapé après le « / » dans le champ (`changerRequete` dans `useSaisieContexte.ts`) : les deux façons d'écrire filtrent la même liste. Le panneau reste ouvert tant que la barre de recherche a le focus. Quand le focus passe du champ de texte à la barre (et inversement), le panneau reste ouvert : `surFlou` et `surFlouRecherche` dans `useSaisieContexte.ts` changent les deux états de focus dans le même rendu, sinon le panneau se fermait entre les deux et la barre disparaissait avant de recevoir la frappe.
- Le panneau `@` montre tous les modèles (`modelesDisponibles` puis `modelesReserveAbonnement`, passés par `ChatIA` à `BarreDeSaisie`), dans l'ordre des fournisseurs du sélecteur du haut, sans titres de fournisseur ni filtres : les disponibles en haut, les verrouillés en bas sous une ligne de séparation, comme dans `SelecteurModeleHaut.tsx` (qui exporte `libelleVerrou` et `libelleBadge` pour cela). En choisir un ne change **pas** le sélecteur du haut : `definirModeleQuestion` dans `lib/contexteAjoute.ts` le garde pour la prochaine question seulement. Il s'affiche dans la barre comme une pastille (`@`, logo du fournisseur, nom, petite croix), comme un élément joint.
- À l'envoi, la pastille quitte la barre, la requête porte `modele` = le modèle choisi (à la place de celui du sélecteur du haut) et la pastille reste dans la bulle de la personne avec son logo. Elle est écrite à la fin du message enregistré (section `[Modèle choisi pour cette question]`, lue par `separerBlocContexte`), donc elle réapparaît après un rechargement. Une question renvoyée, régénérée ou modifiée reprend son modèle. Le modèle qui a répondu reste affiché sous la réponse (`SignatureModele`).
- Vérifié par `tests/verifier-contexte-ajoute.mjs`.
