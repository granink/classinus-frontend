# Page profil publique : état (site)

Demande de Bourama, 30/11/2026. Poussé tel quel sur la branche `feat/page-profil-public`, sans test préalable et sans vérification de compilation. Voir aussi l'état côté serveur (même nom de dossier dans classinus-backend).

## Fait dans ce dépôt
- `app/(app)/[slug]/page.tsx` et `loading.tsx` : page publique à la racine (classinus.com/nom), rendue côté serveur, titre, description, adresse canonique, image de partage, données structurées (ProfilePage), 404 si non public, redirection définitive depuis une ancienne adresse.
- `components/profils/PageProfilPublic.tsx` : nom, photo, bio, GitHub, LinkedIn, WhatsApp, email, produits. Seul ce qui est rempli apparaît.
- `components/profils/PagePubliqueProfil.tsx` : dans la page Profil, adresse de la page (copier, ouvrir), bouton « Se connecter avec GitHub », champs LinkedIn, WhatsApp, email.
- `components/ParametresProfil.tsx` : branche le composant ci-dessus et relit l'adresse à chaque enregistrement.
- `lib/routesProfils.ts`, `lib/apiProfilsPublics.ts`, `lib/serveurProfils.ts` ; `lib/api.ts` (nouveaux champs) ; `lib/apiProduits.ts` (normaliserProduit exporté) ; `lib/erreurs.ts` (7 codes FR et EN).
- `lib/i18n/textesProfils.ts` : traductions anglaises ÉCRITES MAIS PAS ENCORE FUSIONNÉES.

## Fait le 01/12/2026
- Traductions anglaises branchées (EN_PROFILS fusionné dans lib/i18n/interface.ts, plus « à ton profil »).
- Profils publics ajoutés au plan du site (app/sitemap.ts).
- Compilation (tsc) propre. Vérifications couleurs et composants natifs propres. Lint non configuré dans le dépôt.
- Build natif (build:capacitor) : lancé, arrêté par l'environnement sans message d'erreur, NON confirmé. La page prévoit déjà l'adresse factice « placeholder » pour l'export statique.
- Base de staging : migration appliquée et vérifiée (4 colonnes, table des anciennes adresses). Production : PAS appliquée.

## Reste à faire
- Vérifier le build natif sur une machine normale.
- Lien du nom du créateur, sur une page produit, vers sa page profil : pas fait (l'API produit ne donne pas l'adresse du créateur).
- Documentation SEO et pour les IA (pages Découvrir, llms.txt) : à mettre à jour.

## Fait le 02/12/2026 : reprise dans main
- Les 2 commits de la page profil ont été repris dans main (sans le reste de staging). Conflits résolus en gardant main : `lib/erreurs.ts` (seulement les 7 codes du profil, FR et EN) et `app/sitemap.ts` (ajout des profils seulement).
- Compilation (tsc) propre sur la version basée sur main.
- Base de production : migration appliquée (voir l'état côté serveur).
- Reste à faire : vérifier le build natif sur une machine normale, lien du nom du créateur vers sa page profil, documentation SEO et pour les IA (Découvrir, llms.txt).

## Fait le 02/12/2026 : documentation SEO et IA
- Page /decouvrir/profil, carte sur /decouvrir, ligne dans le résumé (donc dans llms.txt) et plan du site : voir chantiers/repositionnement-decouvrir/etat.md. Ce point est terminé.
