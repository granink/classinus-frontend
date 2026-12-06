# Sites publiés (06/12/2026)

Voir le détail côté backend : classinus-backend/chantiers/sites-publies/etat.md.

## Fait (frontend, branche main)
- `lib/scriptRouteurSite.ts` : deux petits scripts ajoutés au site dans l'iframe isolée. Stockage de secours (localStorage et sessionStorage n'existent pas dans l'iframe), routeur de liens (sections `#...`, autres pages du site, liens externes en nouvel onglet, formulaires sans destination). Testé dans un vrai navigateur.
- `components/partage/SitePublie.tsx` : le site seul, plein cadre, sans carte autour.
- `components/partage/PagePartageVisuel.tsx` : pour un site, la page publique est le site en plein écran avec une petite mention « Créé avec Classinus » en coin. Les dessins et animations gardent la page habituelle. Rechargement automatique quand la version change (toutes les 15 s).
- `components/chat/ContenuSiteLecteur.tsx` et `VoletLecteur.tsx` : le panneau de droite relit la version toutes les 4 s et se recharge tout seul, et aussi quand la même page est rouverte en fin de réponse.
- `lib/useSurveillanceVersion.ts`, `lib/partagesVisuels.ts`.

## Limites connues
- Un site qui utilise un vrai stockage persistant (localStorage) le garde seulement le temps de la visite.
- Navigation entre pages : retour du navigateur non géré entre pages (les sections, oui).
