# Paramètres : actions sensibles, sauvegarde du profil et mot de passe

[English version](PARAMETRES_SECURITE.md) · [Français]

Règles des écrans Paramètres (`/parametres`), modifiées le 20 décembre 2026.

## Fenêtres de confirmation

- L'export, la déconnexion, l'effacement de la mémoire et la suppression du compte n'utilisent jamais `window.confirm` ni `window.prompt`. Elles ouvrent `components/ConfirmationModale.tsx`, qui suit le thème, s'anime à l'ouverture et à la fermeture, se ferme avec Échap et garde son message d'erreur dans la fenêtre.
- Une confirmation peut avoir plusieurs étapes. L'effacement de la mémoire et la suppression du compte en ont deux : la question, puis la saisie d'un mot (`OUBLIER`, `SUPPRIMER`). Seule la dernière étape lance l'action.
- Les deux actions définitives sont dans un bloc « Zone sensible » à part, en bas de l'accueil. La déconnexion n'en fait pas partie.
- `lib/confirmationOubliMemoire.ts` utilise encore les fenêtres du navigateur pour l'oubli d'un seul fichier de l'écran Ma mémoire. Pas encore migré.

## Sauvegarde du profil

- Un seul bouton Enregistrer couvre le nom, la bio, l'âge et le profil public. Il reste désactivé tant que rien ne change, et « Modifications non enregistrées » s'affiche à côté.
- Passer de « moins de 18 ans » à « 18 ans ou plus » demande une confirmation avant l'enregistrement. L'inverse n'en demande pas.
- Le lien de la page publique utilise la valeur enregistrée de l'interrupteur du profil public, pas celle en cours de modification.

## Mot de passe

- Le mot de passe actuel est vérifié d'abord (une connexion avec l'email ou le téléphone du compte). Un compte qui se connecte seulement avec Google n'a pas de mot de passe actuel : le champ n'est pas affiché.
- La longueur minimale est `LONGUEUR_MINI_MOT_DE_PASSE` dans `lib/reinitialisationMotDePasse.ts` (8), partagée avec la page de réinitialisation. L'inscription n'est limitée que par le réglage du serveur Supabase.
- Les erreurs passent par `messageErreurAuthentification(e, "changement")`. Le texte brut de Supabase n'est jamais affiché.

## Interrupteur et retours d'état

- Tous les réglages à deux positions utilisent `components/Interrupteur.tsx` (Préférences et Profil public). Il a un focus clavier visible, un libellé pour les lecteurs d'écran (`titre`) et un indicateur dans la pastille pendant l'enregistrement (`enCours`).
- Les confirmations et erreurs d'un réglage passent par `components/RetourEtat.tsx` et son hook `useRetourEtat`. Un message de succès s'efface seul après quelques secondes. Une erreur reste affichée jusqu'à la prochaine action.
- Dans le Profil, modifier un champ efface le retour de la sauvegarde précédente.

## Disposition de l'accueil

- La carte compte vient en premier : photo, nom suivi du nom de l'abonnement, email, puis la ligne Abonnement (vers `/abonnements`) et Se déconnecter. L'email vient de la session de connexion, le nom de l'abonnement du profil.
- Ensuite, en groupes encadrés : Préférences, Mémoire, Appli MCP et Confidentialité et sécurité ; Aide et À propos ; Exporter mes données (une seule ligne à nu) ; la zone sensible en dernier. Le groupe téléphone et accessibilité reste à sa place, masqué dans l'appli PC installée.
- Mémoire et Appli MCP reprennent leur nom et leur icône de `lib/sectionsPersonnaliser.tsx` : ils suivent tout changement fait là bas.
