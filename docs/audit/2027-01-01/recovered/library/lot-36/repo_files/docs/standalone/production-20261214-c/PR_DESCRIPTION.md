## Pourquoi

Des personnages déjà inscrits au catalogue, leurs variantes et plusieurs lieux restaient sans illustration individuelle raccordée au jeu. Les lots A et B du 14 décembre étaient restés privés. Cette proposition rassemble leur contenu et le lot C sur la branche `feat/infernal-versus-continuation-20261214-c`, avec les références, les exports natifs et les preuves de validation locale.

## Ce que contient la branche

**36 dessins et 83 fichiers image retenus** sur les trois lots : **9 bases individuelles, 16 costumes statiques et 11 stages**, soit 36 PNG natifs, 36 WebP sans perte et 11 miniatures. Les fichiers de référence, captures de contrôle et versions remplacées sont comptés séparément.

Le lot C ajoute **10 dessins / 24 fichiers image** :

- **Six apparences** : Charlie en chemise du pilote, Husk du pilote, Vaggie de bataille avec deux ailes déployées, Lucifer sous forme cornue à six ailes, Alastor agrandi S1E5 et Charlie en veste de scène du pilote.
- **Quatre stages** : chambre de Charlie et Vaggie S1E7, salle de réunion de l’ambassade céleste S1E1, appartement de Blitzø S2E11 et bibliothèque de Stolas S2E1.
- Charlie en chemise et Husk sont **deux reconstitutions d’apparences V19/V20 déjà documentées**. Les anciens octets n’ont pas été retrouvés dans les emplacements vérifiés ; les masters C ont été générés depuis les références officielles et ne sont pas présentés comme des fichiers historiques récupérés.

Les 26 dessins A+B restent dans le cumul : neuf bases, dix costumes et sept stages. Le registre cumulatif relie chaque dessin à son lot et à ses preuves.

## Comportement obtenu

Les nouvelles apparences sont sélectionnables dans le vestiaire et utilisent les kits existants. Les apparences pilotes conservent `pilot_legacy` et un palier de filtre `season_1` accepté par l’interface. Les quatre nouveaux panoramas sont sélectionnables et affichés entiers avec des marges colorées.

Les pointes d’ailes initialement coupées sur mobile ont été corrigées par des plafonds de largeur de 44 cqw pour Vaggie et 51 cqw pour Lucifer, puis recontrôlées sur PC et mobile émulé. Charlie en veste utilise la V2 avec les boutons sur le pantalon noir et une coupe affinée ; la V1 est exclue du runtime.

Le runtime conserve **208 entrées : 45 kits individuels et 163 profils d’exhibition**. Le cumul atteint **124 identifiants couverts par un READY individuel ou une base entière de réserve, 62 stages, 174 entrées de réserve et 103 apparences statiques supplémentaires sélectionnables**. **84 identités distinctes restent sans base individuelle** — 85 identifiants de catalogue avant rapprochement de l’alias connu. Aucun kit, cycle animé ou personnage supplémentaire n’est créé par ces illustrations.

## Validation consignée

- **C : 10 / 10 comparaisons PNG/WebP exactes en RGBA décodé**, masters natifs conservés ; miniatures seules redimensionnées.
- **C : 200 contrôles navigateur réussis sur 20 exécutions finales**, avec 56 captures dont 33 explicitement relues. Les dix dessins ont été vérifiés dans le Dojo sur PC et mobile émulé. Les rapports finaux ne signalent aucune erreur de page, de console, de requête ou de réponse HTTP.
- Recette visuelle : pas de défaut bloquant. Deux observations mineures documentées : intitulés longs tronqués dans les sélecteurs, détails noirs d’Alastor peu contrastés sur certains fonds sombres.
- **Validation technique C réussie** : TypeScript, ESLint, **443 tests / 51 suites**, compilations manager et autonome, **1 397 empreintes** vérifiées. Les **1 393 fichiers publics** sont présents et copiés à l’identique ; aucun chemin actif ou de réserve cassé. Les six étapes de `npm run qa` ont été exécutées séparément avec leurs commandes et configurations ordinaires. Le premier lint (variable inutilisée dans le script Excel) a été corrigé ; les journaux et résultats sont dans `qa/technical-qa.json`.

Preuves : `docs/standalone/production-20261214-c/delivery-register.json`, `publication-register.json`, `qa/native-image-qa.json`, `qa/browser-qa.json`, `qa/visual-review.json` et `historical-recovery-audit.json`. Les validations historiques A+B restent dans leurs dossiers propres et ne sont pas présentées comme de nouveaux essais C.

La bible Excel complète passe à **80 feuilles et 89 tableaux**, en conservant les 76 feuilles et 85 tableaux précédents. Quatre onglets C ajoutent inventaire, accès au jeu, provenance et manquants ; 19 formules et 2 850 cellules ont été comparées après réimport, et 19 vues rendues ont été inspectées.

## Limites à conserver dans la revue

La fidélité artistique exacte 1:1 n’est pas certifiée. Certaines références sont partielles ou de faible définition ; les poses, parties masquées et sols incluent des reconstructions déclarées. Les détails d’ailes de Vaggie s’appuient sur une reproduction secondaire HD, les captures officielles conservées documentant seulement le contexte de repousse/vol.

Les poses sont statiques ; le miroir du second combattant inverse les détails asymétriques. Alastor agrandi ne reçoit aucune mécanique de géant. La recette utilise le serveur Vite et un viewport mobile émulé, sans essai sur appareil physique, certification de performance, match complet, nouvelle animation, audio ou réseau. Sera reste écartée faute de référence primaire complète ; les refus historiques sont conservés.

## Statut de cette proposition

**Description préparée localement ; aucune PR créée et aucun push effectué.** Le dépôt cible est `darknigthmare/hellbound-hotel-manager`, depuis la base distante vérifiée `77fc3a5925511e3bfafe19cf61b7157ad94bce7c`. La revue automatique d’approbation du tour précédent a rejeté la publication externe, faute d’autorisation utilisateur suffisamment explicite sur le contenu et la destination. Le blocage reste consigné dans `publication-status.json` ; aucun contournement ni nouvelle tentative n’est effectué ici.
