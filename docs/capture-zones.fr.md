# Capturer des zones dans l'aperçu

[English version](capture-zones.md) · [Français]

Dans le volet des fichiers à côté du chat, un bouton permet de choisir des parties d'un aperçu et d'écrire quoi changer dans chacune. Document visuel : on tire un rectangle, l'image de la zone est envoyée. Document en texte (code, Markdown, texte, skills) : on sélectionne le texte. Tout part dans un seul message du chat, traité par le modèle choisi par la personne. Les sites (ils ont leur propre retouche), l'audio et la vidéo ne sont pas couverts, et les cadres intégrés ne peuvent pas être capturés. Code : `components/lecteurs/CaptureZones.tsx` et `lib/lecteurs/captureZone.ts`.
