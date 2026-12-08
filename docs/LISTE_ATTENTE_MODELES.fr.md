# Liste d'attente des modèles réservés aux abonnés

[English version](LISTE_ATTENTE_MODELES.md) · **Version française**

Ajoutée le 16 novembre 2026 à la demande de Bourama. Une fausse porte mesure la demande réelle avant de brancher Claude, GPT et Gemini. Dans le sélecteur de modèles en haut du chat, ces modèles restent grisés avec un **verrou** (le mot « Bientôt » n'existe plus depuis le 17 novembre 2026) et ne sont jamais sélectionnables. Les modèles frontière (groupe 1) portent un badge **Max** à la place du verrou, sur la même ligne grisée. Un clic dessus ouvre la page `/abonnements`, une vraie page (depuis le 18 novembre 2026, avant c'était une fenêtre avec son propre défilement) qui est, depuis le 19 novembre 2026, une page de paiement : chaque carte de palier a son bouton **Payer**. Le formulaire de liste d'attente, la mention « aucun paiement » et les états d'inscription ont disparu de cette page (les tables, les routes et le code de `lib/listeAttente.ts` n'ont pas bougé). Le bouton Payer n'est pas encore relié à un service de paiement : il ne fait rien pour l'instant. Le côté serveur est décrit dans la documentation du backend (`docs/chantiers/LISTE_ATTENTE_MODELES.fr.md`).

## Ce que voit la personne

1. Elle ouvre le sélecteur de modèles. C'est la première étape de l'entonnoir (`selecteur_ouvert`), notée seulement quand le sélecteur montre au moins un modèle verrouillé.
2. Elle clique sur un modèle grisé (`modele_grise_clique`). Le sélecteur se ferme et la page `/abonnements?modele=...&nom=...` s'ouvre (`formulaire_ouvert`). Un visiteur sans compte la voit aussi ; le compte n'est demandé qu'au moment de rejoindre la liste, par la fenêtre « Compte requis ». Ouverte par une adresse directe, sans modèle, la page envoie la valeur `page_abonnements` comme modèle.
3. La page montre un squelette pendant le chargement, puis, sous un seul titre (sans introduction ni titres de section, depuis le 19 novembre 2026) : les trois paliers en cartes côte à côte, présentées comme sur la page de tarification de Claude (nom, courte phrase, prix en grand, bouton « Payer », puis la liste de ce qui est inclus ; le montant du crédit donné avec chaque palier n'est pas affiché, depuis le 19 novembre 2026), puis un tableau de comparaison des paliers (composant `TableauComparaison.tsx`, comme celui de Claude : une colonne par palier, une ligne par fonction, deux sections, Fonctionnalités et Modèles et crédit ; une coche veut dire inclus, sinon « Non », une courte valeur comme « Illimités », ou « Bientôt »).
4. Le modèle présent dans l'adresse (`modele`, `nom`) n'est plus lu par la page, et la page ne note plus l'étape `formulaire_ouvert`.
5. Les nouveaux textes (clés `attente_abo_titre` et `attente_abo_payer`, français et anglais, dans `textes_modeles_llm`) viennent du serveur. Ils gardent le préfixe `attente_` parce que c'est celui que le backend renvoie.
6. Depuis le 25 novembre 2026 la page est envoyée avec ses données : le serveur lit lui-même la configuration (`app/(app)/abonnements/page.tsx`, rafraîchie toutes les heures) et la donne à la page sous le nom `configInitiale`, pour que les robots des moteurs de recherche et des IA, qui n'exécutent pas JavaScript, reçoivent les paliers, le tableau et les modèles dans le HTML au lieu du squelette de chargement. Le titre et la description de la page viennent des clés `attente_abo_titre` et `attente_abo_intro` (en français). La page est dans le plan du site (`app/sitemap.ts`). Si le serveur ne peut pas lire la configuration, la page marche comme avant : squelette, puis chargement par le navigateur.

La page défile comme n'importe quelle page, avec un bouton « Retour » en haut qui ramène au chat. Sur ordinateur, les trois cartes de palier sont sur une ligne, de même hauteur, avec le bouton et la liste au même niveau d'une carte à l'autre ; sur téléphone elles défilent sur le côté, la carte suivante dépassant un peu, et chaque carte garde le même contenu. Depuis le 20 novembre 2026, le palier qui a un badge en base est mis en avant (bordure d'accent, badge, bouton plein, les autres ont un bouton contour), les cartes apparaissent l'une après l'autre et se soulèvent au survol. Dans `_inclus`, une ligne qui commence par `~` est une fonction à venir : horloge et mot « Bientôt ». Le bouton de la carte est le bouton Payer de ce palier. À partir du deuxième palier, la liste commence par « Tout ce qui est inclus dans <palier précédent>, plus : » et ne montre que ce qui s'ajoute. Ces textes sont les clés `attente_palier_<prix>_accroche`, `_inclus_titre` et `_inclus`. Il n'y a pas de barre collée en bas (retirée le 19 novembre 2026).

## Où se trouvent les choses

| Fichier | Rôle |
| --- | --- |
| `app/(app)/abonnements/page.tsx` | La route `/abonnements`. |
| `components/abonnements/PageAbonnements.tsx` | La page de paiement : cartes de palier avec leur bouton Payer et tableau de comparaison, avec son état de chargement. |
| `components/abonnements/LibelleAvecLogos.tsx` | Le libellé d'une ligne du tableau : texte, puis liste entre parenthèses avec un logo devant chaque modèle ou connecteur reconnu. Pour ajouter un connecteur, ajouter son nom et son logo dans le tableau `CONNECTEURS` de ce fichier. |
| `components/abonnements/SqueletteAbonnements.tsx` | Le squelette de chargement, bloc par bloc comme la vraie page : les trois cartes (nom, phrase, prix, bouton, liste à coches) et le tableau (lignes de titre, 16 + 7 lignes avec cellules coche, horloge et texte), avec les mêmes conteneurs et les mêmes hauteurs de ligne pour que rien ne saute à l'arrivée du contenu. Si le vrai contenu change beaucoup, ajuster les largeurs et les nombres de lignes dans ce fichier. |
| `components/chat/CartePalierListeAttente.tsx` | Une carte de palier : nom, phrase, prix, bouton Payer, liste de ce qui est inclus (lignes « Bientôt » avec `~`) et badge facultatif qui met le palier en avant. Elle exporte aussi les classes de mise en page partagées avec le squelette. |
| `components/chat/SelecteurModeleHaut.tsx` | Le sélecteur : un modèle grisé ouvre maintenant la page des abonnements, et les premières étapes de l'entonnoir sont notées ici. |
| `components/abonnements/ChampTelephone.tsx` | Le champ du numéro de téléphone de la dernière étape du paiement : un sélecteur de pays (drapeau et indicatif) à gauche, le numéro à droite. L'indicatif ne se lit qu'une fois, dans le sélecteur ; la zone ne montre que le numéro. La liste a une zone de recherche : écrire un nom de pays (français ou anglais, sans tenir compte des accents) ou un indicatif le fait trouver, et Entrée choisit le premier résultat. Choisir un pays met son indicatif dans le numéro complet gardé par le parent ; écrire ou coller un indicatif (+221...) dans la zone fait apparaître le pays tout seul et l'indicatif passe dans le sélecteur. Aucun `<select>` natif : la liste s'ouvre avec `FlottantAncre`. Il ne se charge qu'à l'ouverture de cette étape (avec un squelette), car il embarque tous les drapeaux. |
| `components/abonnements/DrapeauPays.tsx` | Les images de drapeaux de tous les pays (paquet `country-flag-icons`). Un pays ajouté à `lib/paysTelephone.ts` doit aussi l'être ici. |
| `lib/paysTelephone.ts` | Les 245 pays et territoires du monde avec leurs indicatifs (tirés des données de référence des numéros de téléphone, libphonenumber), et les petites fonctions qui lisent un numéro tapé. Les pays qui partagent un indicatif (+1, +7, +44...) se distinguent par des débuts de numéro plus longs (`prefixes`). |
| `lib/listeAttente.ts` | Les appels au serveur, les étapes de l'entonnoir, la source (web, android, ios, pc) et le nom des pays. |
| `lib/erreurs.ts` | Les codes d'erreur `LISTE_ATTENTE_*`, en français et en anglais. |

## Rien n'est écrit en dur

- Les paliers (prix et crédit mensuel) viennent du serveur, de la table `paliers_liste_attente`. Seul le prix est affiché sur la page ; le montant du crédit reste dans les données mais n'est jamais montré.
- Tous les textes du formulaire viennent du serveur, de `textes_modeles_llm` (clés qui commencent par `attente_`), en français et en anglais. Si une clé manque dans la langue choisie, le texte français est utilisé ; une clé brute n'est jamais affichée. Le tableau de comparaison vient des sections de `attente_comp_ordre` : `attente_comp_<id>_titre` et `attente_comp_<id>_lignes`, une ligne par `|`, écrite `libellé#valeur palier 1#valeur palier 2#valeur palier 3` (une valeur est `oui`, `non`, `bientot` ou un court texte). Un libellé avec une liste entre parenthèses, comme les noms de modèles ou les connecteurs, s'affiche en texte avec la liste dessous, séparée par un petit trait vertical, chaque élément reconnu ayant son logo devant son nom (logo de l'IA pour un modèle, retrouvé par son nom grâce aux modèles du serveur ; logo du connecteur pour GitHub, Notion, Google, Vercel, Supabase et MCP). Un élément sans logo connu, comme « et plus », reste du texte seul. Les anciennes clés `attente_cap_*` et `attente_palier_<prix>_points` ne sont plus lues. Un badge facultatif sur un palier vient de `attente_palier_<prix>_badge` : sans texte, pas de badge.
- Les noms de pays viennent du navigateur (`Intl.DisplayNames`) dans la langue de l'interface, donc aucun n'est traduit à la main. Seuls les codes ISO et les indicatifs des pays proposés sont dans `lib/paysTelephone.ts`. Le serveur garde le code du pays et le numéro complet (indicatif compris, par exemple `+221 771234567`) tels qu'ils arrivent, sans les comparer à une liste. Les drapeaux sont des images, pas des emojis, car Windows ne dessine pas les drapeaux emoji.

## Les étapes de l'entonnoir ne bloquent jamais

`noterEtapeListeAttente` ignore toute erreur, y compris l'absence de compte. Une note qui échoue ne ralentit ni n'interrompt jamais la personne. La dernière étape, `inscription_validee`, est écrite par le serveur quand l'inscription réussit ; le client ne peut pas l'envoyer.

## Verrou et badge Max

`SelecteurModeleHaut.tsx` montre une icône de verrou sur chaque modèle verrouillé, sauf les modèles du groupe 1 où le badge Max prend sa place. L'info-bulle et son nom accessible viennent du backend (`libelles_reserve_abonnement`, le texte de la clé `reserve_abonnement` ; renommés depuis `libelles_bientot` et `bientot` le 7 décembre 2026, l'ancien champ est encore lu quand le nouveau manque, pour les anciennes applications installées). Ce badge, à droite à la place du verrou, vient de `libelles_badge` (texte `badge_groupe_1`, « Max »), envoyé seulement pour les modèles du groupe 1. Les noms des niveaux d'effort de réflexion affichés en haut du même panneau (Aucun, Faible, Élevé, Max, etc.) et le titre de cette ligne viennent de `libelles_efforts` et `libelle_effort_titre` (textes `effort_<niveau>` et `effort_titre`), lus par `libelleEffort` dans `lib/effortModele.ts`. Tous ces textes sont dans Supabase, en français et en anglais, aucun n'est écrit dans le code, et un texte manquant s'affiche simplement vide.

## Filtres du panneau des modèles

Ajoutés le 7 décembre 2026 et refondus le 8 décembre 2026, à la demande de Bourama, dans `SelecteurModeleHaut.tsx`. Sous la ligne des efforts, un seul bouton Filtres (`BoutonFiltresModeles` dans `components/chat/PanneauFiltresModeles.tsx`). Il ouvre un second panneau à droite du panneau des modèles (`PanneauFiltresModeles`, ancré avec `FlottantAncre` : à droite d'abord, puis à gauche, puis dessous ou dessus quand la place manque). Avant la refonte, deux lignes d'onglets restaient affichées en permanence.

- Le panneau des filtres liste **Tous** et **Disponible** (sans icône), puis chaque **spécialité** (Code, Design, Rédaction...) et chaque **puissance** (Élite, Puissant, Avancé, Standard, Basique), chacune avec son icône (`components/chat/IconesFiltresModeles.tsx`). Un clic applique le filtre tout de suite sur la liste des modèles, le panneau restant ouvert ; un second clic sur le même filtre le retire. Tous efface tous les filtres.
- Un modèle peut avoir plusieurs spécialités. Choisir une spécialité cache les modèles qui ne l'ont pas, qu'ils soient utilisables ou verrouillés. Un modèle pas encore classé disparaît dès qu'une spécialité est choisie. Choisir une puissance cache les modèles d'un autre groupe.
- Disponible ne cache rien : il met les modèles utilisables en haut et laisse les verrouillés en bas, sous un trait. Disponible n'apparaît que s'il existe des modèles verrouillés.
- Le bouton montre une petite pastille avec le nombre de filtres actifs.
- L'icône de puissance (des barres comme un indicateur de signal : le groupe le plus puissant les remplit toutes, le plus léger n'en remplit qu'une ; le nombre de barres suit le catalogue) s'affiche à droite de chaque modèle, à la place du nom de la puissance. Le nom reste en infobulle et pour les lecteurs d'écran.
- Une spécialité sans dessin dans `IconesFiltresModeles.tsx` (ajoutée plus tard dans Supabase) prend une icône de repli au lieu de casser l'affichage.
- Echap ferme d'abord le panneau des filtres, puis le panneau des modèles. Les filtres reviennent à zéro à chaque fermeture du panneau des modèles. La liste se fond à chaque changement de filtre. Sans résultat, un message le dit.
- Sans catalogue (serveur pas encore à jour, ou textes absents), aucun filtre n'est affiché et le panneau reste comme avant.

D'où viennent les données, tout dans Supabase, en français et en anglais, rien dans le code :

| Donnée | Où |
|---|---|
| Spécialités d'un modèle | colonne `specialites` (liste de texte) de `modeles_llm`, vide au départ, à remplir modèle par modèle |
| Ordre des onglets de spécialité | texte `specialites_ordre` de `textes_modeles_llm` (identifiants séparés par une barre verticale) |
| Nom d'une spécialité | texte `specialite_<id>` |
| Nom d'une puissance | texte `puissance_groupe_<n>`, le groupe 1 étant le plus puissant ; la puissance d'un modèle est son `groupe` |
| Mots des filtres | textes `filtre_tous`, `filtre_disponible`, `filtre_aucun_resultat`, `filtre_aria_specialites`, `filtre_aria_puissances`, et `filtre_bouton` (nom du bouton Filtres, ajouté le 8 décembre 2026 ; sans lui le bouton ne montre que son icône) |

Le backend (`core/fournisseurs_llm.py`, fonction `filtres_modeles`) lit ces textes dans le cache de configuration, sans jamais faire attendre le chat, et les envoie dans le champ `filtres_modeles` de la fiche de l'agent ; chaque modèle porte sa liste `specialites`. Côté frontend, la logique est dans `lib/filtresModeles.ts`, vérifiée par `npm run test:filtres-modeles`. Pour classer un modèle, il suffit de remplir sa colonne `specialites` dans Supabase. Une spécialité s'ajoute avec son texte `specialite_<id>` et son identifiant dans `specialites_ordre`.

## Limites connues

- Un visiteur sans compte voit la page, mais pas son inscription (il n'en a pas) ; ses étapes d'entonnoir ne sont pas notées. Pour rejoindre la liste, il doit se connecter.
- Le panneau du plugin Thonny a son propre bouton de modèle, qui montre toujours les modèles verrouillés comme désactivés. Il n'ouvre pas la page.
- L'application Android n'a pas encore de lien profond pour `/abonnements` dans son manifeste : la page s'ouvre bien depuis le sélecteur, pas depuis un lien externe.
- Pas encore vérifié sur de vrais appareils : navigateur de téléphone, applis Android et iOS installées, appli PC installée. Les vérifications à faire sont dans la liste de tests staging de la description de la branche.
