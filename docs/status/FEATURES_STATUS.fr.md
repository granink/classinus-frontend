> [English version](./FEATURES_STATUS.md) · **Version française**

# Inventaire de disponibilité des fonctionnalités

**État du code source au 6 décembre 2026.** Ce document décrit ce qu'indique le code du dépôt. Ce n'est pas un rapport de surveillance de la production. Les identifiants d'API, les réponses réelles des fournisseurs, les variables des environnements déployés, l'état de facturation et le comportement visible en production n'ont pas été vérifiés dans cet inventaire.

## Signification des statuts

- **Masquée par défaut :** le code contient un interrupteur de fonctionnalité réglé sur `true`.
- **Disponible sous condition :** un réglage personnel peut rouvrir l'interrupteur concerné.
- **Aperçu seulement :** le catalogue peut afficher un exemple, mais l'interface ne propose pas l'action de génération.
- **Exécution réelle non vérifiée :** le code existe, mais une requête réussie en conditions réelles n'a pas été confirmée.

## Sections masquées par défaut

Source de référence : `lib/sectionsMasquees.ts`.

| Clé | État par défaut | Le mode pédagogique personnel peut-il la rouvrir ? |
|---|---|---|
| `bureau` | Masquée | Oui |
| `codes` | Masquée | Oui |
| `modes_conversation` | Masquée | Oui |
| `concentration` | Masquée | Non |
| `telephone` | Masquée | Non |
| `accessibilite` | Masquée | Non |
| `rappels` | Masquée | Non |
| `pourquoi_classinus` | Masquée | Non, interrupteur frontend uniquement |

Le réglage personnel **Mode pédagogique** ne rouvre que `bureau`, `codes` et `modes_conversation`. Le code précise que `pourquoi_classinus` est une section propre au frontend, sans interrupteur backend correspondant.

Le backend possède son propre interrupteur dans `core/fonctions_desactivees.py`. Consulter `docs/status/FEATURES_STATUS.fr.md` dans le dépôt backend pour le détail de ses routes. Ne pas considérer les interrupteurs frontend et backend comme interchangeables : chaque côté doit être vérifié séparément.

## Génération Higgsfield proposée par l'interface

Source de référence : `lib/higgsfieldGeneration.ts`, fonction `estGenerationDisponible`.

- L'action directe **Générer** est activée uniquement pour les entrées du catalogue dont le modèle est `Marketing Studio` et dont le type est `image`.
- Les entrées Genjutsu, Viral, Soul 2.0 et les vidéos Marketing Studio peuvent apparaître sous forme d'aperçus, mais cet interrupteur ne leur donne pas l'action directe de génération.
- Un aperçu visible ne prouve pas que l'effet correspondant peut être généré.
- Une action activée dans le frontend ne prouve pas que le fournisseur est configuré ni qu'une génération réelle réussira.

Le backend expose des routes Higgsfield, mais la disponibilité réelle dépend des identifiants du fournisseur, du quota du compte et de la configuration du service déployé. Ces éléments n'ont pas été vérifiés ici. Cet inventaire ne remplace pas un journal de développement ; il décrit uniquement les interrupteurs du code source et les limites de vérification indiquées ci-dessus.

## Distinction de nommage : ancien Programme et notions liées à un code

L'ancienne implémentation Programme est isolée dans le dossier `_desactive_programme/` du backend et signalée comme du code qui ne doit jamais être réutilisé.

Ce système historique est distinct du système ultérieur de notions rattachées à un code de partage. Les sources frontend et backend contiennent un flux séparé `notions` lié à un code. Le backend enregistre les routes `/api/notions` et `/api/programmes-catalogue-public` derrière l'interrupteur `bureau`. Les modules métier correspondants précisent qu'ils ne réutilisent ni les anciennes tables ni l'ancien code Programme.

Par conséquent :
- Ne pas affirmer que l'ancien système Programme classe/matière/chapitre est actif.
- Ne pas affirmer que tout code dont le nom contient `programme` est du code mort.
- Les routes de notions liées à un code et de catalogue public sont masquées par défaut avec le Bureau et peuvent être rouvertes lorsque le mode pédagogique personnel rouvre cet interrupteur.

## Limites de vérification

Cet inventaire vérifie uniquement les interrupteurs dans le code source et l'enregistrement des routes. Il ne certifie pas le déploiement en production, les comptes externes, les clés API, les quotas, la réussite d'une génération, la distribution sur les stores ou l'état des migrations de base de données. Ces points nécessitent des vérifications réelles distinctes.
