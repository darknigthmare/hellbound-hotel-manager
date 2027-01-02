# Infernal Versus — personnages, costumes et stages du 14 décembre 2026

**Statut : lot validé localement ; publication GitHub en attente de confirmation explicite, après refus du contrôle automatique d’autorisation.** Voir [l’état de publication](publication-status.json).

Cette livraison raccorde **26 dessins distincts** au jeu : les **15 dessins restés locaux** du premier lot et **11 dessins supplémentaires** de la continuation B. Les 19 apparences se choisissent dans le vestiaire du personnage concerné. Les sept décors sont des arènes sélectionnables, sous les filtres de contenu habituels.

| Livraison | Bases entières | Costumes statiques | Stages | Dessins | Fichiers image |
| --- | ---: | ---: | ---: | ---: | ---: |
| Premier lot récupéré | 6 | 5 | 4 | 15 | 34 |
| Continuation B | 3 | 5 | 3 | 11 | 25 |
| Publication réunie | **9** | **10** | **7** | **26** | **59** |

Les 59 fichiers sont **26 masters PNG natifs, 26 exports WebP sans perte et sept miniatures**. Ils représentent 63 332 809 octets. Les 26 exports sont identiques aux masters en RGBA décodé. Le [registre de publication](publication-register.json) réunit les fichiers retenus, empreintes, continuités et limites. Le [registre B](delivery-register.json) isole les onze ajouts de cette reprise.

## Les onze nouveaux dessins

| Domaine | Dessin | Portée retenue |
| --- | --- | --- |
| Personnage | Odette Carmine | Tenue S1, presse-papiers, base entière |
| Personnage | Clara Carmine | Tenue S1, base entière ; dessin natif tourné à gauche |
| Personnage | Travis | Incarnation du pilote, marquée `pilot_legacy` |
| Costume | Lucifer | Six ailes et chapeau, combat S1E8 avant la transformation cornue |
| Costume | Angel Dust | Six bras et six armes, **S1E4 Masquerade** |
| Costume | Vaggie | Tenue de bataille et lance S1E8, **sans ailes** |
| Costume | Adam | Visage démasqué, robe et ailes dorées S1E8 |
| Costume | Alastor | Canne brisée en deux morceaux S1E8, **avant la blessure** |
| Stage | Dirigeable de Sir Pentious | Poste de commande intérieur du pilote |
| Stage | Atelier de Lucifer | Pièce des canards, S1E5 |
| Stage | Rosie's Emporium | Intérieur et comptoir, S1E7 |

## Les quinze dessins récupérés

Les six bases sont **Kitty, Ethan, l'assistant de Velvette, Vikki, Better Than Blitzo Guy et le guide touristique de C.H.E.R.U.B.** Les cinq costumes sont **Moxxie et Millie dans Mission: Antarctica, Stolas en tenue de soirée chez Ozzie, Moxxie déguisé en Karen et Blitzø déguisé en chat dans C.H.E.R.U.B.** Les quatre stages sont **la chambre et le bayou d'Alastor, le salon de Valentino, la plage céleste de Lilith et le toit de l'Extermination**.

Le [registre du premier lot](../production-20261214/delivery-register.json) reste distinct. Les échecs de recette de cette première tentative ne sont pas utilisés comme preuve d'affichage : les quinze dessins ont été repris dans la recette courante, dont les rapports commencent par `desktop-prior`.

## Raccordement et corrections

Les 19 nouvelles apparences statiques utilisent le kit déjà associé à leur propriétaire. Elles n'ajoutent pas de kit de combat ni de cycle animé. Le roster reste à **208 entrées**, avec **45 profils individuels** et **163 profils d'exhibition**. Le jeu compte maintenant **58 stages**, **168 entrées de réserve** et **97 apparences statiques de réserve sélectionnables**.

Clara conserve son PNG natif orienté à gauche. Le moteur normalise l'orientation dans l'aperçu du vestiaire et pour les deux côtés du combat. Les poses d'attente et de déplacement partagent la même transformation. Aucun pivot de combattant n'est déplacé pour compenser une inversion.

Le natif corrigé d'Alastor garde de vraies marges autour des oreilles et des pieds ; une échelle et un contact au sol explicites compensent ces marges dans l'arène. Adam utilise aussi un placement explicite pour éviter qu'un dessin presque carré soit réduit par le cadre portrait. Les six ailes de Lucifer disposent d'une limite de largeur dépendant de l'arène, après constat puis correction d'une coupe sur petit écran.

Les panoramas sont ajustés sans recadrage des repères importants. Des marges colorées accompagnent le rapport de forme de l'arène, notamment au-dessus du décor en portrait. Ces sept stages sont des fonds statiques ; le poste de commande de Pentious ne livre pas le boss de machine ni ses sous-systèmes.

## Vérification

- [Images](qa/native-image-qa.json) : présence et empreintes des 59 fichiers, 26 comparaisons PNG/WebP exactes.
- [Couverture active](../ASSET_COVERAGE.json) : 1 080 références runtime, aucun chemin actif ou export de réserve cassé. Les 149 masters historiques suivis par Git mais absents du checkout partiel sont signalés séparément ; leurs pixels n'ont pas été réaudités.
- [Recette navigateur](qa/browser-qa.json) : **280 contrôles**, **93 captures**, les 19 apparences sur fond clair et sombre, les sept stages sur ordinateur ; Clara, Lucifer, Adam, Alastor et les trois nouveaux stages sont aussi contrôlés en viewport mobile émulé.
- [Revue du premier lot](qa/prior-visual-review.json) et [revue du lot B](qa/new-visual-review.json) : inspection visuelle des captures, avec les limites constatées.
- [Contrôles du code et des distributions](qa/technical-qa.json) : commandes, résultats et périmètre de la vérification finale.

Le harnais utilise l'interface Dojo réelle, sans injecter l'état de combat. Il vérifie le choix des apparences, le chargement des deux images, leur orientation, les bornes alpha visibles et le fond sélectionné. Les journaux d'erreurs page, HTTP et requêtes ne contiennent pas d'erreur sur les exécutions retenues. Les messages console ne sont pas collectés séparément par ce harnais. Les essais précédant les corrections sont archivés sous `qa/before-responsive-correction/`.

Ces observations ne constituent pas une mesure sur téléphone physique ni une validation de nouveaux matchs complets, techniques, finishers, réseaux ou sons.

## Fidélité et travail restant

Les [handoffs de production](../../../production/continuation-20261214-b/) identifient les sources inspectées et les reconstructions. La continuité du pilote est conservée pour Travis et le dirigeable. Les détails d'Odette non visibles dans les plans officiels consultés restent explicitement reconstruits à partir du cutout historique. Les décors sont adaptés en panoramas utilisables en combat. **La fidélité artistique exacte 1:1 n'est pas certifiée.**

La tenue de Vaggie ne clôt pas la variante des ailes retrouvées (`VAR-004`). Les variantes avec des transformations ou des animations restent partielles. Les inscriptions asymétriques, dont le tee-shirt de Better Than Blitzo Guy, sont inversées sur le côté J2 par le miroir du dessin ; une vue opposée dédiée serait nécessaire pour les conserver lisibles.

L'inventaire dénombre **124 bases individuelles par défaut**. **85 identifiants de catalogue, soit 84 identités après l'alias Travis, restent sans cette base** ; ce compte exclut les costumes et portraits partiels. Le [registre des bases restantes](remaining-bases.json) conserve les noms, l'univers, les dessins déjà disponibles et l'étape suivante. Une entrée peut donc posséder un costume entier tout en attendant sa base par défaut.

Les demandes de génération de KeeKee, Razzle et Frank Egg Boi ont été refusées automatiquement et n'ont livré aucun fichier. Dazzle et Fat Nuggets n'ont pas été générés dans cette vague. Ces cinq cibles restent ouvertes ; aucun refus n'est attribué à celles qui n'ont pas été tentées.

## Bible et reproduction

La [Bible du 14 décembre](INFERNAL_VERSUS_BIBLE_2026-12-14.xlsx) rapproche les deux lots, les sources et les contrôles avec le roster actuel. Elle conserve les 72 feuilles et 81 tableaux de la V17 et ajoute quatre feuilles. Le [guide de construction](workbook-build.md), les rapports `workbook-*.json` et les aperçus documentent sa vérification.

L'intégration de production est décrite dans [integrate.py](../../../production/continuation-20261214-b/integrate.py). Ce script réinitialise volontairement la validation des dessins qu'il raccorde. Après une nouvelle recette, [finalize-review.py](../../../production/continuation-20261214-b/finalize-review.py) rapproche les captures observées et les IDs livrés. Les scripts ne remplacent pas la revue visuelle des nouvelles images.

Pour jouer : lancer `/combat.html`, choisir **Dojo**, **Versus** ou **Duel local**, sélectionner le personnage et sa tenue, puis le stage. Le réglage **Contenu** doit autoriser la continuité concernée ; le parcours de déblocage conserve ses règles lorsqu'il est activé.
