# Parcours de démarrage

[English version](PARCOURS_DEMARRAGE.md) · [Français]

Après l'inscription, la personne est guidée dans un court parcours pour que Classinus la connaisse un peu et suive ses règles et son style dès le premier message. Chaque étape se saute, et tout se modifie ensuite.

## Les étapes

Une question par écran, une barre de progression, et quatre sorties sur chaque écran : **Continuer**, **Passer**, **Retour** et **Plus tard** (quitte tout le parcours).

1. **Prénom.** Proposé d'après le nom du compte. Écrit dans le fichier de mémoire `vous/Profil` ; le prénom est aussi placé dans son résumé d'une ligne, la seule partie de la mémoire que le modèle reçoit toujours.
2. **Ce que la personne veut faire** (plusieurs choix et un champ libre). Écrit dans `vous/Profil`.
3. **Style.** Tutoiement ou vouvoiement (en français seulement), ton, longueur des réponses. L'adresse et le ton deviennent des éléments **Style** de la Configuration ; la longueur règle le mode de réponse existant (Courtes, Équilibrées, Détaillées).
4. **Règles.** Quatre règles d'exemple à choisir et un champ libre. Elles deviennent des éléments **Règle** de la Configuration.
5. **Import depuis une autre IA** (facultatif, composant existant `ImportDepuisAutreIA`).
6. **Écran de fin.** Ce qui est enregistré et ce qui a été passé, puis « Commencer à discuter » ouvre une nouvelle conversation avec un premier message prérempli d'après le premier usage choisi.

Chaque étape est enregistrée dès Continuer : quitter au milieu ne perd rien. Revenir en arrière puis continuer ne crée jamais de doublon : les éléments de Style sont retrouvés par leur nom et mis à jour, les Règles déjà présentes ne sont pas rajoutées.

## Ce que reçoit le modèle

Aucun nouveau mécanisme de prompt : les Règles et les Styles de la Configuration sont déjà donnés au modèle à chaque message, et le résumé de la mémoire est déjà injecté. La consigne mémoire du chat demande maintenant aussi au modèle d'appeler la personne par le prénom lu dans le résumé de `vous/Profil` (`core/memoire_eleve.py` côté serveur).

## Où il démarre

- Un compte neuf va sur `/demarrage` juste après l'inscription.
- Les autres comptes (anciens, ou créés avec Google) voient une petite invitation en haut du chat : jamais vu, laissé en route, ou étapes passées. « Pas maintenant » la masque jusqu'à la prochaine session.
- La page `/demarrage` s'ouvre à tout moment pour refaire ou finir le parcours. Elle est réservée aux comptes.

## État

L'état est gardé sur le compte (`profiles.parcours_demarrage`, JSON : `etat` `en_cours`, `termine` ou `reporte`, `etape`, `passees`), lu une fois avec `/moi/statut` (`lib/contexteStatutUtilisateur.tsx`) et écrit avec `PATCH /api/profiles/me`. Il suit la personne sur tous ses appareils. `null` veut dire que le parcours n'a jamais été vu.

## Code

- Écrans : `components/parcours/` (conteneur `ParcoursDemarrage.tsx`, un fichier par type d'étape, `InvitationParcours.tsx` pour l'invitation).
- Logique et appels : `lib/parcoursDemarrage.ts`. Textes français et anglais : `lib/i18n/textesParcours.ts`.
- Serveur : `api/parcours_demarrage.py` (`POST /api/parcours-demarrage/profil`), `core/parcours_demarrage.py`, migration `2026_12_17_profiles_parcours_demarrage.sql`.
