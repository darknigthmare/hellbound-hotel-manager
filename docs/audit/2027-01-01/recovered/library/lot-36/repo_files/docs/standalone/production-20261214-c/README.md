# Infernal Versus — Livraison C du 14 décembre 2026

Le lot C ajoute **10 dessins intégrés et contrôlés localement** : **6 apparences statiques**, dont **2 reconstitutions d’apparences historiques du pilote**, et **4 stages**. Il comprend 10 masters PNG natifs, 10 exports WebP sans perte et 4 miniatures, soit **24 fichiers image retenus**. Le [registre C](delivery-register.json) porte les chemins, empreintes, références, limites et résultats d’affichage de chaque dessin.

La livraison est validée localement. Les six étapes techniques standard sont **réussies** ; la publication GitHub reste bloquée par le refus de la revue automatique d’approbation du tour précédent. Aucune PR ni publication n’est annoncée par ce dossier. Le détail est conservé dans [publication-status.json](publication-status.json).

## Les dix dessins C

| Type | Identifiant | Apparence ou lieu | Source et continuité |
| --- | --- | --- | --- |
| Apparence, reconstitution | `charlie-pilot-shirt-2019-reconstructed-c` | Charlie, chemise du pilote sans veste | Pilote officiel 2019 ; `pilot_legacy` ; historique V19 |
| Apparence, reconstitution | `husk-pilot-2019-reconstructed-c` | Husk, incarnation du pilote | Pilote officiel 2019 ; `pilot_legacy` ; historique V20 |
| Apparence | `vaggie-two-wings-battle-s1` | Vaggie en bataille avec deux ailes déployées | Tenue S1E8 et ailes retrouvées S1E7 ; `season_1` |
| Apparence | `lucifer-horned-demon-s1` | Lucifer cornu, flamme et six ailes | Transformation du final S1E8 ; `season_1` |
| Apparence | `alastor-enlarged-demon-s1e5` | Alastor agrandi, ramure, cou et tentacules | S1E5 ; `season_1` ; illustration adaptée au cadre de combat |
| Apparence | `charlie-rainbow-tux-pilot` | Charlie, veste rose de scène et pantalon noir | Musical officiel *Inside of Every Demon is a Rainbow* de 2018, repris dans le pilote 2019 ; `pilot_legacy` |
| Stage | `charlie-vaggie-bedroom-s1` | Chambre de Charlie et Vaggie | *Hello Rosie!*, Hazbin Hotel S1E7 |
| Stage | `heaven-embassy-conference-s1` | Salle de réunion de l’ambassade céleste | *Overture*, Hazbin Hotel S1E1 |
| Stage | `blitz-apartment-s2` | Salon de l’appartement de Blitzø | *Mastermind*, Helluva Boss S2E11 ; décor de production HB211-shot430 |
| Stage | `stolas-library-s2` | Bibliothèque du palais de Stolas | *The Circus*, Helluva Boss S2E1 |

Les six apparences s’emploient avec le combattant et le kit existants. Le lot C ajoute **zéro identité, zéro base individuelle initiale, zéro kit et zéro cycle d’animation**. Les deux reconstitutions du pilote sont de nouveaux masters ; elles ne sont pas comptées comme la récupération des anciens octets ni comme une première production de ces personnages.

## Cumul privé A + B + C

La branche C contient les trois lots locaux. Le [registre cumulatif](publication-register.json) décrit **36 dessins et 83 fichiers image retenus** : 36 masters PNG, 36 WebP et 11 miniatures. Les références, captures QA et versions remplacées ne sont pas incluses dans ce nombre de fichiers livrés.

| Lot | Dessins | Bases individuelles | Costumes statiques | Stages | Fichiers image |
| --- | ---: | ---: | ---: | ---: | ---: |
| [A](../production-20261214/delivery-register.json) | 15 | 6 | 5 | 4 | 34 |
| [B](../production-20261214-b/delivery-register.json) | 11 | 3 | 5 | 3 | 25 |
| [C](delivery-register.json) | 10 | 0 | 6 | 4 | 24 |
| **Total privé** | **36** | **9** | **16** | **11** | **83** |

Le runtime conserve **208 entrées de sélection**, réparties entre **45 kits individuels** et **163 profils d’exhibition**. Le cumul après intégration C est de **124 identifiants couverts par un READY individuel ou une base entière de réserve**, **62 stages actifs**, **174 entrées de réserve** et **103 apparences statiques supplémentaires sélectionnables**. Le catalogue contient 209 identifiants pour 208 identités de production après rapprochement de l’alias connu : **85 identifiants, soit 84 identités distinctes, restent sans base individuelle**. Une tenue supplémentaire ne ferme pas une lacune de personnage. Ces compteurs sont séparés dans le [registre C](delivery-register.json).

## Résultat de l’intégration

Les trois apparences du pilote conservent `continuity: pilot_legacy`. Elles utilisent `spoilerScope: season_1`, palier accepté par le filtre du vestiaire, sans être promues à la continuité de la série. Les stages Helluva Boss restent au palier S2.

Le cadrage de Vaggie à deux ailes et celui de Lucifer cornu ont été repris après observation de pointes coupées sur mobile : plafonds de largeur respectifs de **44 cqw** et **51 cqw**, puis nouvelles captures finales PC et mobile. Charlie en veste utilise la V2, qui remet les boutons sur la taille noire du pantalon et réduit l’évasement des jambes et des revers. La V1 reste une version remplacée locale, exclue du runtime et des images retenues du paquet.

Les panoramas sont affichés entiers avec des marges colorées. Les placements conservent les extrémités des silhouettes dans les cadres contrôlés ; la forme agrandie d’Alastor reste une illustration statique adaptée à l’arène.

## Vérifications C

| Contrôle | Résultat consigné | Preuve |
| --- | --- | --- |
| Conversion des masters | **10 / 10 exports identiques en RGBA décodé** ; masters natifs conservés, aucune retouche créative des pixels hors imagegen | [native-image-qa.json](qa/native-image-qa.json) |
| Sélection et affichage dans le Dojo | **200 contrôles réussis**, sur **20 exécutions finales** ; 6 apparences et 4 stages | [browser-qa.json](qa/browser-qa.json) |
| Captures finales | **56 captures**, dont **33 explicitement inspectées** ; chemins, empreintes et observations conservés | [visual-review.json](qa/visual-review.json) |
| PC et mobile | Chromium local, PC **1440 × 1000**, mobile émulé **390 × 844** ; pas d’erreur de page, de console ou de requête dans les exécutions finales | [browser-qa.json](qa/browser-qa.json) |
| Six étapes techniques | **Réussies** : TypeScript, ESLint, 443 tests / 51 suites, builds manager et autonome, 1 397 empreintes | [technical-qa.json](qa/technical-qa.json) |

Les six commandes qui composent `npm run qa` ont été exécutées séparément, dans leur ordre standard, sans modification de configuration. Le premier lint a signalé une variable inutilisée dans le nouveau script Excel ; elle a été supprimée avant la reprise réussie. Les **1 393 fichiers publics** ont été copiés à l’identique dans chaque compilation. Les sorties temporaires ont été supprimées après vérification ; les journaux et le manifeste de distribution sont conservés. Le paquet livre les sources et assets, pas une version déployée.

La revue visuelle finale ne contient pas de défaut bloquant. Deux observations mineures restent documentées : les longs intitulés des sélecteurs sont tronqués à droite, avec les noms distinctifs et les références encore lisibles ; les détails noirs d’Alastor contrastent peu avec le fond du vestiaire et la moitié gauche du décor sombre.

La recette d’affichage utilise le serveur Vite de développement et les commandes réelles du Dojo. Le mobile est émulé ; aucun essai sur téléphone physique ni certification de performance n’est revendiqué. Les reprises de Chromium isolent les cas après trois fermetures antérieures ; aucune cause de manque de mémoire n’a été démontrée. Les rapports finaux excluent les captures archivées sous `superseded`.

## Provenance et limites de fidélité

Les sources et empreintes des fichiers inspectés figurent dans les [handoffs costumes](../../../production/continuation-20261214-c/costumes/handoff.json), [reconstitutions](../../../production/continuation-20261214-c/characters/handoff.json) et [stages](../../../production/continuation-20261214-c/stages/handoff.json), puis dans le registre d’intégration. Les sources comprennent des aperçus officiels, souvent de 320 × 180 pixels, et le décor de production de Blitzø publié dans le portfolio de Justyne Gurley. Les reproductions secondaires utilisées pour des détails sont identifiées séparément.

Pour Vaggie, les captures officielles à 176 s et 178 s documentent le contexte de repousse/vol ; elles ne montrent pas intégralement les deux ailes. La morphologie détaillée des ailes provient d’une reproduction secondaire HD. Les poses, parties masquées et surfaces de sol comprennent une reconstitution documentée. Aucun relevé de modèle intégral ni visionnage plein format des épisodes n’est revendiqué à partir de ces aperçus.

**La fidélité artistique exacte 1:1 n’est pas certifiée.** L’égalité PNG/WebP mesure la conservation des pixels lors de l’export. Les apparences restent statiques pendant les actions et le second combattant utilise un miroir qui inverse aussi les détails asymétriques. Aucun nouveau cycle, mécanisme de géant, technique, finisher, audio, réseau ou match complet n’est validé par cette recette.

## Bible Excel actualisée

La [bible C](INFERNAL_VERSUS_BIBLE_2026-12-14_C.xlsx) contient **80 feuilles et 89 tableaux**. Les 76 feuilles et 85 tableaux de la version B sont conservés. Les quatre nouveaux onglets couvrent la synthèse C, les dix assets, leur accès dans le jeu et les manquants. Les **19 nouvelles formules** et **2 850 cellules de données** ont été comparées après réimport, avec 326 liens et 223 lignes d’audit. Les 19 vues rendues ont été inspectées ; les contrôles détaillés sont dans [workbook-qa.json](workbook-qa.json) et [workbook-visual-review.json](workbook-visual-review.json). Aucun recalcul dans Excel natif n’est revendiqué.

## Récupération historique et éléments écartés

L’[audit de récupération](historical-recovery-audit.json) conserve les chemins et empreintes V18–V21 retrouvés dans le checkpoint, ainsi que les recherches effectuées. Les octets des anciennes images Charlie chemise et Husk pilote n’ont pas été retrouvés dans les emplacements vérifiés ; les deux apparences ont donc été reconstruites depuis les références officielles. Cet audit ne prouve pas l’absence d’une sauvegarde privée ailleurs. Les autres dessins historiques ne sont pas déclarés récupérés ou validés sur la seule foi de métadonnées.

Sera sous forme angélique S1E6 reste écartée pour cette vague : les aperçus primaires inspectés ne montrent pas la transformation entière. Aucun essai de génération de Sera ni substitution S2 n’a été effectué. Les doublons historiques et refus antérieurs sont conservés dans les audits ; aucun refus n’est requalifié en livraison.

## État de publication

- Dépôt cible : `darknigthmare/hellbound-hotel-manager`.
- Branche locale préparée : `feat/infernal-versus-continuation-20261214-c`.
- Base distante vérifiée : `77fc3a5925511e3bfafe19cf61b7157ad94bce7c` ; base locale de continuation C : `9032825eb795b82df5ae88d95c3fa1aa726f358c`.
- [Description de PR prête à relire](PR_DESCRIPTION.md), couvrant le cumul privé A + B + C.
- Publication externe bloquée : la revue automatique d’approbation du tour précédent a rejeté le push et la création de PR, car le contenu à publier et la destination n’étaient pas assez explicitement autorisés par un message utilisateur. Le [statut B](../production-20261214-b/publication-status.json) conserve l’origine de ce blocage, et le [statut C](publication-status.json) le reprend sans nouvelle tentative.

Aucun push ni aucune création de PR n’a été effectué. La version en ligne n’a pas été modifiée. Le paquet privé et la bible sont préparés pour la remise au demandeur ; leur sauvegarde ne constitue pas une publication GitHub.
