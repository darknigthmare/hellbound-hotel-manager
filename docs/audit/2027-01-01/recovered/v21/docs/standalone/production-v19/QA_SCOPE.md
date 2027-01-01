# V19 — périmètre de QA

## Objet de la vérification

La QA porte sur les **sept nouveautés Hazbin Hotel pilote/S1** décrites dans le [registre V19](delivery-register.json), leur intégration à la galerie, aux familles de tenues et à l’arène du bar, ainsi que sur la conservation des **huit dessins V18 récupérés**. Le [README](README.md) détaille ces deux lots séparés.

Les résultats de commandes et d’exécution sont consignés dans [runtime-qa.json](runtime-qa.json). Les observations effectuées dans un navigateur, leurs captures et leurs limites sont consignées dans [browser-qa.json](browser-qa.json). Le présent document définit la portée des contrôles ; il ne remplace pas ces résultats. L’absence d’un rapport ou d’une observation doit rester une absence de preuve de validation.

## Niveaux de preuve

| Niveau | Preuve attendue | Portée de la conclusion |
|---|---|---|
| Référence | Source primaire identifiée, incarnation datée, fichier inspecté, cadrage et résolution connus | Établit les éléments effectivement visibles ; les parties masquées restent incertaines |
| Dessin sélectionné | PNG natif préservé, prompt et corrections conservés, comparaison directe et revue indépendante | Qualifie un dessin statique avec ses écarts déclarés |
| Export | Dimensions, SHA-256, mode RGBA, alpha et comparaison de tous les pixels PNG/WebP | Établit la fidélité de conversion et la transparence du fichier |
| Intégration | Chemins existants, entrée de galerie, famille de tenue ou identifiant d’arène résolus | Établit qu’un fichier est associé à la fonction attendue |
| Exécution | Vue réellement ouverte, image chargée, sélection observée, capture et erreurs consignées | Établit le comportement dans les conditions effectivement testées |

Les handoffs [pilote](pilot-handoff.json), [S1](s1-handoff.json) et [décor](environment-handoff.json) conservent la chaîne de provenance et les mesures d’export. Les trois revues indépendantes sont [pilote](pilot-independent-review.json), [S1](s1-independent-review.json) et [décor](environment-independent-review.json). Elles portent sur les fichiers et références qu’elles énumèrent ; une revue graphique seule ne valide pas les appuis au sol ou l’échelle dans l’arène.

## Couverture fonctionnelle à constater dans les rapports

| Surface | Périmètre | Preuve à conserver |
|---|---|---|
| Galerie | Les sept entrées V19 et les huit entrées V18 récupérées | Entrée visible, image chargée, titre/continuité/catégorie cohérents et consultation de l’asset sélectionné |
| Tenues pilote | Charlie, Vaggie et Angel Dust | Sélection de la bonne famille et chargement du WebP attendu ; silhouette entière et extrémités lisibles |
| Tenue S1 | Sir Pentious général S1E8 | Sélection de la variante militaire, queue entière, proportions de placement observées |
| Arène | `husk-bar-pilot` | Choix de l’arène, fond chargé, cadrage, sol, positions et appuis des combattants observés |
| Accessoires | Canard de Lucifer et enseigne BLACKJACK | Consultation en galerie, alpha exploitable, aucun fond rectangulaire ajouté |
| Reprise V18 | Deux costumes, deux archives narratives et quatre accessoires | Références et fichiers préservés ; séparation de ces éléments et de la couverture pilote/S1 |
| Parcours courant | Écrans et interactions réellement utilisés pendant la session de test | Résultats observés, erreurs et limitations de la session, sans extension à des parcours non exécutés |

Le bar est un décor sur **un seul plan illustré**. La QA ne doit pas lui créditer une nouvelle parallaxe. L’enseigne est un accessoire isolé de réserve ; sa présence dans la galerie ne prouve pas une couche supplémentaire dans le décor. Le canard reste un objet statique ; aucune animation de salto, mécanique interne ou flamme n’est livrée.

Les quatre costumes V19 comportent chacun une seule image statique. La sélection d’une tenue doit être distinguée de la présence de poses dédiées pour chaque action. Les fallbacks existants ne constituent pas de nouveaux dessins ni de nouveaux cycles d’animation.

## Contrôles techniques et données

Les rapports doivent identifier les commandes effectivement exécutées, leurs résultats, les éventuelles erreurs et les conditions de test. Les contrôles applicables comprennent l’existence des fichiers référencés, la cohérence des identifiants et catégories, la compilation et les vérifications automatisées réellement lancées. Aucun nombre de tests réussis, durée ou taux de réussite ne doit être ajouté à ce document avant observation.

Le [rapport de couverture des assets actifs](active-asset-coverage.json) doit permettre de distinguer une association de chemin et une observation de rendu. Les rapports du navigateur doivent préciser les vues et dimensions d’écran réellement vérifiées. Une vérification sur un viewport ne prouve pas le comportement sur les autres formats ; une capture d’une pose ne prouve pas toutes les actions, collisions ou animations.

Pour les fichiers graphiques, les vérifications documentées dans les handoffs concernent :

- La conservation du PNG natif sélectionné, sans nettoyage créatif des pixels hors imagegen.
- La conversion WebP lossless et la comparaison exacte de tous les pixels RGBA, y compris le RGB sous alpha nul.
- La distinction entre le décor opaque et les personnages/accessoires transparents.
- Les extrema d’alpha, pixels proches de la transparence et contours visibles, examinés sur fond clair et sombre.
- La présence des extrémités utiles : cheveux, doigts visibles, chaussures, queue, plume, bec et contour de l’enseigne.
- La conservation des tentatives écartées et des prompts de correction dans l’historique, sans les compter comme livrables supplémentaires.

Les couleurs RGB de pixels transparents peuvent produire un aperçu brut trompeur. Le contrôle du contour visible repose sur le compositing RGBA réel, sans normalisation silencieuse du master. Les petites marges, l’alpha quasi nul en périphérie et les écarts de proportions restent dans les observations des revues.

## Comptages et audit de couverture

Le cumul du [registre V19](delivery-register.json) est **164 entrées de galerie, 33 familles de tenues, 52 arènes, 115 bases standalone et 43 kits/combattants actifs**. V19 ajoute sept entrées de galerie, quatre costumes statiques et une arène. Les 115 bases et les 43 kits restent inchangés. La récupération V18 est comptée à part dans `recovery`, avec zéro nouvelle génération pendant cette reprise.

L’[audit réconcilié](pilot-s1-audit.json) contient **147 cibles**, dont **84 associées à des fichiers** et **63 sans fichier associé**. Il s’agit d’un inventaire de liens entre cibles et fichiers, sans pourcentage de complétude. Un portrait, une archive de concept ou un modèle d’une autre continuité ne ferme pas automatiquement une cible de corps entier ou une variante d’épisode. Les résultats de l’audit et ceux d’un test de gameplay ont des portées distinctes.

## Héritage des exclusions et refus

Une comparaison directe des `remaining` de [V18](../production-v18/delivery-register.json) et [V19](delivery-register.json) a confirmé l’égalité exacte des listes suivantes :

| Clé héritée | Valeurs V18 | Valeurs V19 | Omission constatée |
|---|---:|---:|---:|
| `noRetryTargetIdsV18` | 32 | 32 | 0 |
| `noRetryVariantIdsV18` | 3 | 3 | 0 |

Les trois variantes concernées sont `VAR-007`, `VAR-010` et `VAR-011`. Les refus historiques de pose, dont celui du crouch de Carmilla, restent explicités dans l’audit ; les poses déjà livrées et leurs fallbacks doivent être comptés séparément.

Le refus V19 de `charlie-pilot-shirt-2019-v2` figure dans `refusals` avec `imageProduced: false` et `retried: false`. La V1 sélectionnée existe et a été revue. La vérification de cette V1 ne transforme pas la correction refusée en succès ni en nouvelle image.

## Limites d’acceptation

Les sources des costumes et du canard sont de petites cellules vidéo primaires de 320 × 180 ; elles justifient la silhouette et les éléments visibles avec les limites enregistrées. Les références de production du bar apportent davantage de détail, mais le redraw comporte des écarts de cadrage, de position, de teinte et de lettrage. Le sommet du support de l’enseigne demeure partiellement non établi par son cadrage source.

La vérification graphique et les exports exacts permettent d’accepter des assets statiques documentés. **La fidélité à l’œuvre en 1:1 reste non certifiée.** La QA V19 ne revendique aucun nouveau cycle d’animation, kit, modèle complet pour un personnage manquant, reconstitution exhaustive d’un lieu ou couverture de chaque plan du pilote/S1. Toute conclusion d’exécution doit rester attachée aux preuves présentes dans `runtime-qa.json` et `browser-qa.json`.
