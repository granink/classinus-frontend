# Chantier sections masquées, Communauté et Perso (interface)

[English version](README.md) · **Version française**

Ouvert le 28 novembre 2026 à la demande de Bourama. Branche `feature/sections-communaute-perso`, partie de `main`, dans les deux dépôts. **Le travail n'est pas terminé : ne pas fusionner dans `main` en l'état.**

| Document | Contenu |
| --- | --- |
| Cette page | La demande, les décisions et l'état |
| [Ce qui est fait](FAIT.fr.md) | Les changements déjà dans la branche |
| [Ce qui reste à faire](RESTE_A_FAIRE.fr.md) | Tout ce qui manque, avec les repères pour reprendre |

La partie serveur est décrite dans le même dossier du dépôt `classinus-backend`.

## La demande

Masquer certaines parties dans l'interface et les désactiver côté serveur, **sans supprimer de code** (la suppression coûterait trop cher). Ajouter une section « Communauté » et renommer « Personnaliser Classinus » en « Perso ».

## Décisions de Bourama

### Menu

| Écran | Entrées |
| --- | --- |
| Ordinateur | Tableau de bord, Éditeur, Communauté, Higgsfield, Perso |
| Barre du bas sur téléphone | Éditeur, Communauté, Higgsfield, Perso |

Le tiroir du chat sur téléphone, les fenêtres flottantes, le rail du chat sur ordinateur et les menus « Plus » suivent la même organisation.

### Sections

| Section | Contenu |
| --- | --- |
| Éditeur | L'éditeur de code, seul, ouvert en un clic |
| Communauté | Bibliothèque (publique), Articles (Bientôt), Produits (Bientôt), Skills (publics). Rien d'autre |
| Higgsfield | Inchangé |
| Perso | Documents (ancienne bibliothèque perso), Skills (anciennement « Mes skills »), Mémoire (anciennement « Ma mémoire »), Configuration, Appli MCP (anciennement « Applications connectées ») en deux sous onglets |

Les lignes Articles et Produits sont grisées avec l'étiquette « Bientôt » ; un appui affiche « Cette section arrive bientôt ».

### Parties masquées et désactivées

1. Bureau, sauf l'éditeur de code : audit hebdomadaire, mes codes, programme et catalogue public des programmes, entrer un code, établissements, signalements.
2. Les codes partout : onglet « Depuis un code » de la bibliothèque, onglets « Codes » des skills et de la Configuration, liaison d'un dossier ou d'un skill à un code, ligne « Code enseignant » des réglages du chat, drapeau de signalement au professeur sous les réponses.
3. Dossiers du téléphone.
4. Toute la section Concentration.
5. Capacités du téléphone et Accessibilité.
6. Rappels : l'écran **et** la capacité de l'IA à programmer des rappels.
7. Les raccourcis du chat sur téléphone « Dossier du phone » et « Temps d'écran », sans remplacement.

### Autres décisions

* Les mineurs sans code ne sont plus bloqués dans le chat.
* La carte de mise à jour de l'application s'affiche directement sur l'accueil des Paramètres, hors de toute sous section.
* Mettre à jour les raccourcis, les textes d'aide et les pages Découvrir, en français **et** en anglais.

### Conservé (hors de la demande)

* Les minuteurs du chat.
* La vision de l'écran sur Android.
* Le signalement de contenu dans la bibliothèque publique (`api/signalements`), qui est un autre système.

## État au 29 novembre 2026

| Partie | État |
| --- | --- |
| Nouveau menu, Communauté, Perso, Appli MCP | Fait |
| Masquage dans l'application (Bureau, codes, Concentration, téléphone, rappels) | Fait pour les points repérés |
| Textes d'aide et traductions anglaises | Fait |
| Branche à niveau avec `main` | Fait le 29 novembre (à revérifier avant mise en ligne) |
| Serveur | Écrit, voir `classinus-backend` |
| Pages Découvrir et référencement | **Pas fait** |
| Vérification visuelle sur téléphone et ordinateur | Faite avec un compte factice, pas encore avec un vrai compte |
| Relecture indépendante | **Pas fait** |

## Contrôles lancés le 29 novembre 2026

| Contrôle | Résultat |
| --- | --- |
| Vérification des types (`tsc --noEmit`) après la dernière fusion | Réussie |
| `npm run build` avec des réglages factices | Réussi après la dernière fusion de `main` |
| Tous les `tests/verifier-*.mjs` | 7 échecs (canal PC, montants, liens entrants, MCP personnalisés, pointage, pont Electron, UIA Windows), **les mêmes que sur `main`** |
| `tests/auditer-i18n.mjs` | Aucun texte manquant en plus de ceux de `main` |
