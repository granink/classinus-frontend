# Dictée vocale de la barre de saisie

[English version](DICTEE_VOCALE.md) · **Version française**

Interface refaite le 3 décembre 2026, à la demande de Bourama. Le même jour, le texte en direct (le texte qui apparaît pendant que la personne parle, dans n'importe quelle langue) a été ajouté.

## Ce que voit l'utilisateur

- Le bouton micro de la barre de saisie lance l'enregistrement. Pendant qu'il enregistre, une zone d'enregistrement prend la place de toute la ligne d'actions (le bouton « + », l'effort, les applications, l'envoi), sans changer la hauteur de la barre.
- La zone d'enregistrement montre, de gauche à droite : un bouton annuler (croix), une onde sonore qui suit la voix, un chrono avec un point qui pulse, et un bouton valider (coche).
- Annuler jette l'enregistrement et ne transcrit rien. Valider arrête l'enregistrement et l'envoie à la transcription. La touche Échap annule aussi au clavier.
- Pendant la transcription, la même place montre un indicateur de chargement et le texte « Transcription en cours... » (anglais : « Transcribing... ») avec un léger balayage lumineux. Le texte est ensuite ajouté dans le champ, après ce qui était déjà écrit. Rien n'est envoyé automatiquement.
- Texte en direct : pendant l'enregistrement, le texte reconnu apparaît dans le champ à la suite de ce qui était déjà écrit, en couleur atténuée, et se rafraîchit environ toutes les 3 secondes. Le champ est en lecture seule pendant la dictée. À la validation, la transcription finale remplace ce texte provisoire et est ajoutée au champ. Annuler l'efface.
- N'importe quelle langue : la langue est détectée automatiquement, la personne ne la choisit pas.
- Les erreurs s'affichent dans un bandeau au-dessus de la ligne d'actions, plus dans une alerte du navigateur. Il s'ouvre et se referme en douceur, se ferme tout seul au bout de 6 secondes et a un bouton de fermeture. Cas couverts : micro refusé, aucun micro trouvé, micro indisponible, et les erreurs du serveur (audio vide, rien compris, échec de la transcription, non connecté).
- Tous les textes existent en français et en anglais.

## Comment c'est construit

- `lib/useDicteeBarre.ts` : Toute la logique : micro, `MediaRecorder`, annuler et valider, appel à `transcrireAudioChat`, erreurs, libération du micro quand on quitte la page. Il expose l'`AnalyserNode` mais ne lit pas le niveau sonore lui-même.
- `components/chat/barre/ZoneDictee.tsx` : La zone d'enregistrement (vues écoute et transcription). Elle lit le niveau sonore environ 14 fois par seconde dans son propre état, pour que la barre de saisie (plus de 2000 lignes) ne soit pas redessinée à chaque fois.
- `components/chat/barre/BandeauErreurDictee.tsx` : Le bandeau d'erreur, avec son ouverture et sa fermeture en douceur.
- `lib/textesDictee.ts` : Les textes français et anglais et les messages d'erreur du micro.
- `components/chat/BarreDeSaisie.tsx` : Branche le tout, dans les composeurs bureau et mobile.

Notes pour qui modifie cette partie :

- La barre de saisie monte en même temps le composeur bureau et le composeur mobile, dont un est masqué par CSS. Les deux groupes de boutons d'action sont seulement masqués pendant une dictée (classe `hidden`), jamais démontés, pour garder leur état et leurs références. Dans le composeur masqué, la lecture du son et le chrono se mettent en pause d'eux-mêmes (`offsetParent` nul).
- Si le navigateur n'a pas d'`AudioContext`, la dictée marche quand même : les barres restent plates et seuls le point qui pulse et le chrono montrent que ça enregistre.
- `lib/useDicteeVocale.ts` est un hook séparé, utilisé par le canal en direct. Il n'a pas été modifié.
- Le texte en direct est un aperçu fait d'appels répétés à Whisper, pas du vrai flux continu. Toutes les 3 secondes (`INTERVALLE_APERCU_MS`), tout ce qui a été enregistré est envoyé avec `langue=auto` (fichier `dictee-apercu.webm`, jamais enregistré). Un seul aperçu à la fois, un aperçu en retard est jeté (numéro de dictée), un aperçu raté est ignoré sans bruit, et on n'en demande plus après 45 secondes (`DUREE_APERCU_MAX_MS`). La transcription finale à la validation est toujours faite et reste la référence.
- L'enregistreur découpe ses données toutes les secondes (`start(1000)`), ce qui permet les aperçus cumulés.
- Dans `BarreDeSaisie.tsx`, `texteAffiche` est le texte plus l'aperçu. Sur bureau, le calque coloré montre l'aperçu dans un `span` atténué. Sur mobile, tout le texte devient atténué tant qu'un aperçu est affiché.
- Côté serveur, `api/uploads.py` (`uploader_audio_chat`) accepte un champ facultatif `langue` (`auto`, un code de langue, ou rien pour le français). Voir `docs/chantiers/DICTEE_LANGUE_AUTO.fr.md` dans le dépôt backend.

## Pas encore fait

- Du vrai flux continu (mot par mot) à la place d'un aperçu rafraîchi.
- Un choix manuel de la langue. La détection automatique peut se tromper sur des phrases très courtes.
- La route vidéo du backend force toujours le français.
