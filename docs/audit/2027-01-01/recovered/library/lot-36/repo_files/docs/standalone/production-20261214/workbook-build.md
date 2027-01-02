# Bible — annexe du 14 décembre 2026

Cette édition conserve la bible V17 et ajoute deux feuilles : **Lot 2026-12-14**
et **Livraisons 2026-12-14**. Elle recense quinze dessins retenus : six premières
bases de personnages, cinq costumes et quatre décors. Les essais remplacés ne
sont pas comptés. Le lot représente trente-quatre fichiers : quinze PNG natifs,
quinze WebP sans perte et quatre miniatures.

Les sources, pixels natifs, chemins, empreintes et limites proviennent des trois
handoffs de `production/continuation-20261214`. Les statuts d’intégration et de
contrôle en jeu viennent de `workbook-qa-state.json` et des rapports qui y sont
référencés. Ils ne sont jamais déduits de la seule existence d’une image. Les
limites de la colonne M sont les observations datées de la génération ; la
colonne J et la synthèse donnent l’état de contrôle actuel.

## Base conservée

- Commit immuable : `77fc3a5925511e3bfafe19cf61b7157ad94bce7c`.
- Fichier : `docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx`.
- SHA256 : `d7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff`.
- Historique : 72 feuilles et 81 tableaux natifs.
- Édition datée : 74 feuilles et 83 tableaux natifs.

Le constructeur V17 exigeait des accessoires uniquement et une recette déjà
validée. Le constructeur daté accepte les trois catégories du nouveau lot sans
modifier ces règles historiques. Toutes les valeurs, formules, tables et mises
en forme nouvelles sont écrites avec `@oai/artifact-tool` dans un petit classeur
d’annexes. `append-workbook.py`, dérivé du packer historique, les ajoute au paquet
V17. Les 72 XML de feuilles, leurs relations et les 81 XML de tableaux historiques
restent identiques octet pour octet. Les chaînes et styles historiques restent
des préfixes inchangés des listes agrandies. L’ordre, les attributs des anciens
onglets et leurs noms définis sont conservés.

Seuls les manifestes du paquet, le choix de l’onglet d’ouverture, les propriétés
de calcul, et les listes de styles/chaînes partagées sont étendus. Les propriétés
de calcul sont `autoNoTable`, itération activée, 100 passages et delta 0,001.
Le script `add-fixed-hyperlinks.py` ajoute cinquante hyperliens natifs fixes sans
réécrire les cellules : sources externes et fichiers relatifs au dépôt.

## Construction reproductible

Les dépendances viennent du runtime primaire ; aucune installation npm ni
modification du package du jeu n’est nécessaire. Depuis la racine du dépôt :

```bash
mkdir -p /tmp/iv-bible-9f9df52fc08f
git show 77fc3a5925511e3bfafe19cf61b7157ad94bce7c:docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx > /tmp/iv-bible-9f9df52fc08f/INFERNAL_VERSUS_BIBLE_V17.xlsx
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214/build-bible-20261214.mjs --inspect-baseline
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214/build-bible-20261214.mjs --prepare
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214/build-bible-20261214.mjs --final
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214/build-bible-20261214.mjs --render-final
```

`--work-dir`, `--baseline`, `--output-dir` et `--repo` peuvent adapter les chemins.
`--font-script` permet de sélectionner le helper `set_default_font.py` du skill
Spreadsheets. Il normalise uniquement la police par défaut des nouvelles annexes
en Arial ; la typographie historique n’est pas réécrite. `--prepare` écrit un
aperçu hors dépôt. `--final` refuse l’état `awaiting_browser_review`, copie le
classeur ici et fige les entrées dans `workbook-input.json`.

Les dix formules de la synthèse utilisent les quinze lignes de livraisons. Les
comptes de statut exigent un ID non vide. Le constructeur retire temporairement
un ID, change l’apport d’une première base et inverse un statut navigateur ; il
vérifie chaque résultat, restaure les données puis recalcule. L’export des annexes
est réimporté : les 272 cellules du tableau, en-têtes compris, et les dix valeurs
calculées sont comparées aux entrées attendues.

## Recette du classeur

`check-workbook.py` vérifie le ZIP/XML, les 226 parties historiques immuables, les
styles et chaînes conservés, les noms de tableaux uniques, les cinquante liens
et les dix caches de formules. Les vérifications du skill sont appliquées aux
nouvelles formules et à l’ordre des éléments des 74 feuilles.

La bible V17 a été ouverte et sa synthèse rendue avant création des annexes.
Les nouveaux rendus vérifiés couvrent la synthèse, le contexte, les identités,
les sources et les limites. La réimportation finale rend à nouveau une plage de
chaque annexe et compare les PNG à ceux de la construction. Le contrôle visuel
complète les contrôles de structure et de calcul.

La palette bordeaux, les titres Arial 16 et le corps Arial 11 suivent la V17.
Le contrôle de style des seules annexes conserve ce gabarit : les conventions de
titre génériques du skill ne sont pas imposées à cette extension d’un document
existant. Les colonnes d’identité et les en-têtes sont figés pour consulter les
sources, limites et fichiers situés à droite du tableau.

Les rapports livrés indiquent les résultats réellement exécutés. Aucun lancement
natif de Microsoft Excel n’est revendiqué. La fidélité artistique exacte 1:1
reste non certifiée ; le classeur conserve les zones reconstruites et la portée
précise des références de chaque dessin.
