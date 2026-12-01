[English version] · [Français](ZIP_JOINT.fr.md)

# Attached zip archive

Since 30 November 2026 a zip attached to a chat message or to the live channel is treated like a document.

- On send, `lib/preparerPiecesJointes.ts` uploads the archive with `uploaderZipFichierChat` (`POST /api/uploads/zip-fichier-chat`).
- The message carries `[Archive jointe : name]`, `Contenu non lu (summary).` and `[Lien réel du fichier : url]`. Nothing is unzipped or read at send time.
- The model opens the archive on demand with the `lire_zip_conversation` tool, on every turn, in the chat and in the live channel.
- The chip in the message bubble reads the name and the link (`BulleMessage.tsx`).
- The old background unzip (`demarrerZipChat`, `zips_en_attente`) is removed from the frontend. The backend keeps its routes for old app versions.
- Deploy the backend first, then the frontend.
