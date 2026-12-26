# Mes créations (Perso)

[English version](MES_CREATIONS.md) · [Français]

Ajouté à la demande de Bourama (code écrit le 6 décembre 2026, mis dans main le 10 décembre 2026). Une section de Perso, **Mes créations**, range tout ce que l'IA a créé dans les conversations de la personne : les animations (blocs ```animation, le lecteur vidéo) et les fiches de révision (blocs ```fiche).

## Décisions

- **Une seule section, deux onglets** (Animations, Fiches), avec le même composant `OngletsSegment` que les onglets de Configuration.
- **Rangement automatique.** Rien à enregistrer : chaque création apparaît toute seule.
- **Les anciennes créations sont retrouvées aussi**, car elles sont déjà dans l'historique des conversations.
- **Une création disparaît avec sa conversation.** Il n'y a pas de seconde copie : supprimer une conversation supprime ses créations. C'est un choix voulu.
- **L'adresse reprend le nom affiché** : `/perso/mes-creations`. Le 10 décembre 2026, Bourama a choisi de la mettre dans Perso plutôt que de remettre la Bibliothèque au menu (la Bibliothèque a été répartie le 28 novembre entre Perso et Communauté).
- Quand une réponse a été refaite, seule la version affichée dans le chat est listée (décision du 10 décembre 2026), pour éviter les doublons. Le serveur applique la même règle que le chat (`core/versions_affichees.py` dans classinus-backend, qui reprend `construireMessagesDepuisHistorique` dans `components/chat/BulleMessage.tsx`).

## Fonctionnement

- Serveur : `GET /api/creations?type=animation|fiche&page=N` (`api/creations.py` dans classinus-backend). Il lit `historique_conversations` (messages de l'IA contenant le bloc), extrait les blocs complets avec une expression régulière et les renvoie de la plus récente à la plus ancienne, 12 messages par page. Les messages dont la version n'est pas celle affichée sont écartés : une page peut donc revenir vide alors qu'il en reste, et le site continue alors de charger des pages (jusqu'à 10 d'affilée) jusqu'à trouver une création ou la fin. Un bloc jamais refermé (réponse interrompue) est ignoré. Aucune nouvelle table : rien à ajouter à la suppression de compte (`core/purge_compte.py`) ni à l'export des données.
- Site : `components/creations/` (`EspaceMesCreations.tsx` pour les onglets, `ListeCreations.tsx` pour le chargement et les états vide et erreur, `CarteCreation.tsx` pour une création). Chaque création passe par le même rendu que les réponses du chat (`RenduMarkdownAutonome`), donc une animation garde son téléchargement en vidéo. Le lecteur n'est monté que lorsque la carte approche de l'écran, et la page suivante se charge quand le bas de la liste devient visible.
- Textes : `lib/i18n/textesCreations.ts` (français et anglais). Le nom de la section, la bulle d'aide et l'adresse sont dans `lib/sectionsBibliotheque.tsx`, `lib/routesPersonnaliser.ts`, `lib/aideSections.tsx`, `app/(app)/perso/mes-creations/page.tsx` et le dictionnaire `lib/i18n/interface.ts`.

## Changement lié : animations et sous-titres

Dans le même travail, les consignes données à l'IA (`core/profils_agents.py` dans classinus-backend) ont été réécrites :

- L'IA choisit seule entre le lecteur d'animation et un widget interactif, selon ce qui doit être animé et ce que la personne cherche à comprendre ou à faire. Si la personne nomme clairement l'un des deux, elle suit ce choix.
- Elle écrit toujours un sous-titre court par partie, sauf si la personne demande de ne pas en mettre, et ne compte jamais sur le texte écrit sous l'animation dans le chat : la vidéo doit se comprendre seule.
- Dans la vidéo 16:9 téléchargée, les sous-titres sont maintenant affichés dans une bande en bas (`components/chat/animation/styleRenduVideo.ts`). Sans sous-titres, la scène occupe toute l'image comme avant. La limite de 2 minutes par vidéo ne change pas.

## Mise à jour du 26 décembre 2026

La section Perso n'existe plus. Créations est une section de la Bibliothèque et contient aussi les produits (`/perso/mes-creations?onglet=produits`). Skills, Configuration, Mémoire et Plugins (ancien « Appli MCP ») sont dans les Paramètres, sous « Personnaliser » ; leurs adresses `/perso/...` ouvrent la fenêtre des Paramètres. La version PC ou téléphone dépend de l'appareil (`lib/versionPc.ts`) : un ordinateur garde la version PC même dans une petite fenêtre.
