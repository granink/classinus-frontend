# Dictée vocale de la barre de saisie

[English version](DICTEE_VOCALE.md) · **Version française**

Interface refaite le 3 décembre 2026, à la demande de Bourama. La transcription elle-même n'a pas changé.

## Ce que voit l'utilisateur

- Le bouton micro de la barre de saisie lance l'enregistrement. Pendant qu'il enregistre, une zone d'enregistrement prend la place de toute la ligne d'actions (le bouton « + », l'effort, les applications, l'envoi), sans changer la hauteur de la barre.
- La zone d'enregistrement montre, de gauche à droite : un bouton annuler (croix), une onde sonore qui suit la voix, un chrono avec un point qui pulse, et un bouton valider (coche).
- Annuler jette l'enregistrement et ne transcrit rien. Valider arrête l'enregistrement et l'envoie à la transcription. La touche Échap annule aussi au clavier.
- Pendant la transcription, la même place montre un indicateur de chargement et le texte « Transcription en cours... » (anglais : « Transcribing... ») avec un léger balayage lumineux. Le texte est ensuite ajouté dans le champ, après ce qui était déjà écrit. Rien n'est envoyé automatiquement.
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
- Côté serveur, `api/uploads.py` (`uploader_audio_chat`) force le français pour Whisper. Cela ne fait pas partie de ce changement.

## Pas encore fait

- Le texte qui apparaît dans le champ pendant que la personne parle (convenu avec Bourama comme étape suivante).
- La détection ou le choix de la langue de la transcription.
