# Hazbin pilote et saison 1 — 12 illustrations V20 et suivi des manquants

## Pourquoi

Le jeu disposait de nombreux modèles de la série, mais plusieurs incarnations du pilote et lieux de la saison 1 n’avaient pas leur propre illustration. Certains objets étaient visibles dans une scène sans fichier isolé. Ce lot ajoute ces éléments en gardant distincts les modèles du pilote, la continuité de la série et les adaptations nécessaires au combat.

## Ce qui change

- Cinq tenues statiques du pilote deviennent sélectionnables : Husk, Niffty, Sir Pentious, Katie Killjoy et Tom Trench.
- Cinq arènes illustrées sont ajoutées : plateau 666 News du pilote, accueil du Happy Hotel du pilote, salle d’entraînement de Carmilla, pièce des canards de Lucifer et intérieur de Rosie’s Emporium.
- Deux accessoires isolés rejoignent la galerie : harpon de Vaggie du pilote et dague angélique de Niffty de S1E8.
- Les douze dessins sont présents dans la galerie, avec leurs sources, leur continuité et les détails reconstitués. Les PNG maîtres et leurs exports WebP sans perte sont conservés ; les cinq miniatures de décor sont des dérivés, pas des dessins supplémentaires.
- Le suivi passe à 176 entrées de galerie, 38 familles de tenues et 57 arènes. Le nombre de combattants actifs reste 43 ; aucun nouveau kit ou cycle d’animation n’est ajouté.
- La bible V19 et ses preuves de restauration sont récupérées. La bible V20 conserve cet historique et ajoute la production et l’audit actuels.

Le plateau 666 News retenu est la version corrigée avec cigarette barrée et projecteurs rouges. Le premier candidat et les autres candidats non retenus restent identifiés séparément dans les preuves de production.

## Sources et limites

Les plans du pilote officiel et les extraits officiels de la saison 1 guident les dessins. Les zones masquées sont reconstituées au mieux, conformément à la demande ; les références partielles ne sont pas traitées comme une interdiction de production. Les perspectives et sols dégagés des arènes relèvent de la simulation du jeu. Les tailles des combattants restent normalisées par le moteur et ne valident pas une échelle canonique.

La fidélité 1:1 absolue n’est pas certifiée. L’audit contient 148 cibles : 96 ont au moins un fichier associé et 52 n’en ont aucun. Un portrait, un ancien concept ou un dessin partiel ne suffit pas à clore une cible. Les demandes V20 pour Molly, Baxter, Arackniss et l’ange figurant aux ailes ocellées ont été refusées par l’outil de génération ; aucun fichier n’est compté pour ces demandes et elles n’ont pas été relancées.

## Vérification locale

- Vérification TypeScript et lint réussis.
- Suite complète : 440 tests réussis dans 51 suites.
- Compilation du manager et compilation du jeu autonome réussies.
- Contrôle du paquet autonome : 1 383 empreintes vérifiées.
- Couverture des assets actifs : 779 références vérifiées, aucune rupture ni divergence.
- Conservation des images : 12 paires PNG/WebP identiques après décodage RGBA.
- Recette navigateur : 48 contrôles sur ordinateur 1440 × 1000 et mobile émulé 390 × 844 ; zéro erreur de page, de console, de requête ou de réponse HTTP locale.
- Revue visuelle : 62 captures finales examinées, aucun défaut bloquant. Les cinq tenues et cinq arènes sont contrôlées via les sélecteurs usuels puis en entraînement, y compris après pause/reprise.

Les composantes de la commande globale `npm run qa` ont été menées à terme séparément après correction de deux problèmes initiaux. Le rapport ne présente pas l’invocation globale interrompue comme une réussite. Les corrections suivantes du harness et les tentatives initiales sont archivées séparément de l’acceptation finale. Aucun passage de CI distante V20 n’est revendiqué.

## Pièces de revue

- [Livraison V20](README.md)
- [Registre et empreintes](delivery-register.json)
- [Audit des manquants](PILOT_S1_AUDIT.md)
- [Rapport technique](technical-qa.json)
- [Recette navigateur](browser-qa.json)
- [Revue des captures](browser-visual-review.json)
- [Bible V20](../INFERNAL_VERSUS_BIBLE_V20.xlsx)
- [Vérification du classeur](workbook-qa.json)

## État de publication de cette préparation

Ce texte est un brouillon local pour la PR nº 8 de `darknigthmare/hellbound-hotel-manager`, branche `feat/infernal-versus-assets-20261124`. Deux tentatives de push V18/V19 ont été rejetées par le contrôle automatique d’approbation. Aucune autre tentative ni mise à jour distante n’a suivi. Les versions V18, V19 et V20 restent à publier après déblocage explicite ; le dernier commit distant vérifié est `2e85507976a3448e0e881f6eaa7678f7015705f7`.
