# Page profil publique : état (site)

Demande de Bourama, 30/11/2026. Poussé tel quel sur la branche `feat/page-profil-public`, sans test préalable et sans vérification de compilation. Voir aussi l'état côté serveur (même nom de dossier dans classinus-backend).

## Fait dans ce dépôt
- `app/(app)/[slug]/page.tsx` et `loading.tsx` : page publique à la racine (classinus.com/nom), rendue côté serveur, titre, description, adresse canonique, image de partage, données structurées (ProfilePage), 404 si non public, redirection définitive depuis une ancienne adresse.
- `components/profils/PageProfilPublic.tsx` : nom, photo, bio, GitHub, LinkedIn, WhatsApp, email, produits. Seul ce qui est rempli apparaît.
- `components/profils/PagePubliqueProfil.tsx` : dans la page Profil, adresse de la page (copier, ouvrir), bouton « Se connecter avec GitHub », champs LinkedIn, WhatsApp, email.
- `components/ParametresProfil.tsx` : branche le composant ci-dessus et relit l'adresse à chaque enregistrement.
- `lib/routesProfils.ts`, `lib/apiProfilsPublics.ts`, `lib/serveurProfils.ts` ; `lib/api.ts` (nouveaux champs) ; `lib/apiProduits.ts` (normaliserProduit exporté) ; `lib/erreurs.ts` (7 codes FR et EN).
- `lib/i18n/textesProfils.ts` : traductions anglaises ÉCRITES MAIS PAS ENCORE FUSIONNÉES.

## Reste à faire (rien de cela n'est fait)
- Fusionner `EN_PROFILS` dans la table anglaise de `lib/i18n/interface.ts`. Attention : les clés « Retirer » et « Enregistrement… » existent déjà dans cette table.
- Ajouter les profils publics au plan du site (`app/sitemap.ts`, via `lireToutesLesAdressesProfilsServeur`).
- Lancer la vérification de compilation (tsc) et le lint : jamais lancés.
- Vérifier la compilation de l'appli native (build:capacitor) avec la route racine `[slug]`.
- Lien du nom du créateur, sur une page produit, vers sa page profil : pas fait (l'API produit ne donne pas l'adresse du créateur).
- Documentation SEO et pour les IA (pages Découvrir, llms.txt) : à mettre à jour.
- Le serveur doit avoir la migration appliquée, sinon la page Profil échoue à l'enregistrement des contacts.
