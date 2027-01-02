# Affichages riches du chat : météo, recette, itinéraire, produits, étapes

[English version](AFFICHAGES_RICHES.md) · **Version française**

Ajoutés le 4 décembre 2026 à la demande de Bourama (« Classinus doit savoir tout afficher »). Le chat savait déjà montrer des diagrammes, des graphiques, des cartes, des QCM, des fiches de révision et des widgets. Cinq affichages de plus existent maintenant, chacun étant un bloc de code du message qui contient du JSON.

| Bloc | Ce qu'il montre | Composant |
| --- | --- | --- |
| `meteo` | Météo d'un lieu : conditions actuelles et une tuile de prévision par jour | `components/chat/affichages/CarteMeteo.tsx` |
| `recette` | Recette avec un réglage des portions qui recalcule les quantités | `CarteRecette.tsx` |
| `itineraire` | Programme jour par jour, un onglet par jour quand il y en a plusieurs | `CarteItineraire.tsx` |
| `produits` | 2 à 4 produits côte à côte avec des lignes d'attributs alignées | `CarteProduits.tsx` |
| `etapes` | Marche à suivre en étapes numérotées | `CarteEtapes.tsx` |

## Comment c'est branché

- `lib/affichagesRiches.ts` contient tout ce qui n'est pas du dessin : la lecture prudente du JSON (`analyserMeteo`, `analyserRecette`, `analyserItineraire`, `analyserProduits`, `analyserEtapes`), le choix de l'icône météo, le calcul des quantités d'une recette et les textes de l'interface en français et en anglais (`TEXTES_AFFICHAGES`). Il ne contient aucun code React, donc il se teste sans navigateur.
- `components/chat/affichages/AffichageRiche.tsx` est la base commune : elle ne lit le JSON qu'après 500 ms sans changement (pour ne pas confondre un JSON encore en train d'arriver avec un JSON cassé), garde ce qu'elle a lu en mémoire (une carte qui se remonte réapparaît tout de suite), affiche un balayage lumineux pendant le chargement, affiche un message clair en français ou en anglais quand le JSON est invalide (jamais du JSON brut) et propose « Télécharger en image ».
- `components/chat/affichages/rendreAffichageRiche.tsx` est le point d'entrée unique qui relie le nom d'un bloc à sa carte. Il est appelé par les deux endroits qui transforment un bloc de code en élément riche : `composantsMarkdownRiches.tsx` (réponses du chat) et `RenduMarkdownAutonome.tsx` (bulle du canal en direct). Pour ajouter un sixième affichage, on l'ajoute là et il apparaît partout.
- Les messages d'erreur sont `AFFICHAGE_METEO_INVALIDE`, `AFFICHAGE_RECETTE_INVALIDE`, `AFFICHAGE_ITINERAIRE_INVALIDE`, `AFFICHAGE_PRODUITS_INVALIDE` et `AFFICHAGE_ETAPES_INVALIDE` dans `lib/erreurs.ts`, en français et en anglais.

## Ce que le modèle doit écrire

Le modèle apprend les formats dans `INSTRUCTIONS_FORMATS_AFFICHAGE` du backend (`core/profils_agents.py`, section `formats_enrichis`). Les noms de champs là-bas et dans `lib/affichagesRiches.ts` doivent rester identiques ; le test backend `test_affichages_riches_prompt.py` vérifie les noms. Le client Thonny ne reçoit jamais ces blocs, car il ne sait pas les afficher.

- `meteo` : `{ "lieu", "unite"?, "actuel"?: { "temperature", "condition"?, "ressenti"?, "humidite"?, "vent"? }, "jours"?: [{ "jour", "min"?, "max"?, "condition"?, "pluie"? }] }`. Le lieu est obligatoire, avec la météo actuelle ou au moins un jour. L'icône vient des mots de `condition` (français ou anglais) ou d'un `icone` facultatif.
- `recette` : `{ "titre", "description"?, "portions"?, "duree"?: { "preparation"?, "cuisson"?, "repos"?, "total"? }, "ingredients": [{ "nom", "quantite"?, "unite"? }], "etapes": [...], "notes"? }`. Une quantité écrite en nombre est recalculée ; une quantité écrite en lettres (« une pincée ») ne change jamais. Les portions vont de 1 à 99.
- `itineraire` : `{ "titre"?, "jours": [{ "libelle"?, "etapes": [{ "nom", "heure"?, "description"?, "lien"? }] }] }`.
- `produits` : `{ "titre"?, "produits": [{ "nom", "prix"?, "lien"?, "resume"?, "recommande"?, "attributs"?: [{ "label", "valeur" }], "avantages"?, "inconvenients"? }] }`. Il faut au moins deux produits ; au delà de quatre, la suite est coupée. Les lignes sont l'union des libellés, alignées par produit ; une valeur oui ou non s'affiche en coche ou en croix.
- `etapes` : `{ "titre"?, "etapes": [{ "titre", "description"? }] }` (une étape peut aussi être un simple texte).

## Questions de suite (`suivi`)

Ajouté le 05/12/2026. Sous la dernière réponse d'un tour terminé, Classinus peut montrer 2 à 4 questions de suite, une par ligne avec une flèche, sans carte ni cadre. Le modèle les écrit lui-même dans un dernier bloc ```` ```suivi ```` de sa réponse, dans le même flux (aucun second appel au modèle, donc rien n'attend) : `{ "questions": ["...", "..."] }`.

- Le bloc n'est jamais montré dans le texte. `components/chat/BulleMessage.tsx` le lit avec `lib/suggestionsSuivi.ts` et dessine `components/chat/SuggestionsSuivi.tsx` sous la réponse, seulement quand `ChatIA.tsx` dit que c'est la dernière réponse, que le tour est terminé et qu'il n'y a ni erreur ni confirmation d'outil. Un bloc inachevé ou cassé n'affiche rien, jamais de JSON brut.
- Un clic envoie directement la question (`ChatIA.tsx`, `envoyerChoix`). Un texte déjà commencé dans la zone de saisie y reste. Les raccourcis de l'écran vide envoient de la même façon.
- Dès que tu envoies un message, cette réponse n'est plus la dernière et la liste disparaît.
- La copie et la lecture à voix haute d'une réponse laissent le bloc de côté. La bulle du canal en direct ne l'affiche jamais.
- Les questions sont coupées à 160 caractères, les doublons sont retirés et 4 au maximum sont gardées.

## Skills trouvés (`skills`)

Ajouté en décembre 2026. Quand la personne le demande (ou accepte sa proposition), Classinus cherche des skills dans le catalogue public ou sur GitHub et les montre en liste (`CarteSkills.tsx`). Un clic ouvre l'aperçu dans le panneau de droite des lecteurs, comme un fichier (`ContenuSkillLecteur.tsx` dans `VoletLecteur.tsx`, genre `skill` de `lib/lecteurLateral.ts`) ; là où ce panneau n'existe pas, l'ancienne fenêtre (`ApercuSkillModal.tsx`) prend le relais. Seul le bouton Ajouter de l'aperçu ajoute le skill (`lib/apercuSkill.ts`). Le raccourci Skills de l'écran vide du chat (`lib/raccourcisChat.ts`) sert maintenant à créer un skill et aussi à en chercher parmi les skills publiés (catalogue public et GitHub). Un skill GitHub est signalé comme non vérifié, avec ses scripts. Ajouter deux fois le même skill ne crée pas de copie. La lecture du bloc est dans `lib/affichageSkills.ts`, l'erreur est `AFFICHAGE_SKILLS_INVALIDE`, le test est `npm run test:skills-github`.

## Domaines écrits sans https

Ajouté le 10 décembre 2026. Quand le modèle écrit un domaine nu dans une phrase (`exemple.ai`, `site.com/page`), le chat en fait un vrai lien : souligné, cliquable, avec le même aperçu que n'importe quel autre lien. Le lecteur Markdown seul (remark-gfm) ne lie que les adresses qui commencent par `http(s)://` ou `www.`, donc `lib/remarkDomainesNus.ts` ajoute le cas manquant, en dernière étape de `PLUGINS_REMARK` dans `BulleMessage.tsx` (utilisé aussi par `RenduMarkdownAutonome.tsx`). Le texte affiché reste tel qu'écrit ; seule l'adresse derrière reçoit `https://`.

Seule une liste fermée de fins de domaine est reconnue, donc les noms de fichiers comme `script.sh`, `notes.md` ou `main.py` restent du texte. Rien n'est lié dans le code, dans un lien existant, dans une image, dans du HTML brut ni dans une formule. Un domaine collé à un mot, à un `@` (adresse e-mail) ou à un `.` ou `/` qui précède est laissé tel quel, et la ponctuation de fin de phrase reste hors du lien. Pour reconnaître une nouvelle fin de domaine, l'ajouter à `EXTENSIONS` dans ce fichier.

## Sécurité et limites

Le contenu vient d'un modèle de langage, donc il n'est jamais cru sur parole. Les textes sont coupés à une longueur raisonnable, les listes sont plafonnées et les liens ne gardent que `http` et `https` (un lien `javascript:` ou `data:` est retiré). Rien n'est injecté en HTML et aucun stockage n'est utilisé. Les cartes n'emploient que les couleurs du thème et n'ont aucun défilement horizontal, sur téléphone comme sur ordinateur.

## Tests

- `npm run test:affichages-riches` : lecture et limites de chaque format, icônes météo, calcul des recettes, filtrage des liens, textes français et anglais avec les mêmes clés, et branchement des deux dispatchers.
- `node tests/verifier-gestion-erreurs.mjs` : les cinq messages d'erreur existent dans les deux langues.
- `node tests/verifier-i18n.mjs` : la version anglaise de l'entrée de FAQ sur ces cartes.
- `npm run test:suggestions-suivi` : lecture du bloc `suivi`, limites, retrait du texte copié et câblage.
- `npm run test:domaines-nus` : les domaines nus deviennent des liens, ponctuation de fin, noms de fichiers, e-mails et code laissés intacts.

## Police du chat dans les widgets et animations 2D et 3D, titres de graphiques à la ligne (16 décembre 2026)

- **Police par défaut.** Les widgets et les animations affichés dans le chat utilisent la police du chat (Literata, famille `Classinus Chat`) pour se fondre dans les messages. C'est seulement une valeur par défaut : le code écrit par Classinus peut choisir une autre police sur ses propres éléments quand elle convient mieux à la demande. Les widgets des sites publiés gardent leur propre police. La vidéo téléchargée d'une animation a la même police, car elle voyage dans le document envoyé au serveur.
- **Fonctionnement.** Une animation ou un widget vit dans une iframe isolée qui ne peut pas charger de fichier de l'application : `lib/policeIframe.ts` lit une fois les trois fichiers de police et les injecte en URL `data:` (autorisées par le `font-src 'self' data:` de l'appli PC). L'affichage attend la police ; si les fichiers sont illisibles, le texte passe en Georgia.
- **Titres de graphiques.** Les titres des barres passent à la ligne sur trois lignes au plus (`components/chat/graphique/TickNom.tsx`) au lieu d'être coupés au bord du graphique. La colonne des titres et la hauteur des lignes suivent le nombre de lignes.

## Largeur des questions et rangées de documents (2 janvier 2027)

- Une carte ```question ou ```qcm prend la largeur de son contenu (au moins 18rem, jamais plus que le message), au lieu de remplir toute la largeur.
- Des documents voisins vont côte à côte même si chacun a un petit titre fini par deux points (80 caractères au plus) : le titre reste au dessus de sa carte. Une vraie phrase les sépare toujours. Voir `lib/remarkRangeesFichiers.ts`. Toutes les cartes d'une rangée ont la même taille, et elles passent à la ligne quand le chat est étroit (lecteur ouvert).
