# Ce qui est fait dans l'interface

[English version](FAIT.md) · **Version française**

[Retour au chantier](README.fr.md)

## L'interrupteur unique

`lib/sectionsMasquees.ts` contient `MASQUAGE` (`bureau`, `codes`, `concentration`, `telephone`, `accessibilite`, `rappels`, tous à `true`). Passer une valeur à `false` réaffiche la partie. La même liste porte les renvois des anciennes adresses, appliqués par `components/GardeSectionsMasquees.tsx` (branché dans `components/AppShell.tsx`).

| Ancienne adresse | Renvoi |
| --- | --- |
| `/bibliotheque` | `/bibliotheque/perso` (toujours) |
| `/bureau` | `/bureau/editeur` |
| Autres pages de `/bureau`, `/etablissements`, `/signalements`, `/controle-session`, `/rappels` | `/` |
| `/bibliotheque/telephone` | `/bibliotheque/perso` |
| `/parametres/capacites-telephone`, `/parametres/accessibilite` | `/parametres` |

Les renommages (Perso, Documents, Skills, Mémoire, Appli MCP) ne dépendent pas de l'interrupteur.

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
