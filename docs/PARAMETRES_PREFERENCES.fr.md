# Paramètres : écran Préférences

[English version](PARAMETRES_PREFERENCES.md) · [Français]

Organisation de l'écran Préférences (`/parametres/preferences`), modifiée le 21 décembre 2026 (audit des Paramètres, lot B).

Les relances sont passées dans l'écran Notifications le 21 décembre 2026 (voir `PARAMETRES_SECURITE.fr.md`).

## Groupes

Les réglages sont rangés en groupes avec un titre, au lieu d'une longue colonne. `components/GroupeParametres.tsx` dessine un groupe : un petit titre en capitales au dessus de lignes séparées par un trait fin.

| Groupe | Contenu |
| --- | --- |
| Apparence | Thème (trois aperçus), langue de l'interface |
| Classinus | Ouverture automatique du lecteur, mode pédagogique, « Je suis prof » (seulement si le Bureau est visible) |
| Code | Langue de traduction des erreurs, traduction automatique des erreurs |
| Cet ordinateur | Lancement avec Windows, mise à jour, relais téléphone (appli PC installée seulement) |

Les trois premiers viennent de `components/ParametresPreferences.tsx`. Le quatrième est ajouté par la page, avec `components/GroupeCetOrdinateur.tsx`. Hors de l'appli PC installée, il n'affiche rien, titre compris.

## Composants

- `components/ReglageInterrupteur.tsx` : une ligne de réglage à deux positions (titre, courte description, `Interrupteur`, retour d'état). Toutes les lignes à interrupteur de l'écran l'utilisent.
- `components/ChoixThemeApercu.tsx` : le choix du thème. Chaque option est un petit aperçu (clair, sombre, ou moitié moitié pour Système). Les couleurs des aperçus sont fixes volontairement : un aperçu « Clair » doit rester clair quand l'appli est en sombre. Ce sont les valeurs de `app/globals.css`, à mettre à jour ici si la palette change. L'option choisie prend le look neutre des éléments sélectionnés (`bg-dj-choisi`).
- `components/GroupeParametres.tsx` : le titre du groupe et ses lignes.

## Langues

Les deux réglages de langue utilisent `SelectPersonnalise`. Changer la langue de l'interface aligne aussi la langue de traduction des erreurs (`definirLangueInterface` dans `lib/contexteStatutUtilisateur.tsx`) ; on peut ensuite changer la langue des erreurs seule, dans le groupe Code. La valeur enregistrée reste le nom français envoyé au serveur ; le libellé suit la langue de l'interface (`libelleLangueErreurs` dans `lib/languesTraductionErreurs.ts`).

## Skeleton et traductions

- `components/ParametresPreferencesSkeleton.tsx` suit les trois groupes. Le mettre à jour à chaque changement de l'écran.
- Chaque texte visible a sa version anglaise dans `lib/i18n/interface.ts`, y compris les textes des cartes PC et leurs messages dynamiques de mise à jour (expressions régulières en fin de fichier).
