> [English version](./RESUME.md) · **Version française**

# Sites publiés : état frontend

> Note technique du 6 décembre 2026. Elle décrit l'état du code selon le relevé de chantier. Le test navigateur mentionné dans la note d'origine n'a pas été rejoué pendant le nettoyage du dépôt, et le comportement en production n'a pas été vérifié ici.

Voir le détail côté backend : [granink/classinus-backend, sites publiés](https://github.com/granink/classinus-backend/blob/main/chantiers/sites-publies/RESUME.fr.md).

## Implémentation enregistrée dans main

- `lib/scriptRouteurSite.ts` : deux petits scripts ajoutés au site dans l'iframe isolée. Stockage de secours (localStorage et sessionStorage n'existent pas dans l'iframe), routeur de liens (sections `#...`, autres pages du site, liens externes en nouvel onglet, formulaires sans destination). Le relevé indique que cela a été testé dans un vrai navigateur ; ce test n'a pas été rejoué pendant cet audit.
- `components/partage/SitePublie.tsx` : le site seul, plein cadre, sans carte autour.
- `components/partage/PagePartageVisuel.tsx` : pour un site, la page publique est le site en plein écran avec une petite mention « Créé avec Classinus » en coin. Les dessins et animations gardent la page habituelle. Rechargement automatique quand la version change (toutes les 15 s).
- `components/chat/ContenuSiteLecteur.tsx` et `VoletLecteur.tsx` : le panneau de droite relit la version toutes les 4 s et se recharge tout seul, et aussi quand la même page est rouverte en fin de réponse.
- `lib/useSurveillanceVersion.ts`, `lib/partagesVisuels.ts`.

## Limites connues dans la note d'origine

- Un site qui utilise un vrai stockage persistant (`localStorage`) le garde seulement le temps de la visite.
- La navigation entre plusieurs pages ne gère pas le retour du navigateur ; les sections avec ancres, oui.

## Périmètre de vérification

Ce fichier est une note d'implémentation. Il ne prouve pas que toutes les routes publiques sont joignables en production ni que les nouvelles versions sont rechargées dans chaque navigateur. Ces vérifications nécessitent un test réel distinct.
