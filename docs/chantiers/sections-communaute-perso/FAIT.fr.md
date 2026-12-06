# Ce qui est fait dans l'interface

[English version](FAIT.md) · **Version française**

[Retour au chantier](README.fr.md)

## L'interrupteur unique

`lib/sectionsMasquees.ts` contient `MASQUAGE` (`bureau`, `codes`, `concentration`, `telephone`, `accessibilite`, `rappels`, tous à `true`). Passer une valeur à `false` réaffiche la partie. La même liste porte les renvois des anciennes adresses, appliqués par `components/GardeSectionsMasquees.tsx` (branché dans `components/AppShell.tsx`).

| Ancienne adresse | Renvoi |
| --- | --- |
| `/bibliotheque` | `/perso/bibliotheque` (toujours) |
| `/bureau` | `/bureau/editeur` |
| Autres pages de `/bureau`, `/etablissements`, `/signalements`, `/controle-session`, `/rappels` | `/` |
| `/bibliotheque/telephone` | `/perso/bibliotheque` |
| `/parametres/capacites-telephone`, `/parametres/accessibilite` | `/parametres` |

Les renommages (Perso, Documents, Skills, Mémoire, Appli MCP) ne dépendent pas de l'interrupteur.

## Nouvelles adresses (29 novembre 2026)

Demande de Bourama : les pages de la bibliothèque et des skills publics prennent les adresses de leur section.

| Page | Nouvelle adresse | Ancienne adresse (renvoie vers la nouvelle) |
| --- | --- | --- |
| Documents (bibliothèque perso) | `/perso/bibliotheque` | `/bibliotheque/perso` |
| Un fichier perso | `/perso/bibliotheque/[id]` | `/bibliotheque/perso/[id]` |
| Bibliothèque publique | `/communaute/bibliotheque` | `/bibliotheque/publique` |
| Skills publics (catalogue) | `/communaute/skills` | `/skills-publics` |

* Source unique : `lib/routesBibliotheque.ts` et `lib/routesPersonnaliser.ts` (`skillsPublics`). Les liens de partage d'un fichier perso (`ButtonPartager`) et la liste d'un dossier (`ConsultationDossierBibliothequePerso`) les utilisent maintenant au lieu d'une adresse écrite en dur.
* Renvois des anciennes adresses, paramètres (`?fichier=`, `?dossier=`, `?skill=`) gardés : `next.config.mjs` sur le site, `lib/sectionsMasquees.ts` dans les applis installées (export statique). Sans le renvoi du site, `/bibliotheque/perso` serait lu comme un fichier public d'identifiant « perso ».
* Inchangés : `/skills/[id]`, `/bibliotheque/[id]` et `/dossiers/[id]` (pages publiques partageables lues par les moteurs de recherche), `/personnaliser`, `/memoire`, `/configuration`, `/comportements`, `/applications-connectees`.
* `AndroidManifest.xml` : `/communaute` et `/perso` ajoutés, `/skills-publics` gardé pour les liens déjà partagés ; le test `tests/verifier-liens-entrants.mjs` le sait.
* `app/robots.ts` : `/perso` ajouté aux pages privées. `/communaute` n'y est pas : son catalogue est public et dans le plan du site.
* Plan du site : `/communaute/bibliotheque` et `/communaute/skills` remplacent les anciennes adresses.

## Menu et nouvelles sections

* `lib/groupesRail.ts` : Éditeur (entrée seule), Communauté, Higgsfield, Perso ; Bureau et Concentration seulement si non masqués.
* Communauté : `lib/routesCommunaute.ts`, `lib/sectionsCommunaute.tsx`, `app/(app)/communaute/page.tsx`.
* Lignes « Bientôt » : `components/SectionBientot.tsx`, prises en charge par `ListeSections`, `SectionPage` et `MenuGroupeRail`.
* Perso : `lib/sectionsPersonnaliser.tsx`.
* Mêmes entrées dans `AppSidebar` (accueil, palette de commandes, tiroir) et `BarreOngletsWeb`.
* `EspacePlus` : ligne Rappels masquée. `lib/raccourcisChat.ts` : nouveaux noms, raccourcis « Dossier du phone » et « Temps d'écran » masqués.
* La page de l'éditeur ne montre plus le groupe Bureau.

## Appli MCP

`components/connexions/EspaceConnexions.tsx` a deux sous onglets, « Applications » et « Personnalisés » (noms choisis par Claude, **à confirmer**). `lib/ongletsMcp.ts` permet d'ouvrir directement le second avec `?onglet=personnalises`, utilisé au retour d'une connexion.

## Paramètres

* Les lignes Capacités du téléphone et Accessibilité sont masquées.
* La carte de mise à jour est sur l'accueil des Paramètres (`MiseAJourCarte`, option `seulementDansLAppli`) : elle apparaît **seulement dans l'application installée sur téléphone**, pas dans le site ouvert sur téléphone (**à confirmer**).
* Dans Préférences, le réglage « Je suis prof » est masqué avec le Bureau (**à signaler à Bourama**) ; le squelette de chargement a été mis à jour.

## Codes, signalements, mineurs

* Bibliothèque : onglet « Depuis un code » et bouton « Codes » d'un dossier masqués. Les dossiers et fichiers reçus par code ne sont donc plus visibles à cet endroit.
* Skills et Configuration : onglets « Codes », action « Lier à un code », choix du destinataire et pastille masqués.
* Chat : `useModeActif` ne charge plus aucun code et ne bloque plus un mineur (la ligne « Code enseignant » disparaît avec). Le drapeau de signalement au professeur est masqué (`ChatIA`).

## Aide et présentation

* `lib/aideSections.tsx` : rubriques des parties masquées retirées de la liste ; textes « Documents », « Skills », « Mémoire » et Configuration mis à jour.
* `components/CatalogueClovis.tsx` : « Partage en un code » et « Rappels programmés » retirés.

## Adresses alignées sur les noms (29/11/2026, demande de Bourama)

* Les adresses de Perso suivent les noms affichés : `/perso`, `/perso/bibliotheque`, `/perso/skills`, `/perso/memoire`, `/perso/configuration`, `/perso/appli-mcp`. L'Éditeur est à `/editeur`. La page s'appelle « Bibliothèque » (et non « Documents »), son adresse reste `/perso/bibliotheque`.
* Les anciennes adresses (`/personnaliser`, `/comportements`, `/memoire`, `/configuration`, `/applications-connectees`, `/bibliotheque/perso`, `/bureau/editeur`) renvoient vers les nouvelles : site (`next.config.mjs`) et applis installées (`lib/sectionsMasquees.ts`).
* `/editeur` ajouté au manifeste Android (liens ouverts dans l'appli) et aux pages privées de `robots.ts`. La page d'un document personnel garde `generateStaticParams`, nécessaire à la fabrication des applis installées.
* Perso, Produits est à `/perso/produits` (ancienne adresse `/produits/mes-produits` renvoyée). Les sections masquées (Bureau, Concentration, Dossiers du téléphone) gardent leurs adresses tant qu'elles restent masquées.
* **Test des liens entrants en échec sur `main` (avant ce changement)** : le manifeste Android déclare `/bambara` (aucune page dans `app/`) et ne déclare pas `/produits`.
