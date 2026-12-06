# Lecteurs propres à Classinus (trois phases)

- **Statut** : phase 1 faite sur la branche, à revoir à l'écran par Bourama avant fusion
- **Dernière mise à jour** : 2026-12-06
- **Dépôts concernés** : classinus-frontend
- **Branche(s)** : `feat/lecteurs-propres`

## Le but, en langage clair
Bourama veut que tous les lecteurs et aperçus de Classinus soient à Classinus, en trois phases : (1) remplacer ceux d'autres entreprises ou du navigateur, avec des boutons pour ouvrir le fichier dans l'application d'origine (par exemple « Ouvrir avec PowerPoint » avec le logo) ; (2) donner un aperçu aux formats qui n'en ont pas ; (3) corriger ceux qui sont cassés. Les boutons doivent être jolis et propres à Classinus, pas génériques. Le lecteur YouTube et le lecteur PDF ne sont pas touchés.

## Ce qui est déjà fait
- Phase 1 : aperçus Word, Excel, PowerPoint dessinés par Classinus, lecteurs audio et vidéo à Classinus, bouton « Ouvrir avec » avec logo. Détail : `docs/LECTEURS_PROPRES.md`.
- Vérifié sur des fichiers d'essai dans un navigateur de test : rendu des trois aperçus, lecture, barre, vitesse, muet, téléphone.

## Ce qui reste à faire
- Phase 1 : les anciens `.doc`, `.xls`, `.ppt` passent encore par le lecteur de Microsoft (`ApercuOfficeAncien.tsx`), faute de conversion serveur. Les lecteurs vidéo des résultats Higgsfield (`GenererMarketingStudio.tsx`, `CarteGenerationHiggsfield.tsx`) et l'éditeur vidéo (`EditeurVideoContextuel.tsx`) gardent leurs contrôles natifs.
- Phase 2 : aperçus pour OpenDocument, RTF, archives, ZIP de projets, 3D, LaTeX, CSV en tableau.
- Phase 3 : corriger DjVu, HEIC, TIFF, AVIF, MKV, MOV, 3gp.

## Décisions prises par Bourama
- « Go pour la phase 1, nouvelle branche », lecteur YouTube et PDF intouchables.

## Points ouverts
- Anciens formats Word, Excel, PowerPoint : conversion côté serveur, ou garder le lecteur de Microsoft pour eux seuls.
- Lecteurs vidéo de Higgsfield : les passer aussi au lecteur de Classinus ?

## Pour l'IA qui reprend ce chantier
Relire `docs/LECTEURS_PROPRES.md` puis le code de `components/lecteurs/`. Vérifier l'état réel de la branche avant d'agir.
