# Paramètres : actions sensibles, sauvegarde du profil et mot de passe

[English version](PARAMETRES_SECURITE.md) · [Français]

Règles des écrans Paramètres (`/parametres`), modifiées le 20 décembre 2026 et le 21 décembre 2026 (audit des Paramètres, lot E).

## Fenêtres de confirmation

- L'export, la déconnexion, l'effacement de la mémoire et la suppression du compte n'utilisent jamais `window.confirm` ni `window.prompt`. Elles ouvrent `components/ConfirmationModale.tsx`, qui suit le thème, s'anime à l'ouverture et à la fermeture, se ferme avec Échap et garde son message d'erreur dans la fenêtre.
- Une confirmation peut avoir plusieurs étapes. L'effacement de la mémoire et la suppression du compte en ont deux : la question, puis la saisie d'un mot (`OUBLIER`, `SUPPRIMER`). Seule la dernière étape lance l'action.
- Les deux actions définitives sont dans la section « Zone sensible » de la catégorie Données. La déconnexion n'en fait pas partie.
- `lib/confirmationOubliMemoire.ts` utilise encore les fenêtres du navigateur pour l'oubli d'un seul fichier de l'écran Ma mémoire. Pas encore migré.

## Sauvegarde du profil

- Un seul bouton Enregistrer couvre le nom, la bio, l'âge et le profil public. Il reste désactivé tant que rien ne change, et « Modifications non enregistrées » s'affiche à côté.
- Passer de « moins de 18 ans » à « 18 ans ou plus » demande une confirmation avant l'enregistrement. L'inverse n'en demande pas.
- Le lien de la page publique utilise la valeur enregistrée de l'interrupteur du profil public, pas celle en cours de modification.

## Mot de passe

- Le mot de passe actuel est vérifié d'abord (une connexion avec l'email ou le téléphone du compte). Un compte qui se connecte seulement avec Google n'a pas de mot de passe actuel : le champ n'est pas affiché.
- La longueur minimale est `LONGUEUR_MINI_MOT_DE_PASSE` dans `lib/reinitialisationMotDePasse.ts` (8), partagée avec la page de réinitialisation. L'inscription n'est limitée que par le réglage du serveur Supabase.
- Les erreurs passent par `messageErreurAuthentification(e, "changement")`. Le texte brut de Supabase n'est jamais affiché.
- La vérification est dans `lib/verifierMotDePasseActuel.ts`, partagée avec le changement d'email. Elle se connecte sur un client jetable qui ne garde rien dans le navigateur, puis se déconnecte tout de suite. Avec le client de l'appli, chaque vérification ouvrirait une session de plus dans le compte : elle apparaîtrait comme un faux appareil dans « Appareils connectés » et remplacerait la session en cours.

## Adresse email

- `components/ParametresEmail.tsx`. Supabase envoie un lien de confirmation et ne change l'adresse qu'une fois le lien ouvert (et, selon le réglage du projet, aussi depuis l'ancienne adresse). Le mot de passe actuel est demandé d'abord.
- Un compte Google seul n'a pas d'adresse propre à changer ici : l'écran dit qu'elle se change dans le compte Google.

## Appareils connectés

- `components/ParametresAppareils.tsx` liste les sessions du compte (`GET /api/mes-sessions`) et en déconnecte une (`DELETE /api/mes-sessions/{id}`). Le navigateur ne peut pas lire les sessions de Supabase : deux fonctions SQL réservées au serveur le font (`migrations/2026_12_21_securite_sessions_notifications.sql` dans le backend). L'adresse IP n'est jamais renvoyée ni affichée.
- L'appareil en cours ne peut pas être déconnecté depuis la liste (le serveur le refuse) : utiliser « Se déconnecter » dans la catégorie Compte.
- « Se déconnecter partout » appelle Supabase directement avec la portée `global`, puis revient à la page de connexion. Les jetons d'accès déjà émis peuvent rester valables un court moment ; le serveur refuse une session qui n'existe plus.

## Notifications

- `components/ParametresNotifications.tsx` (`/parametres/notifications`). Les catégories et leur état viennent de `GET /api/mes-notifications` ; l'écran ne garde que leurs textes, et ignore une catégorie qu'il ne connaît pas encore. Les relances gardent leur réglage de profil (`notifications_proactives_actives`).
- Pour ajouter une catégorie : l'ajouter à `CATEGORIES_PAR_DEFAUT` dans `core/preferences_notifications.py` du backend, passer `categorie="..."` à `envoyer_notification_push` là où elle est envoyée, puis ajouter ses textes ici et dans `lib/i18n/interface.ts`.

## Interrupteur et retours d'état

- Tous les réglages à deux positions utilisent `components/Interrupteur.tsx` (Préférences et Profil public). Il a un focus clavier visible, un libellé pour les lecteurs d'écran (`titre`) et un indicateur dans la pastille pendant l'enregistrement (`enCours`).
- Les confirmations et erreurs d'un réglage passent par `components/RetourEtat.tsx` et son hook `useRetourEtat`. Un message de succès s'efface seul après quelques secondes. Une erreur reste affichée jusqu'à la prochaine action.
- Dans le Profil, modifier un champ efface le retour de la sauvegarde précédente.

## Disposition de la catégorie Compte

- Le profil vient en premier (photo, nom, bio, âge, profil public), puis la page publique et les contacts, puis la section Compte : adresse email (issue de la session de connexion), abonnement (vers `/abonnements`) et déconnexion. Ce sont des lignes à plat, sans carte.
- Ensuite, en groupes encadrés : Préférences, Notifications, Mémoire, Appli MCP et Confidentialité et sécurité ; Aide et À propos ; Exporter mes données (une seule ligne à nu) ; la zone sensible en dernier. Le groupe téléphone et accessibilité reste à sa place, masqué dans l'appli PC installée.
- Mémoire et Appli MCP reprennent leur nom et leur icône de `lib/sectionsPersonnaliser.tsx` : ils suivent tout changement fait là bas.
