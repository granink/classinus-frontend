# Mode pédagogique

- **Statut** : fusionné dans main le 03/12, correctif de la barre de saisie poussé dans main le 03/12, à vérifier en ligne
- **Dernière mise à jour** : 2026-12-03
- **Dépôts concernés** : classinus-backend, classinus-frontend, Supabase (Staging et production)
- **Branche(s)** : `mode-pedagogique` dans les deux dépôts, `main` intacte

## Le but, en langage clair
Un bouton « Mode pédagogique » dans Paramètres > Préférences, visible par tout le monde. Quand une personne l'active, elle retrouve le Bureau, les écrans de codes, les rubriques d'aide liées, les modes pédagogiques du chat et le réglage « Je suis prof ». Le réglage ne concerne que son propre compte.

## Ce qui est déjà fait
- Supabase : colonne `mode_pedagogique_actif` (éteinte par défaut) sur le profil, présente sur Staging et en production.
- Serveur : routes, outils de l'IA, consignes, bibliothèque reçue par code, fiches de connaissance, guide et audit hebdomadaire suivent le réglage de la personne.
- Interface : bouton, réaffichage du menu Bureau, des codes, de l'aide, des modes du chat et du réglage « Je suis prof ».
- 03/12 : vérification des types de l'interface sans erreur, textes anglais du bouton, de ses messages et des réglages « Je suis prof » ajoutés, tests serveur concernés tous réussis (192).

## Correctif 03/12 : lignes du chat qui ne s'affichaient pas
Cause : la refonte de la barre de saisie du 29/11 avait retiré le bouton « Réglages » (qui portait Mode pédagogique, Modes ressources, Code enseignant) et n'avait gardé que l'Effort. Le réglage rouvrait bien ces lignes, mais plus rien ne les affichait dans la barre.
Correction : `BoutonReglages` reçoit l'option `seulementModes`. Dans la barre (PC et mobile), un bouton « Mode pédagogique » apparaît à gauche de l'Effort, seulement si le réglage est allumé et qu'au moins une ligne est disponible. Il ne montre que les trois lignes de mode. Le modèle, la longueur et l'effort ne reviennent pas. Le canal en direct garde son bouton Réglages complet.

## Ce qui reste à faire
- Vérifier que le bouton « Mode pédagogique » apparaît bien dans la barre de saisie (PC et mobile).
- Vérification en conditions réelles après mise en ligne : activer le bouton, recharger la page, le désactiver.

## Décisions prises par Bourama
- Le bouton est visible par tout le monde, le réglage est personnel.
- Aucun blocage du chat d'un mineur sans code, même bouton activé (volontaire).

## Points ouverts
- Les pages publiques `/decouvrir`, le plan du site, `llms.txt` et le serveur MCP public restent masqués pour tous, et les index d'outils de l'IA gardent leur description actuelle : à confirmer si c'est voulu.
- Les lignes « Mode pédagogique » et « Modes ressources » du réglage du chat sont maintenant cachées tant que le bouton est éteint (elles étaient visibles alors que le serveur refusait déjà leurs routes) : à valider.

## Pour l'IA qui reprend ce chantier
Re-synchroniser les deux dépôts avant tout, puis relire `lib/sectionsMasquees.ts` et `lib/useMasquage.ts` (interface) et `core/fonctions_desactivees.py` (serveur).
