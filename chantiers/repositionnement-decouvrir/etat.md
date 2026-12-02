# Chantier : repositionnement des pages Découvrir (28/11/2026)

Objectif de Bourama : Classinus se présente comme le moyen d'accéder aux grands modèles d'IA en Afrique, avec les outils. Plus d'impression d'assistant d'étude ni d'outil de productivité.

## Fait (poussé sur staging puis sur main le 28/11)
- 11 titres de pages Découvrir reformulés, tous à 70 caractères ou moins (les 8 trop longs de l'audit SEO, plus bureau, programme et un titre éducatif).
- Descriptions des pages Bibliothèque et Bibliothèque personnelle réécrites.
- Textes visibles sans vocabulaire d'école : bibliothèque, session, mémoire, skills, Bureau, audit, programme, signalements, usages (« Réviser et étudier » devient « Fiches, QCM et animations »).
- Traductions anglaises mises à jour avec les nouveaux textes (clés et valeurs).
- Règle gardée : les mots « enseignants » restent seulement là où ils décrivent qui a accès à un outil du Bureau.

## Décisions
- Les adresses des pages ne changent pas (ex. /decouvrir/usages/etudier), pour ne pas casser ce que Google a déjà indexé.
- « Apprendre à coder » et la page d'étude restent, reformulées comme un usage parmi d'autres.

## Pas encore fait
- Images sans texte alternatif (27 pages signalées, liste des URL non disponible).
- Backend : mots « étudiant/élève » remplacés par « utilisateur » dans les consignes de l'IA (staging, voir le chantier du même nom dans classinus-backend). Les modes Professeur, Tuteur, Examinateur restent : ce sont des fonctions au choix de l'utilisateur.
- Nom du projet « clovis-frontend » dans la configuration (le README est déjà neutre). Renommer touche les fichiers de verrouillage : à faire seulement si Bourama le veut.
- Textes de l'application hors pages Découvrir (ex. « signalements de tes élèves » dans les écrans du Bureau, noms de boutons « fiche de révision » dans le chat).
- Vérifier en production après passage de staging vers main (adresse et titres vus par Google).

- Sur main, les pages Bibliothèque gardent leur texte déjà nettoyé qui y était (plus récent que celui de staging) ; seul le titre de la bibliothèque personnelle a été raccourci.

## Mise à jour du 02/12/2026 (Découvrir et llms.txt remis à jour, poussé sur main)
- Constat : Découvrir, llms.txt et le plan du site décrivaient encore le Bureau, la Concentration et les Dossiers du téléphone (masqués dans l'appli depuis le 28/11), et ignoraient Higgsfield.
- Les listes de cartes et de questions ont maintenant une clé `masquePar` qui suit lib/sectionsMasquees.ts : une partie masquée disparaît de Découvrir, de llms.txt, du plan du site et des fiches pour Google, et revient toute seule si le masquage est levé.
- Les pages /decouvrir des parties masquées (bureau sauf l'éditeur, concentration, dossiers du téléphone) renvoient vers /decouvrir via lib/renvoyerSiMasquee.ts. Les pages ne sont pas supprimées.
- Nouvelle page /decouvrir/higgsfield et sa carte. Chaque section de la page /decouvrir a maintenant une icône.
- Textes mis à jour (résumé de Classinus, questions générales, usages) : plus de Bureau enseignant ni de concentration, Perso et Communauté décrits, Higgsfield ajouté. Traductions anglaises ajoutées dans lib/i18n/positionnementDecouvrir.ts.
- Pas fait volontairement : la page profil public n'est que sur staging (pas en production), donc pas présentée dans Découvrir. À ajouter quand elle passera sur main. Le texte « Bureau Classinus » du bouton retour de la page éditeur reste tel quel.

## Mise à jour du 02/12/2026 (suite) : profils publics ajoutés
- Les profils publics étant passés sur main (production), ajout de la page /decouvrir/profil, de sa carte (icône personne) et d'une ligne dans les fonctions du résumé, donc aussi dans llms.txt et le plan du site. Traductions anglaises ajoutées.
- Ce qui reste du chantier Découvrir : rien d'obligatoire. Le texte « Bureau Classinus » du bouton retour de la page éditeur reste tel quel.
