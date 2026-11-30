# Inscription et connexion, de vraies pages de l'appli

[English version](CONNEXION_EN_PAGE.md) · [Français]

Demande du 30 novembre 2026. La page d'inscription (`/inscription`) et la page de connexion (`/connexion`) sont de vraies pages de l'appli : la barre latérale est là, le chat reste collé à droite, et le formulaire est la page elle-même, pas une carte ni un panneau.

## Comportement

- Les deux pages gardent la même adresse mais vivent dans le groupe de routes `(app)` (`app/(app)/inscription/page.tsx`, `app/(app)/connexion/page.tsx`). Elles s'affichent donc dans la coquille de l'appli : barre latérale, en-tête de page, et chat collé à droite (`pageAccepteChatLateral` les accepte, voir [Chat collé à droite des pages](./CHAT_LATERAL.fr.md)).
- Le formulaire (bouton Google, email ou téléphone, mot de passe) est posé directement sur le fond de la page. Il n'y a plus de carte avec bordure et ombre, plus de logo ni de nom « Classinus » au-dessus, et les espaces sont resserrés pour que la page tienne sur un écran sans défiler. Le squelette de chargement suit la même mise en page.
- Le titre est un message de bienvenue au lieu de « Créer un compte » ou « Se connecter » : « Bienvenue sur Classinus » à l'inscription et « Bon retour sur Classinus » à la connexion (versions anglaises dans `lib/i18n/interface.ts`).
- Le chat reste ouvert quand on arrive sur ces pages depuis le chat plein écran. Chaque point d'entrée appelle `useGarderLeChatOuvert` (voir `lib/useGarderLeChatOuvert.ts`) juste avant de naviguer, comme le font les sections de la barre latérale : le bouton « Se connecter » de la barre latérale et de la palette de commandes, les boutons « Se connecter » et « Créer un compte » de l'écran d'accueil (`BoutonsCompteVisiteur`), et le bouton « Se connecter » du bandeau d'erreur du chat (`BandeauErreurReponse`).
- La fenêtre « Compte requis » (`CompteRequisModal`) est inchangée.

## Où vit le code

- `app/(app)/inscription/page.tsx` et `app/(app)/connexion/page.tsx` : les deux pages, sans leur propre cadre plein écran (la coquille de l'appli gère déjà les zones sûres du téléphone).
- `app/(app)/layout.tsx` : commentaire mis à jour, les deux pages sont maintenant dans le groupe.
- `components/AppSidebar.tsx`, `components/PaletteCommandes.tsx`, `components/BoutonsCompteVisiteur.tsx`, `components/chat/BandeauErreurReponse.tsx` : les points d'entrée qui gardent le chat ouvert.

## Points à surveiller

- Les autres écrans encore hors de la coquille : conditions, droit d'auteur, consentement OAuth, réinitialisation du mot de passe.
- Sur téléphone ou dans une fenêtre de moins de 768 px, la navigation ne change pas (le chat n'y est pas collé).
