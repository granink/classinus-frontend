# Security headers and signed updates

[English version] · [Français](SECURITE_ET_MISES_A_JOUR.fr.md)

Added on 7 December 2026 after a repository audit.

## Security headers of the website

`vercel.json` sends these headers on every page of the Vercel site (production and staging):

- `Content-Security-Policy: frame-ancestors 'self'; base-uri 'self'; object-src 'none'`: no other site can put Classinus inside a frame (clickjacking), nobody can change the base address of a page by injecting a `<base>` tag, and plugins are refused. `X-Frame-Options: SAMEORIGIN` repeats the first rule for old browsers.
- `X-Content-Type-Options: nosniff`: the browser never guesses a file type.
- `Referrer-Policy: strict-origin-when-cross-origin`: other sites only receive the origin, not the full address.
- `Permissions-Policy`: camera, microphone, screen capture and location stay available to Classinus itself (voice, dictation, screen sharing); payment, USB, serial and Bluetooth are refused.

These headers do not go through `next.config.mjs`, so they do not touch the staging only block described in `CLAUDE.md`. They do not apply to the Capacitor static export (the phone app), which has no server.

Not done yet: a full `script-src` and `connect-src` policy. Next.js injects inline scripts, so a strict policy needs nonces and a list of every origin the application calls (API, Supabase, storage, video players). It is a separate worksite: start with `Content-Security-Policy-Report-Only` and read the violations before enforcing.

Checked in the code: the sandboxed widget frames only accept messages from their own window (`e.source` is compared), Mermaid runs with `securityLevel: "strict"`, KaTeX does not trust its input, and pasted text is escaped before it is injected as HTML.

## Signed OTA updates of the phone app

The phone app downloads new web code without a store update (`lib/miseAJourOta.ts`). It reads `latest.json` from the updates repository, which holds the address and the sha256 fingerprint of the zip. Both live in the same file, so the fingerprint alone proves nothing against someone who gains write access to that repository: they could rewrite both and run their code on every installed phone.

Now `latest.json` is signed:

- The build chain (`.github/workflows/ota.yml`, `scripts/generer-latest-ota.mjs`) signs the version, address, fingerprint, minimum native version and build time with an ECDSA P-256 private key. The key is the secret `OTA_CLE_PRIVEE` of this repository. The workflow stops if the secret is missing.
- The app carries the public key (`CLE_PUBLIQUE_OTA` in `lib/miseAJourOta.ts`) and ignores any update whose signature is missing or wrong (`lib/signatureOta.mjs`).
- `npm run test:signature-ota` checks that a changed address, fingerprint, version or build time, another key, or a missing signature are all refused.
- Apps installed before this change ignore the new `signature` field and keep updating as before. The first signed bundle reaches them unsigned-checked; every later one must be signed.
- To change the key: generate a new pair, ship an app build that carries the new public key, then replace the secret. Never write the private key in the repository or in documentation.

The desktop app (PC) update channel is a separate mechanism (`docs/appli-pc-mise-a-jour-et-publication.md`) and was not changed.
