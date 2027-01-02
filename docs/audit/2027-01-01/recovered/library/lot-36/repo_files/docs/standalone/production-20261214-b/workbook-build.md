# Bible de production du 14 décembre 2026

Le constructeur `build-bible-20261214-b.mjs` ajoute quatre feuilles à la Bible V17 : `Lots 2026-12-14`, `Livraisons 2026-12-14`, `Accès et sélection` et `Roster en combat`. Les deux premières rapprochent les quinze dessins du premier lot et les dessins acceptés de la continuation B, sans compter les essais remplacés. Les deux dernières reprennent les données courantes du générateur COMBAT ; son script historique reste inchangé.

## Source conservée

La source est `docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx`, avec 72 feuilles et 81 tableaux natifs. Son SHA-256 attendu est `d7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff`. L’import de contrôle et le rendu de `Production V17!A1:E24` ont précédé l’édition. L’annexe conserve la typographie Arial et la palette bordeaux du classeur.

Les quatre nouvelles feuilles sont entièrement créées avec Artifact Tool dans le runtime primaire. Le packer OOXML conserve les 226 parties historiques gelées, dont les 72 fichiers de feuilles et les 81 fichiers de tableaux, sans réécriture. Seuls les manifestes, styles et chaînes partagés sont étendus. Les noms définis historiques restent identiques ; les nouveaux noms locaux concernent exclusivement l’impression des quatre annexes.

Le classeur final contient 76 feuilles et 85 tableaux. Le tableau de livraisons comporte une ligne par master accepté et distingue le premier lot de la continuation B. Les 208 lignes de roster et les règles d’accès sont lues dans `extension-plan.json`, puis réconciliées avec ses comptes de kits et d’univers.

## Entrées de construction

- Les six fichiers `production/continuation-20261214{,-b}/{characters,costumes,stages}/handoff.json` décrivent les dessins, références, limites, PNG, WebP et miniatures.
- `workbook-qa-state.json` décrit les IDs intégrés et contrôlés en jeu, avec les rapports réellement exécutés. Une préparation sans ce fichier n’attribue aucun contrôle en jeu.
- `docs/standalone/extension-plan.json` fournit les tables actuelles de menu et de roster.

Le builder vérifie les empreintes des images et l’unicité des IDs et masters. Il refuse de transformer un contrôle d’export sans perte en certification de fidélité artistique. Le fond intérieur du dirigeable de Sir Pentious reste une réalisation partielle du besoin de boss de machine.

## Exécution

Depuis la racine du dépôt, avec les variables du runtime primaire :

```bash
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214-b/build-bible-20261214-b.mjs --inspect-baseline
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214-b/build-bible-20261214-b.mjs --prepare
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214-b/build-bible-20261214-b.mjs --final
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214-b/build-bible-20261214-b.mjs --render-final
```

Le répertoire temporaire par défaut est `/tmp/iv-bible-8d8e1424`. Le résultat est d’abord créé dans `outputs/infernal-bible-20261214-b/`, sous l’espace de travail. Le mode final le copie dans ce dossier de documentation après tous les contrôles. Les chemins peuvent être adaptés avec `--work-dir`, `--output-dir`, `--repo` et `--baseline`.

## Contrôles

Les douze indicateurs de synthèse sont des formules. Un ID manquant, un indicateur de première base modifié et un état de contrôle navigateur basculé sont recalculés puis restaurés. Tous les en-têtes et toutes les valeurs des quatre tableaux sont comparés après export et réimport. Les sources sont de nouveau hachées à la fin pour détecter une modification pendant la construction.

Les vérifications du fichier enregistré couvrent les polices et rôles d’impression des nouvelles feuilles, les formules dans le périmètre des annexes, l’ordre XML des feuilles, les liens natifs, les caches de formule et la conservation des parties historiques. Le résumé se présente en impression sur une page de large ; les deux grands registres restent des feuilles de consultation et ne déclenchent pas une impression gigantesque.

`--render-final` importe le classeur complet dans un nouveau processus et compare les 17 vues avec celles des annexes exportées. Les valeurs sont comparées exactement. Le rendu peut changer de largeur, car la police Normal historique Carlito 11 est conservée, tandis que le donneur des annexes utilise Arial 11. Les cellules explicites restent en Arial et les hauteurs sont inchangées. Les liens natifs, ajoutés après les vues du donneur, apparaissent également soulignés à l’import complet. Le rapport enregistre ces écarts ; il ne revendique pas d’identité pixel des vues. `workbook-visual-review.json` distingue les vues réellement ouvertes des seules images rendues. Les contrôles et les images du classeur ne constituent pas une recette du jeu ni une ouverture dans Microsoft Excel natif.

## Preuves

`workbook-qa.json`, `workbook-input.json`, `workbook-ooxml-check.json`, `workbook-saved-checks.json`, `workbook-final-render-check.json`, `workbook-visual-review.json` et `workbook-previews/` documentent le résultat effectivement livré. La préparation du builder seule ne constitue pas un export final.

## Export final exécuté

Le fichier daté contient 26 dessins distincts : 15 du premier lot et 11 de la continuation B, soit 9 bases entières, 10 costumes et 7 décors. Les 59 fichiers image se répartissent en 26 PNG, 26 exports WebP et 7 miniatures. Les indicateurs d’intégration et de contrôle en jeu valent 26 selon l’état final du coordinateur ; la certification artistique 1:1 reste à zéro.

Le fichier livré mesure **849 015 octets**, pour le SHA-256 **`d64f8a60e231c85bab1413975df3173314455261662b944abf731113d1e9eba0`**. La copie du dépôt et celle du dossier de sortie sont identiques. Les 76 feuilles et 85 tableaux comprennent les 72 feuilles et 81 tableaux de V17, dont les 226 parties historiques gelées sont conservées octet pour octet. Les 2 000 en-têtes et valeurs des quatre tableaux, ainsi que les 12 résultats de synthèse, sont identiques après réimport. Les 86 liens fixes sont des relations natives. Aucune cellule d’erreur de formule n’a été trouvée dans les annexes.

Les métadonnées `meta.latestProductionBible` et le statut `latestDelivery` du plan ont ensuite été mis à jour par le coordinateur pour référencer ce fichier. Cette mise à jour postérieure ne change pas les données des quatre tables ; le réimport les a comparées à nouveau sans réécriture du XLSX.

Les 17 vues du classeur final complet ont été réellement ouvertes par deux agents. Aucun texte tronqué ni chevauchement n’a été relevé dans ce périmètre. Une réserve typographique reste consignée : en `Livraisons!A10`, le dernier « y » du long ID de Better Than Blitzo Guy occupe une seconde ligne ; l’ID reste complet et lisible. Les différences de largeur du rendu et le soulignement des liens sont documentés dans la revue, sans les confondre avec une identité des PNG du donneur.
