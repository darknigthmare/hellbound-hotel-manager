# Réconciliation des livraisons ChatGPT et du dépôt — 1er janvier 2027

> **Consolidation dans cette PR :** les **610 chemins** du plan de conservation sont repris à l’identique sous `recovered/library/`. Le manifeste de conservation est dans [evidence/library-publication-manifest.json](evidence/library-publication-manifest.json). Les constats ci-dessous décrivent la comparaison initiale avec les branches, avant cet ajout ; la conservation ne vaut pas intégration jouable.

## Conclusion

Les livraisons de décembre et les anciens patchs de juillet ne sont pas conservés à l’identique dans les dix branches actuelles du dépôt. Les 83 fichiers image acceptés du lot A/B/C (36 dessins) n’ont aucun blob identique dans ces branches. La bible D atteste neuf autres dessins, mais leurs 22 chemins image ne sont présents dans aucune de ces branches et les octets correspondants n’ont pas été retrouvés dans les livraisons accessibles. Ces conversations et fichiers ne peuvent donc pas être déclarés supprimables au motif que tout serait déjà sur GitHub.

La conservation a été préparée localement sous un répertoire d’archives, sans modification des chemins du jeu. Le présent rapport décrit un état mesuré avant intégration du nouvel arbre de conservation. Les objets binaires éventuellement téléversés seuls ne rendent pas les contenus consultables dans une branche ; seul le commit final et sa vérification permettront de changer cet état.

## Périmètre et méthode

- 32 fichiers source téléchargés depuis la Library : quatre livraisons de décembre et 28 ZIP Hellbound du 8 juillet 2026.
- Listing récursif du dossier Library du projet : quatre fichiers de décembre. Recherches par noms du projet et variantes, puis noms des personnages de D ; aucune source D supplémentaire retrouvée. Des images aux noms non indexés peuvent échapper à ces recherches.
- Les deux ZIP de décembre ont été contrôlés par CRC et leurs 955 entrées déclarées au total par taille et SHA-256 ; aucune anomalie de manifeste.
- Les dix arbres Git ont été lus intégralement, sans troncature. Base master : `a933259a12cb393577edb5b16e6e31540c706848`, 5 550 blobs.
- Pour chaque membre, calcul de l’identité Git exacte, comparaison au même chemin, puis à tout autre chemin de master et des neuf autres branches. Un nom identique avec des octets différents reste une version différente.
- Les classeurs ont été lus en XML sans modification. Les scripts livrés n’ont pas été exécutés.
- Cet audit de fichiers ne remplace pas un export complet des conversations : décisions, messages et pièces jointes non indexés restent une limite de couverture.

## Sources de décembre

| Fichier | Octets | SHA-256 |
|---|---:|---|
| INFERNAL_VERSUS_BIBLE_2026-12-14_C.xlsx | 910,375 | `bad89eafb1bcf203c4af8c712cbf2cd9f3d961610ca95038f401c50d501a92b7` |
| INFERNAL_VERSUS_BIBLE_2026-12-14_D.xlsx | 928,745 | `1a16d0904153ad390ef6cdf0c0071930fd0f9c910cfcff3d1186b41624d7dbb5` |
| INFERNAL_VERSUS_LOT_2026-12-14_26_DESSINS.zip | 121,100,773 | `2243651f96b33248b70e2850a5628868aca24fbfa8042a0c4019bd5f123325c9` |
| INFERNAL_VERSUS_LOT_2026-12-14_36_DESSINS.zip | 175,084,997 | `c5d62e244ee09e85630ad99455ca151d9f93d6c13f3d5fa15b8470321b66c728` |

Les identifiants et liens privés Library figurent uniquement dans `library-sources.private.json`, qui ne doit pas être publié dans le dépôt.

## Comparaison des ZIP avec les branches actuelles

| Livraison | Fichiers dans repo_files | Même chemin et mêmes octets | Même blob ailleurs dans master | Chemin présent, contenu différent | Chemin et blob absents | Images acceptées absentes |
|---|---:|---:|---:|---:|---:|---:|
| INFERNAL_VERSUS_LOT_2026-12-14_26_DESSINS.zip | 359 | 0 | 3 | 17 | 339 | 59 |
| INFERNAL_VERSUS_LOT_2026-12-14_36_DESSINS.zip | 596 | 0 | 5 | 17 | 574 | 83 |

Aucun contenu absent de master n’a été retrouvé exactement dans une autre branche. Les cinq correspondances du lot 36 à un autre chemin sont des journaux techniques génériques ; elles ne constituent pas une récupération des dessins. Les 17 chemins communs ayant des versions différentes concernent principalement les registres et le code d’intégration. Ils ne doivent pas remplacer automatiquement les versions courantes.

Le lot 36 contient 36 dessins distincts : neuf premières bases complètes, seize costumes statiques et onze décors, soit 36 PNG, 36 WebP et onze miniatures. Il n’atteste aucun nouveau kit ni cycle animé. Les 83 fichiers acceptés occupent 89 721 581 octets ; le plus gros mesure 2 865 054 octets. La liste exacte est dans `accepted-images-83.json` et `.csv`.

### Le lot 26 est couvert par le lot 36 et neuf anciennes versions

Le lot 26 contient 361 fichiers : 352 sont identiques au même chemin dans le lot 36, neuf ont changé, aucun n’a disparu. Le lot 36 ajoute 237 fichiers. Les neuf versions originales pèsent 2 389 671 octets :

| Ancienne version à conserver | Octets |
|---|---:|
| `LISEZ_MOI.md` | 1,895 |
| `PACKAGE_MANIFEST.json` | 77,060 |
| `repo_files/art/infernal-versus/production/reserve-assets.json` | 576,787 |
| `repo_files/docs/standalone/ASSET_COVERAGE.json` | 386,850 |
| `repo_files/docs/standalone/extension-plan.json` | 1,178,936 |
| `repo_files/src/lib/pentagram-stages.ts` | 64,629 |
| `repo_files/src/styles/infernal-authored-poses.css` | 1,813 |
| `repo_files/src/styles/pentagram-arena.css` | 90,865 |
| `repo_files/src/tests/standalone-progression.test.ts` | 10,836 |

`lot26-contents-map.public.json` associe chacun des 361 membres du lot 26 à sa copie exacte dans le lot 36 ou aux neuf versions conservées séparément. Cette restitution de contenu a été vérifiée sur chaque taille et SHA-256. Elle ne prétend pas reproduire le conteneur ZIP original. Une expérimentation de delta binaire exact a réussi, mais conserverait encore 120 533 664 octets ; elle n’est pas retenue pour publication. Les ZIP originaux restent dans la Library.

## Bibles C et D

La bible C comporte 80 feuilles et 89 tableaux. D comporte 83 feuilles et 92 tableaux. Les valeurs, formules, types et valeurs calculées des 80 feuilles historiques sont identiques après lecture normalisée ; D ajoute trois feuilles. Cette identité des données ne signifie pas que les deux fichiers XLSX sont identiques.

D décrit cinq costumes et quatre décors, soit 22 fichiers image, avec chemins et SHA-256 annoncés. Les neuf dessins sont les suivants :

| Dessin D | Type | Fichiers attendus |
|---|---|---:|
| Sir Pentious général — S1E8 (reconstitution D) | Costume | 2 |
| Vaggie · Pilote 2019 · reconstitution | Costume | 2 |
| Katie Killjoy · Pilote 2019 · reconstitution | Costume | 2 |
| Alastor · Pilote 2019 · reconstitution | Costume | 2 |
| Niffty · Pilote 2019 · reconstitution | Costume | 2 |
| Bar de Husk — pilote 2019 (reconstitution D) | Décor | 3 |
| Réception du Happy Hotel — pilote 2019 (reconstitution D) | Décor | 3 |
| Studio 666 News — pilote 2019 (reconstitution D) | Décor | 3 |
| Salle d’entraînement de Carmilla — S1E7 (reconstitution D) | Décor | 3 |

Les 22 chemins sont absents des dix branches et des deux ZIP accessibles. Les empreintes de D sont des preuves déclaratives dans le classeur, pas une vérification d’octets disponibles. Les assertions « intégré » et « contrôlé en jeu » décrivent le checkout historique de production ; aucune publication actuelle n’en découle. Le registre de QA cité par D n’est pas accessible à son chemin dans ces branches.

Angel Dust pilote reste différé dans D, exclu des neuf dessins et du cumul de 45. Les reconstitutions C et D sont explicitement de nouveaux dessins remplaçant des sources historiques non retrouvées ; elles ne prouvent pas la récupération des anciens octets. La fidélité visuelle 1:1 n’est pas certifiée par ces livraisons.

## Anciens patchs Hellbound de juillet

L’archive `hellbound-ultimate-master-all-patches.zip` mesure 1 317 907 octets, SHA-256 `27e0f82919f196566a8a82aaae5f69ac56686003eb0274d1f80c7148d1aa16b6`. Elle contient exactement les 27 autres archives téléchargées : 26 patchs ordonnés et l’ancienne consolidation de référence. L’identité de chacune a été vérifiée ; conserver cet ultimate complet suffit à conserver les ZIP source des 27 autres fichiers.

Les 28 ZIP présentent 292 membres au premier niveau, 268 blobs distincts. Aucun blob n’est identique à master ; 291 chemins sont absents et `src/db/seed.ts` existe sous une version différente. Aucun de ces blobs n’a été retrouvé exactement dans les autres branches. Les chemins de pages telles que DailyOperations, CampaignRuns, CanonGuardian, ModuleHub et les fichiers src-tauri sont absents. Cela prouve une absence de ces livraisons exactes, pas nécessairement l’absence de toute fonctionnalité équivalente réécrite ailleurs. Une comparaison fonctionnelle est à mener avant intégration.

Ces archives sont des ensembles de patchs appliqués à un dépôt existant, pas des copies autonomes du jeu. Il faut préserver les originaux, puis porter les changements pertinents après examen ; les appliquer en masse à master risquerait de remplacer des versions ultérieures.

## Vérification historique ciblée

Le commit local du lot 36 `4f9b026ae66ff90d5ba46b76fe47bbace924e75a` et sa base de continuation `9032825eb795b82df5ae88d95c3fa1aa726f358c` retournent 404 à la lecture GitHub. La liste de 78 commits accessibles sur la branche par défaut entre les 14 et 17 décembre 2026 ne contient pas de reprise nommée de ces 36 dessins. Les recherches de commits `20261214` et `continuation` sont vides ; `recover` renvoie des reprises V8, V14, V15 et antérieures. Cette recherche ciblée ne parcourt pas tous les objets Git inaccessibles.

## Conservation préparée pour revue

- Destination proposée : `docs/audit/2027-01-01/recovered/library/`.
- `lot-36/` conserve les 598 membres du ZIP 36 sans modifier leurs octets ni leurs chemins internes.
- `lot-26-original-versions/` conserve les neuf anciennes versions ; le manifeste indique où retrouver les 352 autres.
- `bibles/` contient C et D directement ; Git peut réutiliser le blob de C déjà présent dans le lot 36.
- `july/` contient l’ultimate complet, y compris les 27 ZIP source imbriqués.

L’ensemble prépare 610 chemins pour 561 blobs distincts, 166,493,234 octets uniques. Deux blobs de journaux existent déjà dans master. Il comporte 316 blobs binaires uniques, 157 707 969 octets ; les fichiers texte peuvent être ajoutés au même arbre d’archive. Aucune copie n’est placée dans les chemins runtime du jeu.

Les copies textuelles, XML des classeurs et ZIP imbriqués ont fait l’objet d’une recherche de clés d’accès, secrets usuels, adresses personnelles et URL de conversation/Library : 1 681 parties inspectées, aucun résultat après exclusion de deux faux positifs correspondant au nom d’icône `128x128@2x.png`. Les chemins `/home/agent` sont des chemins d’outils du runtime. Aucun export brut de discussion n’est inclus dans le staging. La recherche ne certifie pas l’absence d’information personnelle dans tous les pixels des captures.

## Condition de nettoyage

La comparaison autorise une réduction de doublons de fichiers, après conservation vérifiée. Elle n’autorise pas encore la suppression des conversations : il faut vérifier le commit final de conservation et rapprocher les décisions de ces conversations de documents persistants. Les discussions de D sont particulièrement à conserver tant que les octets des neuf dessins et leurs preuves de QA n’ont pas été retrouvés. Les sources Library originales sont laissées intactes.

## Fichiers de preuve

- `library_blob_comparison.csv` et `library_reconciliation_results.json` : comparaison exacte des membres de décembre.
- `july_blob_comparison.csv` et `july_reconciliation_results.json` : comparaison et inclusion des 28 ZIP de juillet.
- `preservation/publication-manifest.public.json` : chemins de conservation, tailles et empreintes sans liens privés.
- `preservation/publication-manifest.local.json` : même plan avec chemins locaux, réservé à l’opération de publication.
- `preservation/lot26-contents-map.public.json` : reconstitution vérifiée des 361 membres du lot 26.
- `preservation/accepted-images-83.json` et `.csv` : les 83 images acceptées.
- `historic_commit_checks.json` : vérifications Git historiques ciblées.
- `library-sources.private.json` : index Library privé, à conserver hors dépôt.
- `preservation/uploaded-blobs.json` : journal des objets Git créés et vérifiés ; un objet seul n’est pas un commit.
