# Paramètres : présentation des écrans

[English version](PARAMETRES_PREFERENCES.md) · [Français]

Organisation des écrans de Paramètres, modifiée le 26 décembre 2026. Les Paramètres sont une fenêtre (`components/parametres/FenetreParametres.tsx`) : les catégories à gauche, le contenu à droite.

## Une seule forme : des lignes à plat

Aucune carte et aucun cadre. Chaque écran est fait de sections titrées (`components/GroupeParametres.tsx`) et de lignes (`components/LigneReglage.tsx`) : le titre et sa description à gauche, la commande à droite, un trait fin entre deux lignes. Toute nouveauté dans les Paramètres reprend ces composants.

- `LigneReglage` : une valeur, un champ, une liste, un bouton.
- `LigneNavigation` : toute la ligne est cliquable, un bouton à droite le montre.
- `ReglageInterrupteur` : une ligne avec un interrupteur.
- `SqueletteLigne` et `SqueletteGroupe` : le chargement de même forme.

## Sections de Préférences

| Section | Contenu |
| --- | --- |
| Apparence | Thème (liste), langue de l'interface |
| Discussion | Ouverture automatique du lecteur |
| Pédagogie | Mode pédagogique, « Je suis prof » (seulement si le Bureau est visible) |
| Code | Langue de traduction des erreurs, traduction automatique des erreurs |
| Cet ordinateur | Lancement avec Windows, mise à jour, relais téléphone (appli PC installée seulement) |

Les quatre premières viennent de `components/ParametresPreferences.tsx`, la dernière de `components/GroupeCetOrdinateur.tsx`. Hors de l'appli PC installée, elle n'affiche rien, titre compris.

## Autres catégories

| Catégorie | Sections |
| --- | --- |
| Compte | Profil, Page publique, Contacts, Compte (adresse, abonnement, déconnexion) |
| Notifications | Quand Classinus te prévient, Relances |
| Confidentialité et sécurité | Connexion au compte (le formulaire se déplie sous sa ligne), Appareils connectés |
| Données | Mes données, Zone sensible |
| Aide et support | S'informer, Obtenir de l'aide |
| À propos | Textes légaux, Projet |

## Langues

Les deux réglages de langue utilisent `SelectPersonnalise`. Changer la langue de l'interface aligne aussi la langue de traduction des erreurs (`definirLangueInterface` dans `lib/contexteStatutUtilisateur.tsx`) ; on peut ensuite changer la langue des erreurs seule, dans le groupe Code. La valeur enregistrée reste le nom français envoyé au serveur ; le libellé suit la langue de l'interface (`libelleLangueErreurs` dans `lib/languesTraductionErreurs.ts`).

## Skeleton et traductions

- `components/ParametresPreferencesSkeleton.tsx` suit les sections. Le mettre à jour à chaque changement de l'écran.
- Chaque texte visible a sa version anglaise (`lib/i18n/`).
