# En-têtes de sécurité et mises à jour signées

[English version](SECURITE_ET_MISES_A_JOUR.md) · Français

Ajouté le 7 décembre 2026 après un audit du dépôt.

## En-têtes de sécurité du site

`vercel.json` envoie ces en-têtes sur toutes les pages du site Vercel (production et staging) :

- `Content-Security-Policy: frame-ancestors 'self'; base-uri 'self'; object-src 'none'` : aucun autre site ne peut mettre Classinus dans un cadre (détournement de clic), personne ne peut changer l'adresse de base d'une page en injectant une balise `<base>`, et les greffons sont refusés. `X-Frame-Options: SAMEORIGIN` répète la première règle pour les vieux navigateurs.
- `X-Content-Type-Options: nosniff` : le navigateur ne devine jamais le type d'un fichier.
- `Referrer-Policy: strict-origin-when-cross-origin` : les autres sites reçoivent seulement l'origine, pas l'adresse complète.
- `Permissions-Policy` : caméra, micro, partage d'écran et position restent disponibles pour Classinus lui même (voix, dictée, partage d'écran) ; paiement, USB, série et Bluetooth sont refusés.

Ces en-têtes ne passent pas par `next.config.mjs`, donc ne touchent pas le bloc réservé à staging décrit dans `CLAUDE.md`. Ils ne s'appliquent pas à l'export statique Capacitor (l'appli téléphone), qui n'a pas de serveur.

Pas encore fait : une politique complète `script-src` et `connect-src`. Next.js injecte des scripts en ligne, donc une politique stricte demande des nonces et la liste de toutes les origines appelées par l'application (API, Supabase, stockage, lecteurs vidéo). C'est un chantier à part : commencer par `Content-Security-Policy-Report-Only` et lire les violations avant d'appliquer.

Vérifié dans le code : les cadres de widgets isolés n'acceptent que les messages de leur propre fenêtre (`e.source` est comparé), Mermaid tourne avec `securityLevel: "strict"`, KaTeX ne fait pas confiance à son entrée, et le texte collé est échappé avant d'être injecté en HTML.

## Mises à jour OTA signées de l'appli téléphone

L'appli téléphone télécharge du nouveau code web sans mise à jour du magasin (`lib/miseAJourOta.ts`). Elle lit `latest.json` dans le dépôt de mises à jour, qui contient l'adresse et l'empreinte sha256 du zip. Les deux sont dans le même fichier, donc l'empreinte seule ne prouve rien contre quelqu'un qui obtient l'écriture sur ce dépôt : il pourrait réécrire les deux et exécuter son code sur tous les téléphones installés.

Maintenant `latest.json` est signé :

- La chaîne de construction (`.github/workflows/ota.yml`, `scripts/generer-latest-ota.mjs`) signe la version, l'adresse, l'empreinte, la version native minimale et l'heure de construction avec une clé privée ECDSA P-256. La clé est le secret `OTA_CLE_PRIVEE` de ce dépôt. Le workflow s'arrête si le secret manque.
- L'appli embarque la clé publique (`CLE_PUBLIQUE_OTA` dans `lib/miseAJourOta.ts`) et ignore toute mise à jour dont la signature manque ou est fausse (`lib/signatureOta.mjs`).
- `npm run test:signature-ota` vérifie qu'une adresse, une empreinte, une version ou une heure modifiée, une autre clé, ou une signature absente sont toutes refusées.
- Les applis installées avant ce changement ignorent le nouveau champ `signature` et continuent de se mettre à jour comme avant. Le premier bundle signé leur arrive sans contrôle de signature ; tous les suivants doivent être signés.
- Pour changer la clé : générer une nouvelle paire, publier une version de l'appli avec la nouvelle clé publique, puis remplacer le secret. Ne jamais écrire la clé privée dans le dépôt ni dans la documentation.

Le canal de mise à jour de l'appli PC est un mécanisme à part (`docs/appli-pc-mise-a-jour-et-publication.fr.md`) et n'a pas été modifié.
