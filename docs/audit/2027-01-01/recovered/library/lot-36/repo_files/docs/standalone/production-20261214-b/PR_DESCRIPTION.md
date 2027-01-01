## Pourquoi

Le premier lot du 14 décembre était resté local, avec quinze dessins et une recette inachevée. Plusieurs personnages et incarnations de Hazbin ne disposaient encore que des représentations historiques du projet. Cette PR reprend ce lot, produit onze dessins supplémentaires et raccorde l'ensemble aux sélections existantes.

## Contenu

- **26 dessins et 59 fichiers image** : neuf bases entières, dix costumes statiques, sept stages ; 26 PNG natifs, 26 WebP sans perte et sept miniatures.
- **Onze nouveaux dessins** : Odette, Clara, Travis du pilote ; Lucifer à six ailes, Angel à six bras (S1E4), Vaggie en bataille sans ailes, Adam sans masque, Alastor à canne brisée ; intérieur du dirigeable de Pentious, atelier de Lucifer, Rosie's Emporium.
- **Quinze dessins récupérés** : Kitty, Ethan, assistant de Velvette, Vikki, Better Than Blitzo Guy, guide C.H.E.R.U.B. ; Moxxie/Millie Antarctica, Stolas chez Ozzie, Moxxie Karen, Blitzø chat ; chambre d'Alastor, salon de Valentino, plage de Lilith, toit de l'Extermination.
- Orientation native gauche prise en charge pour Clara dans le vestiaire et les deux côtés du combat ; placement explicite d'Adam/Alastor et cadrage des six ailes de Lucifer sur mobile.
- Bible datée, registre commun des livraisons, références par dessin et suivi des 84 identités encore sans base individuelle hors costumes.

Le jeu conserve 208 entrées de sélection, 45 kits propres et 163 profils d'exhibition. Le cumul atteint **58 stages**, **124 bases individuelles**, **168 entrées de réserve** et **97 apparences statiques de réserve sélectionnables**. Les nouveaux dessins utilisent les techniques existantes et restent statiques pendant les actions.

## Validation

- `npm run qa` final réussi : **443 tests / 51 suites**, TypeScript, ESLint, builds manager et autonome ; **1 383 empreintes** vérifiées.
- **1 080 références runtime**, sans chemin actif ni export de réserve cassé. Tous les fichiers publics suivis par Git sont matérialisés ; aucun fichier public n'est exclu du build.
- **26 comparaisons PNG/WebP exactes en RGBA** ; 59 fichiers d'image contrôlés.
- **280 contrôles navigateur**, 93 captures dont 89 explicitement relues : les 26 dessins en jeu, fonds clair/sombre et vues mobile émulées ciblées. Le défaut initial de coupe des ailes a été corrigé puis recontrôlé.
- Bible : **76 feuilles / 85 tableaux** ; les 72 feuilles et 81 tableaux historiques sont conservés. Les rapports du classeur précisent les contrôles d'export, de réimport et de rendu.

Preuves : `docs/standalone/production-20261214-b/README.md`, `qa/technical-qa.json`, `qa/browser-qa.json`, `qa/native-image-qa.json` et `workbook-*.json`.

## Limites documentées

Les reconstructions et adaptations de pose/panorama sont décrites par dessin ; la fidélité artistique exacte 1:1 n'est pas certifiée. Vaggie sans ailes ne clôt pas VAR-004. Le décor intérieur de Pentious ne réalise pas le boss de machine. Les trois générations refusées (KeeKee, Razzle, Frank) ne sont pas comptées comme livrées. Aucun nouveau kit, cycle animé, test sur téléphone physique ou déploiement en production n'est revendiqué.
