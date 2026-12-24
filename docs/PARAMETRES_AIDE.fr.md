# Paramètres : Aide, À propos et Signaler un problème

[English version](PARAMETRES_AIDE.md) · [Français]

Organisation des écrans Aide (`/parametres/aide`) et À propos (`/parametres/a-propos`), modifiée le 21 décembre 2026 (audit des Paramètres, lot D).

## Aide : une porte d'entrée

L'écran n'est plus une liste de rubriques écrites dans le code. Il compte quatre lignes, dans le style de l'accueil des Paramètres (lignes à nu, trait après l'icône) :

| Ligne | Destination |
| --- | --- |
| Documentation | `/documentation` (articles écrits depuis `/admin/blog`) |
| Quoi de neuf | `/news` |
| Poser une question à Classinus | le chat |
| Signaler un problème | fenêtre `components/SignalerProblemeModale.tsx` (comptes seulement) |

Les textes des rubriques restent dans `lib/aideSections.tsx`, car les bulles « i » les utilisent. Le lien « En savoir plus » d'une bulle mène à la documentation quand la rubrique a une page (`lienDecouvrir`). Sinon il mène à `/parametres/aide?aide=<id>`, et l'écran affiche alors le texte de cette rubrique en tête. Rubriques concernées aujourd'hui : accessibilité, audit et corrections, diffuser, écrire une matière, rappels, connecter Claude. Quand elles auront une page de documentation, renseigner `lienDecouvrir` suffit.

## Signaler un problème

- Le message part vers `POST /api/signalements` avec le type `probleme_application` (`signalerProbleme` dans `lib/api.ts`). Longueur maximale : 4000 caractères, la même côté serveur (`LONGUEUR_MAX_PROBLEME`).
- Le nom et l'e-mail viennent du compte, côté serveur, jamais du formulaire. Pas de déclaration sur l'honneur. Sans compte, le serveur répond 401.
- Il arrive dans l'écran admin des signalements (`components/EspaceAdminSignalements.tsx`), avec l'étiquette « Problème ». Il se marque « traité » (action `traite`), jamais « retiré ».
- Aucune migration : la table `signalements_bibliotheque` n'a pas de contrainte sur `type_signalement`.

## À propos

- Les pages légales (CGU, droit d'auteur, confidentialité) sont de vrais liens.
- L'étoile et les commentaires de Classinus ne sont plus sur cet écran.
- La ligne « Version de l'appli » vient de `lib/versionInstallee.ts`. Elle n'apparaît que sur téléphone et PC, et reste absente sur le web ou si la version est illisible.

## Traductions

Chaque texte visible a sa version anglaise dans `lib/i18n/interface.ts` (« Version de l'appli : X » est une expression régulière en fin de fichier).
