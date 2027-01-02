# Bible C — méthode de construction

## Livrable et conservation

Le générateur `build-bible-20261214-c.mjs` produit `INFERNAL_VERSUS_BIBLE_2026-12-14_C.xlsx` à partir de la Bible B complète du 14 décembre 2026. La base contient 76 feuilles et 85 tables. Son SHA256 attendu est `d64f8a60e231c85bab1413975df3173314455261662b944abf731113d1e9eba0`.

Quatre feuilles sont ajoutées, chacune avec une table native filtrable :

- **Vague C 2026-12-14** : synthèse calculée, reconstitutions et règles de comptage ;
- **Assets vague C** : un enregistrement par dessin retenu, sources, limites, fichiers et empreintes ;
- **Sélection vague C** : accès aux apparences et arènes C, puis contexte du catalogue actuel ;
- **Manquants vague C** : bases entières absentes, variantes et décors incomplets du plan, puis archives historiques non retrouvées.

Le résultat comporte 80 feuilles et 89 tables. Les 76 feuilles, leurs relations et les 85 tables historiques sont conservées octet pour octet. Les métadonnées globales nécessaires à l’ajout de feuilles sont complétées en préservant les anciennes chaînes, les anciens styles et les noms définis comme préfixes inchangés.

## Données et périmètre

Les comptes du lot viennent de `delivery-register.json`, rapproché des trois handoffs C. Les contrôles en jeu proviennent exclusivement du `workbook-qa-state.json` final du coordinateur. `ASSET_COVERAGE.json` et `extension-plan.json` déterminent les comptes du runtime et les exigences restantes. Les empreintes de ces sources et des images sont figées dans `workbook-input.json` et revérifiées à la fin de la construction.

Les reconstitutions Charlie et Husk correspondent à de nouveaux masters issus de références du pilote. Les anciens octets d’image ne sont pas déclarés récupérés. Ces apparences ne créent ni identité, ni première base entière, ni nouveau kit, ni animation.

La table des manquants garde des unités distinctes. Les IDs sans base et les identités sans base sont calculés séparément pour respecter l’alias Travis. Une variante ou un décor « Partiel » peut déjà posséder un dessin. Les anciens chemins publics comprennent aussi des miniatures ; ils ne sont pas additionnés aux dessins comme s’il s’agissait de nouvelles productions. La revue ciblée de candidats décrite par `characters/source-audit.json` ne devient pas une revue visuelle de toutes les identités restantes.

## Outils et exécution

Toutes les cellules, formules, tables et mises en forme nouvelles sont écrites avec Artifact Tool dans le runtime principal. Les scripts Python de la Bible B servent uniquement à joindre les parties OOXML et à ajouter des relations de liens fixes. `check-workbook-c.py` est un contrôleur en lecture seule.

Depuis la racine du dépôt :

```bash
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214-c/build-bible-20261214-c.mjs --final
"$CODEX_PRIMARY_RUNTIME_NODE" docs/standalone/production-20261214-c/build-bible-20261214-c.mjs --render-final
```

`--prepare` accepte l’absence du fichier de recette du coordinateur et attribue alors zéro contrôle en jeu. Ce mode écrit un exemplaire préparatoire dans `outputs`, jamais le classeur final du dépôt. Les modes finaux exigent la recette et un accord exact entre les registres et les handoffs.

Le rendu final est lancé dans un processus distinct, après les contrôles lourds du jeu. Le runtime temporaire et son lien vers les dépendances restent dans `/tmp/iv-bible-c-8d8e1424`, hors du dépôt.

## Vérification

Le générateur recalcule les 19 formules de synthèse, modifie puis restaure des entrées représentatives, réimporte le classeur de quatre annexes et compare toutes ses données aux sources. Il contrôle ensuite les styles, les formules sauvegardées, l’ordre des feuilles, les caches de calcul, les liens fixes et la conservation des parties historiques.

Le mode `--render-final` réimporte le classeur complet de 80 feuilles, compare toutes les données C et les 19 valeurs calculées, puis rend les vues représentatives. La relecture visuelle des images est consignée séparément dans `workbook-visual-review.json`.

Le style Normal historique reste Carlito 11 ; les polices explicites des annexes suivent la Bible B en Arial 11, avec des titres en Arial 16. Les largeurs raster du donneur et du classeur complet peuvent différer à cause des métriques de colonnes historiques. La validation porte sur le fichier final rendu, sans prétendre à une égalité visuelle des deux étapes.

Les rapports `workbook-qa.json`, `workbook-ooxml-check.json`, `workbook-saved-checks.json`, `workbook-final-render-check.json` et `workbook-visual-review.json` portent les résultats observés. Aucun lancement natif de Microsoft Excel n’est revendiqué.
