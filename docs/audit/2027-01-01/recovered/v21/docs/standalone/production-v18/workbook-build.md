# Préparation de la Bible V18

La chaîne V18 est préparée pour ajouter Production V18 et Cibles V18 à la Bible V17 publiée. Les quantités de nouvelles livraisons restent inconnues. Aucun registre de production V18 ni classeur final V18 n’a été créé pendant cette préparation.

## Source figée et structure attendue

| Élément | Valeur |
| --- | --- |
| Source | docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx |
| Commit publié | 2e85507976a3448e0e881f6eaa7678f7015705f7 |
| Taille | 809 356 octets |
| SHA-256 | d7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff |
| Structure historique | 72 feuilles, 81 tableaux natifs |
| Ajouts prévus | Production V18 et Cibles V18 |
| Structure finale attendue | 74 feuilles, 83 tableaux, si les deux tableaux prévus restent le périmètre retenu |

Les nouvelles cellules, styles, tableaux et formules sont créés avec Artifact Tool dans le runtime primaire. Le packer OOXML existant ajoute ces seules parties au classeur historique. Les feuilles et tableaux V17 ne sont pas réécrits. Les archives, six feuilles d’extensions comprises, restent dans le classeur.

Le constructeur refuse une source dont l’empreinte a changé. Son commit de référence est aussi figé. Le répertoire de travail par défaut est hors dépôt, sous /workspace/scratch/3ca8c3f75b61/workbook-work-v18 ; il n’utilise pas /tmp.

## Entrée à fournir après production réelle

Le futur fichier delivery-register.json reprend le schéma de la V17 avec edition V18 et le commit ci-dessus. Il doit décrire des fichiers réellement retenus, leurs références, les limites constatées et les résultats des contrôles exécutés. Aucun nombre de dessin n’est codé en dur dans le constructeur.

Les sections suivantes sont nécessaires :

- baseline : copie exacte des cumulativeCounts du registre V17.
- assets : chaque dessin accepté avec ID, nom, category, kind, frameCoverage, master PNG, export WebP, leurs SHA-256, références, revue visuelle et drapeau pixelExactExport.
- counts et cumulativeCounts : quantités réellement réconciliées. Les fichiers PNG, WebP et éventuelles miniatures sont recomptés depuis les livraisons.
- remaining, candidateStates, variantStates et, si nécessaire, stageReconciliation : état courant et héritage documenté. Les listes noRetryTargetIds historiques doivent être conservées.
- qa : résultats techniques et navigateur, portée, rapports associés et limites. Les anciens contrôles ne valident pas implicitement de nouvelles images.
- fidelityOneToOneCertified : false.

### Deltas explicites

La V18 peut mélanger plusieurs sortes de dessins statiques. L’hypothèse V17 « un dessin livré = un nouvel accessoire de galerie » a été retirée.

Chaque livraison doit avoir deux booléens explicites :

| Champ | Rôle |
| --- | --- |
| addsStandaloneBase | Indique une première base autonome entière d’une identité de production. |
| addsReserveGalleryEntry | Indique une nouvelle fiche réellement ajoutée à la galerie de réserve. |

counts.newReserveGalleryEntries doit être égal au nombre de drapeaux addsReserveGalleryEntry à true. Le cumul de galerie démarre à 149. Un costume sélectionnable, un décor actif ou une révision ne doit pas être compté en galerie par déduction.

Pour chaque addsStandaloneBase à true, le constructeur exige une category parmi character_base, support_base ou enemy_base, frameCoverage full_body, sourceIdentityId, productionIdentityId et newlyCoveredCatalogueIds. Les identités canoniques ne peuvent pas être comptées deux fois et les IDs couverts sont réconciliés séparément des alias. Un portrait, une archive narrative, un accessoire ou une incarnation supplémentaire ne ferme pas une lacune de base entière.

Les champs counts.newAnimationCycles et counts.newPlayableKits doivent rester à zéro pour cette continuation statique. Les nouvelles bases éventuelles sont réservées ; le nombre de combattants actifs reste inchangé. Les autres cumuls sont ceux du registre réel, pas des prévisions.

Les refus historiques restent des contraintes. Le constructeur vérifie la présence des IDs du registre consolidé V17 dans le registre V18. Cette vérification de conservation ne rend pas la liste exhaustive : l’inventaire signale aussi VAR-010, incarnation rachetée de Sir Pentious, explicitement refusée dans sa qualification V7 du plan.

## Commandes

Depuis la racine du dépôt, avec les runtimes primaires :

    task_work_dir=/workspace/scratch/3ca8c3f75b61/workbook-work-v18
    task_output_dir=/workspace/scratch/3ca8c3f75b61/outputs/infernal-v18

Inspection de la source, déjà exécutée pendant la préparation :

    "$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-v18/build-bible-v18.mjs --inspect-baseline --work-dir "$task_work_dir" --output-dir "$task_output_dir"

Régénération de l’inventaire documentaire depuis les sources présentes :

    "$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-v18/workbook-inventory.mjs

Quand un registre V18 avec de vrais fichiers existe, validation sans export :

    "$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-v18/build-bible-v18.mjs --validate --baseline-commit 2e85507976a3448e0e881f6eaa7678f7015705f7

Après finalisation des preuves techniques et navigateur, export puis contrôle indépendant :

    "$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-v18/build-bible-v18.mjs --final --work-dir "$task_work_dir" --output-dir "$task_output_dir" --baseline-commit 2e85507976a3448e0e881f6eaa7678f7015705f7
    "$CODEX_PRIMARY_RUNTIME_PYTHON" docs/standalone/production-v18/workbook-ooxml-check.py --output-copy "$task_output_dir/INFERNAL_VERSUS_BIBLE_V18.xlsx"
    "$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-v18/build-bible-v18.mjs --render-final --work-dir "$task_work_dir" --output-dir "$task_output_dir"

Les modes --final et --render-final exigent status final_production_register, qa.status passed, qa.inGameChecked true et inGameChecked true pour chaque dessin. Sur demande du coordinateur, --prepare accepte désormais un registre provisoire avec de vrais fichiers déjà acceptés pour l'art : il produit uniquement le classeur des ajouts dans le répertoire de travail, avec les états QA provisoires conservés. Il ne réécrit pas l'historique, ne crée pas de Bible finale et ne remplace pas le classeur publié.

Les cibles conservent les champs notes/scope et status/state du registre. Les références d'une variante sont reprises de sa ligne, de l'asset accepté correspondant ou de son refus documenté, sans afficher le corps HTML ni les métadonnées commerciales des sources.

## Contrôles à réaliser lors du futur export

Le constructeur recalculera les six formules de synthèse, effectuera des changements temporaires d’entrées suivis de recalcul et restauration, puis comparera les en-têtes et valeurs de tous les nouveaux tableaux après réimport. Il produira des vues de la synthèse, de chaque tranche de livraisons et de chaque tranche des cibles.

Le vérificateur OOXML contrôlera les 72 feuilles et 81 tableaux historiques octet pour octet, ainsi que l’ordre des feuilles, noms définis et préfixes des styles et chaînes partagés. Les 74 feuilles et 83 tableaux finaux, les caches de formules et les copies de sortie seront comparés au registre.

Le rendu final utilisera un nouveau processus et comparera des vues représentatives du classeur complet à celles des ajouts. Toutes les vues devront ensuite être réellement ouvertes et inspectées avant de déclarer la revue visuelle réussie. Les rapports ne doivent pas être marqués passed par anticipation.

Microsoft Excel natif n’est pas utilisé par cette chaîne. Le calcul et le rendu dans Excel natif ne pourront donc pas être revendiqués sans une exécution distincte.

## Préparation réellement vérifiée

L’empreinte, la taille et la structure de la V17 ont été contrôlées. Artifact Tool a importé cette source et rendu Production V17!A1:E26 ; cette image a été ouverte et inspectée. La synthèse et ses longues notes de QA sont lisibles sans texte coupé. La syntaxe du constructeur JavaScript et du vérificateur Python a été vérifiée.

Ces vérifications portent sur la source et le code préparatoire. Les formules, exports et rendus V18 n’ont pas encore été exécutés en l’absence de registre réel. Le détail figure dans workbook-preparation.json.

## Inventaire des manquants

workbook-coverage-inventory.json conserve les lignes, raisons, sources et empreintes ; workbook-coverage-inventory.md en présente la lecture synthétique. Le registre courant V17 compte 94 IDs sans base, soit 93 identités après alias. Les notes historiques mentionnant encore 100 / 99 restent identifiées comme anciennes.

Les fiches de variantes, les références techniques, les lieux partiellement couverts, les refus et les lacunes de personnages se recoupent. Ils ne sont pas additionnés en un total de dessins manquants. Les statuts Partiel peuvent décrire un dessin statique déjà livré dont l’animation ou la transition reste absente ; ces travaux d’animation restent hors de la V18 statique.
