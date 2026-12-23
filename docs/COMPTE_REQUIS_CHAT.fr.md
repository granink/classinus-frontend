# Boutons de la barre de saisie qui demandent un compte

[English version](COMPTE_REQUIS_CHAT.md) · [Français]

Un visiteur sans compte voyait une erreur après avoir choisi un fichier, car le serveur refuse tout envoi sans compte. Maintenant, c'est le bouton lui-même qui l'explique.

- Les boutons restent visibles. Un clic ouvre la fenêtre existante `CompteRequisModal` (« Crée un compte ou connecte-toi pour ... ») avant toute autre action.
- Actions gardées : joindre un fichier, prendre une photo, dessiner, dictée vocale, mode vocal. Écrire (dans la limite des visiteurs), la recherche web, la localisation et les formules restent libres.
- Logique : `components/chat/barre/useExigerCompte.tsx`, utilisé une fois dans `BarreDeSaisie.tsx`. Il lit la session avec `useIdentifiantCompte`. Tant que la session n'est pas lue, rien n'est bloqué (le serveur reste le dernier garde). La fenêtre est dessinée dans un portail sur `document.body`, aucun parent ne peut la masquer.
- La même barre sert la page complète, le chat flottant et le panneau du bas sur téléphone : un seul changement les couvre tous.
- Le panneau « / » n'a pas besoin de garde : pour un visiteur, ses listes sont simplement vides. La connexion d'une application se fait dans la page Connexions, qui affiche déjà une invitation à créer un compte.
- Les textes sont dans `lib/i18n/interface.ts` avec leur version anglaise.

Les autres pages et boutons qui demandent un compte seront traités un par un, après le chat.

Session expirée : quand le serveur refuse le jeton, l'application ferme la session sur l'appareil après confirmation de Supabase (`lib/sessionRefusee.ts`), et les boutons ci-dessus demandent alors un compte. Les autres pages suivent la règle « Tout ce qui exige un compte doit le demander » de CLAUDE.md.
