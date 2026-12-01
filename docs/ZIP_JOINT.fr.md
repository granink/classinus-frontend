[Français] · [English](ZIP_JOINT.md)

# Archive zip jointe

Depuis le 30 novembre 2026, un zip joint à un message du chat ou du canal en direct est traité comme un document.

- À l'envoi, `lib/preparerPiecesJointes.ts` téléverse l'archive avec `uploaderZipFichierChat` (`POST /api/uploads/zip-fichier-chat`).
- Le message contient `[Archive jointe : nom]`, `Contenu non lu (résumé).` et `[Lien réel du fichier : url]`. Rien n'est dézippé ni lu à l'envoi.
- Le modèle ouvre l'archive à la demande avec l'outil `lire_zip_conversation`, à chaque tour, dans le chat comme dans le canal en direct.
- Le chip de la bulle lit le nom et le lien (`BulleMessage.tsx`).
- L'ancien dézipage en arrière-plan (`demarrerZipChat`, `zips_en_attente`) est retiré du frontend. Le backend garde ses routes pour les anciennes versions de l'appli.
- Déployer le backend d'abord, puis le frontend.
