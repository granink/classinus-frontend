# Inscription et connexion en pages, plus un panneau

[English version](CONNEXION_EN_PAGE.md) · [Français]

Demande du 29 novembre 2026. Quand une action demande un compte, Classinus n'ouvre plus une petite fenêtre « Compte requis » par-dessus la page. Il ouvre la vraie page d'inscription, dans l'appli, avec la barre latérale et le chat collé à droite comme sur toutes les autres pages.

## Comportement

- `CompteRequisModal` (`components/CompteRequisModal.tsx`) ne dessine plus rien. Quand il apparaît, il envoie vers `/inscription?retour=<page actuelle>` et appelle tout de suite `onFerme`, pour que l'état « compte requis » de l'appelant repasse à faux. Les 30 appelants environ gardent leur code.
- `/inscription` reste la page par défaut, comme décidé avant : le formulaire par défaut est la création de compte. Un lien sur la page mène à `/connexion` (« Déjà un compte ? Se connecter »), et `/connexion` a le lien inverse.
- Les pages `/inscription` et `/connexion` gardent la même adresse mais vivent maintenant dans le groupe de routes `(app)` (`app/(app)/inscription/page.tsx`, `app/(app)/connexion/page.tsx`). Elles s'affichent donc dans la coquille de l'appli : barre latérale, en-tête de page, et chat collé à droite (`pageAccepteChatLateral` les accepte, voir [Chat collé à droite des pages](./CHAT_LATERAL.fr.md)).
- Retour : une fois le compte créé ou la connexion faite, l'appli revient à la page où le compte était demandé (paramètre `retour`, chemins internes uniquement, voir `lib/cheminRetour.ts`). Sans `retour`, elle va sur `/`. Le bouton Google reçoit aussi le chemin de retour.
- Si la personne est déjà sur `/inscription` ou `/connexion`, rien ne s'ouvre (pas de boucle).
- Le texte « Crée un compte pour continuer. » de l'ancienne fenêtre ne s'affiche plus. Les propriétés `texte` et `zIndex` de `CompteRequisModal` sont gardées seulement pour ne pas changer les appelants.

## Où vit le code

- `components/CompteRequisModal.tsx` : la redirection.
- `lib/cheminRetour.ts` : `cheminRetourSur` (contrôle du chemin interne) et `adresseAvecRetour` (adresse d'une page avec son chemin de retour).
- `app/(app)/inscription/page.tsx` et `app/(app)/connexion/page.tsx` : les deux pages, sans leur propre cadre plein écran (la coquille de l'appli gère déjà les zones sûres du téléphone).
- `app/(app)/layout.tsx` : commentaire mis à jour, `/connexion` et `/inscription` sont maintenant dans le groupe.

## Points à surveiller

- Un invité qui atteint la limite de messages invité dans la page du chat plein écran va sur `/inscription` puis revient sur `/chat`. La conversation invité peut ne pas être conservée, à vérifier sur un vrai appareil.
- Les autres écrans encore hors de la coquille : conditions, droit d'auteur, consentement OAuth, réinitialisation du mot de passe.
