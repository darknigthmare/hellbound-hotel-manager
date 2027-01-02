# V17 — quatre accessoires statiques et galerie vérifiée

<!-- V17_DELIVERY_START -->

Cette continuation ajoute **quatre accessoires isolés** : **la canette bleue de Spring Broken, le moteur hors-bord d’Unhappy Campers et deux trophées muraux de Crimson corrigés en V2**. La galerie passe de **145 à 149 créations**. Ces objets sont des réserves statiques ; aucun personnage entier, kit, costume, stage, projectile jouable ou cycle animé n’est ajouté.

**Six générations ont produit quatre dessins retenus et deux candidats de trophées écartés puis corrigés.** La plaque à cornes retrouve son contour rectangulaire ; la mâchoire retrouve sa forme verticale festonnée et son groupement de dents. Les deux anciens masters restent conservés, avec leurs exports archivés hors du dossier public. Ils ne comptent pas comme livraisons acceptées.

Le lot accepté comprend **4 PNG natifs et 4 WebP sans perte : 8 fichiers / 4 672 320 octets**. Les quatre conversions sont identiques aux masters en RGBA. Références, silhouettes et compositions alpha ont été relues ; les limites de proportions, couleurs et détails fins sont conservées. La fidélité artistique 1:1 n’est pas certifiée.

- [Production V17 : portée, sources et limites](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/README.md).
- [Registre final de production](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/delivery-register.json).
- [Revue artistique et candidats écartés](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/independent-visual-review.json).
- [Corrections : prompts exacts, sources et empreintes](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/trophy-corrections.json).

### Preuves techniques et navigateur

**Le bundle testé provient de Quality gate nº 103**, [run 45948785155](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45948785155), au commit **`d56202b178d1ecd8cab7e3a4a876aa50501be815`**. `npm run qa` passe : **439 tests / 51 suites**, TypeScript, ESLint, builds manager et standalone, puis **1 350 empreintes de distribution**. Le packaging conserve les sources runtime validées. Voir le [rapport technique](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/runtime-qa.json).

**La recette navigateur s’exécute séparément dans Gallery nº 3**, [run 45952367618](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45952367618), avec la tête de workflow **`8c0f9953ac798838f354399c029c79e1d139ffd7`**. Elle sert le bundle nº 103 intact et passe **14 contrôles**, avec **20 captures toutes inspectées**, en **1440 × 1000** et **390 × 844 mobile émulé**. Recherche, catégorie Accessoires, quatre images entières, liens de référence, fermeture et retour du focus, maintien S1 et exclusion des trois props S2 sont vérifiés. **Aucune erreur de page, console, réponse HTTP locale ou requête échouée** n’est observée. Les [résultats bruts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/browser-gallery-qa.json) et la [revue visuelle](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/browser-visual-review.json) conservent les limites : captures de viewport avec défilement normal, aucun appareil physique, nouveau combat ou cycle animé testé.

Le premier artifact unique du run nº 102, de **963 249 821 octets**, dépassait la limite de **512 MiB** du connecteur ; cet [échec](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/browser-artifact-transfer-initial-limit.json) reste conservé. Les deux artifacts fractionnés du run nº 103 ont été récupérés et vérifiés : ZIP, morceaux, **archive complète de 964 085 760 octets**, manifeste et 1 350 fichiers. Le [transfert réussi](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/browser-artifact-transfer.json) et l’[audit des 746 références actives](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/active-asset-coverage.json) ne signalent aucun fichier absent ou divergent. Les tentatives de navigateur local bloqué, de workflow rejeté et de sélecteur de harness corrigé restent archivées dans les sources V17 ; aucune correction du jeu n’a été nécessaire pour les surmonter.

### Finalisation et portée

Les quatre booléens `inGameChecked` sont passés de `false` à `true` après recette. La [comparaison du catalogue](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/catalogue-finalization.json) confirme que tous les autres champs sont identiques. La galerie ne lit pas ces booléens : ils enregistrent l’observation réalisée et ne modifient pas l’interface ou les règles. Le JSON étant importé, ses nouveaux octets peuvent toutefois changer le JavaScript compilé ; **l’identité des bundles compilés n’est pas revendiquée**. Le build observé demeure celui de nº 103. Le workflow temporaire de recette est retiré localement pour le commit final ; sa copie documentaire est conservée.

<!-- V17_FINAL_PUBLICATION_STATUS_START -->
**Publication Git finale vérifiée : commit [`2e85507`](https://github.com/darknigthmare/hellbound-hotel-manager/commit/2e85507976a3448e0e881f6eaa7678f7015705f7), [Quality gate nº 107 — succès](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45954281685).** Le job [140357041697](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45954281685/job/140357041697) confirme **439 tests dans 51 suites**, TypeScript, ESLint sans avertissement, les deux builds et **1 350 empreintes de distribution**. Le checkout de PR `2a0689f432afc25f2f588d52fecf63b465a6a095` possède le même arbre `6830fb0c0fb164966d2f8e243c9c256893e4499b` que ce commit final.

Les deux archives de distribution du run nº 107 sont publiées : part-00, ID `15178516592`, SHA256 `e345966c60cfd661f6ac1b48c564ad0fab724e9e1e91c830412cc00f1b6edd0a` ; part-01, ID `15177943296`, SHA256 `beb25a81068ef957066fe526a2aff2ac9b606456189c0f5b247aea0468d2627c`. Le classeur et sa relecture Drive sont vérifiés. La recette visuelle détaillée ci-dessous porte sur le bundle nº 103 ; le commit final enregistre ensuite quatre booléens de suivi et les documents, sans revendication d’identité des octets JavaScript compilés.
<!-- V17_FINAL_PUBLICATION_STATUS_END -->

La [Bible V17](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx) est vérifiée : **72 feuilles, 81 tableaux et 809 356 octets**. Elle ajoute Production V17 (quatre livraisons) et Cibles V17 (111 lignes de suivi), avec **220 parties historiques préservées**, dont **70 feuilles et 79 tableaux V16**. La [QA](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/workbook-qa.json) vérifie les six formules ajoutées, Artifact Tool, réimport, OOXML et rendus ; **aucun recalcul Excel natif n’est revendiqué**. Le [classeur Drive](https://docs.google.com/spreadsheets/d/10Yj1iCApht1WkmkI2ZpAZfsznSRoMjZU/edit?usp=drivesdk&ouid=102406458049746863092&rtpof=true&sd=true) est remplacé au même identifiant et dans le même dossier. Le téléchargement de contrôle est identique au fichier validé : **809 356 octets**, SHA-256 `d7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff`, selon la [preuve Drive](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v17/drive-publication.json). Les **115 bases, 43 kits, 51 arènes, 27 familles de costumes et 94 IDs / 93 identités sans base entière** restent inchangés. Le guide général et ses deux extensions sont présents : **68 rubriques** documentées et **sept déblocages optionnels intégrés en V15**, conservés sans nouvelle validation de ces parcours par cette recette de galerie. Les systèmes d’équipe et bonus futurs restent distincts des fonctions livrées.

<!-- V17_DELIVERY_END -->

## Reprise vérifiée des livraisons V14 à V16

La description de la PR était restée en V13. Les fichiers V14, V15 et V16 sont déjà publiés : le point de départ de cette reprise est [`28c98cf1fa67`](https://github.com/darknigthmare/hellbound-hotel-manager/commit/28c98cf1fa67fa02c7f7565a231059d57f872d50). Ces trois lots ajoutent **14 dessins statiques** depuis V13, avec leurs masters, exports, références et rapports.

| Lot publié | Contenu effectivement livré |
| --- | --- |
| [V14](https://github.com/darknigthmare/hellbound-hotel-manager/blob/28c98cf1fa67fa02c7f7565a231059d57f872d50/docs/standalone/production-v14/README.md) | **7 dessins** : trois costumes sélectionnables (Blitzø flashback, Millie et Moxxie en robe), deux arènes (boutique de The Full Moon, salle à manger de Crimson) et deux accessoires de galerie. |
| [V15](https://github.com/darknigthmare/hellbound-hotel-manager/blob/28c98cf1fa67fa02c7f7565a231059d57f872d50/docs/standalone/production-v15/README.md) | **5 dessins** : Queef en base entière de réserve, Roo et Top Hat Demon en portraits, Eve et Lilith en silhouettes narratives. Guide et extensions contextualisés, sept règles de déblocage optionnelles. |
| [V16](https://github.com/darknigthmare/hellbound-hotel-manager/blob/28c98cf1fa67fa02c7f7565a231059d57f872d50/docs/standalone/production-v16/README.md) | **2 portraits** : Gerald et Rick dans Barbie’s Bad Day. Les deux modèles entiers restent à produire. |

L’état V16 comprend **115 bases autonomes, 43 kits actifs, 51 arènes, 27 familles de costumes et 145 fiches de galerie**. Il reste **94 identifiants / 93 identités distinctes sans base entière**. Parmi ces 14 dessins, seule Queef clôt une lacune de base autonome ; portraits et silhouettes narratives sont comptés séparément.

La [bible V16](https://github.com/darknigthmare/hellbound-hotel-manager/blob/28c98cf1fa67fa02c7f7565a231059d57f872d50/docs/standalone/INFERNAL_VERSUS_BIBLE_V16.xlsx) contient **70 feuilles et 79 tableaux**. Son exemplaire [Drive](https://docs.google.com/spreadsheets/d/10Yj1iCApht1WkmkI2ZpAZfsznSRoMjZU/edit) utilise le même identifiant de fichier. L’empreinte du classeur V16 est `5a4c82a521c4bfb90bf91485a2c531e0cb047ded7d8535e0f798cd0ad109c704` pour **786 503 octets**.

## Guide de combat et deux extensions : intégration confirmée

Le [point d’entrée des guides](https://github.com/darknigthmare/hellbound-hotel-manager/blob/28c98cf1fa67fa02c7f7565a231059d57f872d50/docs/standalone/COMBAT_GUIDES.md) relie les trois originaux conservés dans `docs/standalone/references/` à leur adaptation Hazbin Hotel / Helluva Boss. Leurs tailles et SHA-256 ont été recalculés depuis les contenus du commit V16 et correspondent au [manifeste des sources](https://github.com/darknigthmare/hellbound-hotel-manager/blob/28c98cf1fa67fa02c7f7565a231059d57f872d50/docs/standalone/guide-extensions-20261127/source-manifest.json).

- Guide général v1.0 : **sections 00–29**, intégré depuis V4.
- Extension 01 : **sections 30–49**, taunts, sélection/désélection, partenaires, assistances, relais, techniques et fins d’équipe, entités et bonus.
- Extension 02 : **sections 50–67**, silhouettes/sceaux, conditions de déblocage, accès aux costumes/arènes/modes et conception des droits d’abonnement.

L’[annexe contextualisée](https://github.com/darknigthmare/hellbound-hotel-manager/blob/28c98cf1fa67fa02c7f7565a231059d57f872d50/docs/standalone/guide-extensions-20261127/INFERNAL_VERSUS_EXTENSIONS_01_02.md) couvre **68 sections au total**, **16 fiches supplémentaires**, **8 duos**, **10 concepts de bonus** et **40 cas de recette**. Les systèmes conçus restent distingués des fonctions jouables.

Le [module livré en V15](https://github.com/darknigthmare/hellbound-hotel-manager/blob/28c98cf1fa67fa02c7f7565a231059d57f872d50/docs/standalone/guide-extensions-20261127/runtime-integration.json) rend optionnel le déblocage de **Lucifer, Stolas, deux costumes Bodyguard, deux arènes et Boss Rush**. Il est désactivé par défaut. Les slots expliquent les conditions, la sélection est revérifiée au lancement, le dojo prête les contenus et les parcours déjà engagés restent reprenables. Les tenues sont figées pendant chaque duel.

Les nouvelles assistances, relais, supers collectives, fins d’équipe, projectiles persistants, bonus jouables et hub d’Archives restent à réaliser. Aucune intégration Patreon ni droit commercial actif n’est annoncé.

## Validation du point de départ V16

Sur le SHA `28c98cf1fa67fa02c7f7565a231059d57f872d50`, [**Quality gate #101**](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45921149012) est terminée avec succès et le [statut Vercel](https://vercel.com/darknigthmares-projects/hellbound-hotel-manager/373SfCN6WMpD6GYoToWkXTG6pxu6) est réussi. Le rapport V16 consigne **439 tests dans 51 suites** et les builds manager/standalone réussis.

Ces preuves établissent la base publiée. La validation propre aux changements V17 sera liée à son nouveau commit. Les exports sans perte conservent les pixels des masters ; aucune certification artistique 1:1 n’est déduite de cette conversion.

---

<details>
<summary>Historique intégral conservé — V13 et livraisons antérieures</summary>

# V13 — sept dessins statiques, deux nouvelles arènes

Cette vague poursuit la production à partir de références primaires qualifiées et conserve l’historique de la PR. Elle ajoute **7 dessins acceptés**, livrés en **7 PNG natifs, 7 WebP sans perte et 2 miniatures**. Deux essais Tilla écartés restent archivés séparément. Les conversions WebP sont identiques aux masters décodés en RGBA ; cela ne constitue pas une certification canonique 1:1.

## Ce qui change

| Ajout | Résultat dans le jeu |
|---|---|
| Vikki, portrait Queen Bee S1 | Nouvelle archive en buste dans la galerie. |
| Tilla, portrait Nightmare | Nouvelle archive en buste, badge **PRODUIT OFFICIEL** et provenance explicite ; incarnation dans un épisode non confirmée. |
| D.H.O.R.K.S., salle de surveillance S1 | Nouvelle arène à un plan, fond entier contenu ; sol avant adapté au duel. |
| Unhappy Campers, hangar à bateaux S2 | Nouvelle arène à un plan ; quai de combat prolongé et géométrie AU explicitée. |
| Gobelet rouge Spring Broken | Accessoire statique en réserve. |
| Panneau du bouton rouge D.H.O.R.K.S. | Accessoire statique en réserve. |
| Carafe de la chambre d’Asmodeus | Accessoire statique en réserve. |

Le jeu passe de **47 à 49 arènes** et de **128 à 133 fiches de galerie**. Les **114 bases entières**, **43 kits jouables** et **24 familles de costumes** restent inchangés ; **95 IDs / 94 identités distinctes** n’ont toujours pas de base entière. Les 128 fiches antérieures sont préservées. Aucun nouveau cycle d’animation ni kit n’est ajouté.

Tilla reste un personnage d’archive. Sa continuité est `official_merchandise_undated` ; le filtre `season_2` constitue un plafond conservateur, sans dater le produit ni lui attribuer un épisode.

## Validation et limites

- **413 tests dans 47 suites**, typage, lint, deux builds, packaging et **1 330 empreintes** de distribution vérifiées. **726 chemins actifs**, aucune référence cassée.
- **184 assertions d’interaction**, **16 contrôles d’intégrité** et **56 captures relues** sur ordinateur et mobile émulé. Les sept créations sont couvertes dans les deux formats, dont quatre combats réels d’entraînement avec déplacement et pause/reprise.
- La preuve navigateur rassemble **six segments terminés**, pas une session continue. La galerie desktop et les segments mobiles retenus utilisent Chromium avec GPU désactivé. Les anciennes tentatives interrompues restent archivées ; la cause des défaillances natives n’est pas établie. Les longues sessions de galerie, le défilement intégral des 133 fiches, les appareils physiques, les autres navigateurs et la stabilité audio ne sont pas certifiés.
- Les deux interruptions locales de validation technique sont conservées. La passe complète a réussi en lançant chaque build dans un processus distinct. Les mêmes portes de validation ont été exécutées localement ; `npm run qa` n’a pas été lancé comme commande unique.

## Bible et preuves

La bible contient **58 feuilles et 67 tables**. Les **178 composants historiques contrôlés**, dont les **56 feuilles et 65 tables** de la V12, sont identiques octet pour octet. Dix vues ont été relues ; six formules donnent les valeurs attendues et deux plages rendues depuis le fichier complet correspondent exactement aux aperçus acceptés. Microsoft Excel natif n’a pas été exécuté.

Le XLSX a remplacé la V12 dans **le même fichier Drive**. Son téléchargement intégral après publication est identique au classeur relu : **674 412 octets**, SHA-256 `5a365b5483c40641670dd4b5520dbab42389f4769488b137e4aedbcd563f098b`.

- [Dossier V13 : livraison, sources, limites et vérifications](https://github.com/darknigthmare/hellbound-hotel-manager/blob/0ce3b069e738bbcae50b268806396ca2e65c1bad/docs/standalone/production-v13/README.md)
- [Registre final](https://github.com/darknigthmare/hellbound-hotel-manager/blob/0ce3b069e738bbcae50b268806396ca2e65c1bad/docs/standalone/production-v13/delivery-register.json)
- [QA technique](https://github.com/darknigthmare/hellbound-hotel-manager/blob/0ce3b069e738bbcae50b268806396ca2e65c1bad/docs/standalone/production-v13/runtime-qa.json)
- [QA navigateur](https://github.com/darknigthmare/hellbound-hotel-manager/blob/0ce3b069e738bbcae50b268806396ca2e65c1bad/docs/standalone/production-v13/browser-qa.json)
- [Bible V13 en Excel](https://github.com/darknigthmare/hellbound-hotel-manager/blob/0ce3b069e738bbcae50b268806396ca2e65c1bad/docs/standalone/INFERNAL_VERSUS_BIBLE_V13.xlsx)
- [QA du classeur](https://github.com/darknigthmare/hellbound-hotel-manager/blob/0ce3b069e738bbcae50b268806396ca2e65c1bad/docs/standalone/production-v13/workbook-qa.json)
- [Publication Drive et comparaison du téléchargement](https://github.com/darknigthmare/hellbound-hotel-manager/blob/0ce3b069e738bbcae50b268806396ca2e65c1bad/docs/standalone/production-v13/drive-publication.json)
- [Bible — même fichier Drive](https://docs.google.com/spreadsheets/d/10Yj1iCApht1WkmkI2ZpAZfsznSRoMjZU/edit)

## Contrôles distants du commit V13

Commit publié : [`0ce3b069e738`](https://github.com/darknigthmare/hellbound-hotel-manager/commit/0ce3b069e738bbcae50b268806396ca2e65c1bad). Son arbre correspond exactement au lot vérifié.

- **GitHub Actions — Quality gate #98 : succès.** Les huit étapes du job `verify` sont passées, dont l’exécution de la commande standard `npm run qa`. [Consulter le run](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45894592218).
- **Vercel : READY**, sur ce même commit. [Ouvrir l’aperçu du jeu](https://hellbound-hotel-manager-9hci2cfwu-darknigthmares-projects.vercel.app/combat.html). La protection par connexion Vercel du projet reste active pour cet aperçu.

Les 56 captures de recette proviennent du bundle validé servi localement ; leur portée et leurs limites sont détaillées dans le rapport navigateur. La PR reste ouverte à la revue.

---

## Historique conservé avant V13

## V12 — 8 nouveaux dessins statiques, intégration et bible

Cette continuation complète deux bases de personnages auparavant incomplètes et ajoute un lieu distinct, avec des objets séparés documentés. Les anciennes livraisons et leurs preuves restent conservées.

### Changements

- **Gigi et Russ** : deux bases entières de soutien en réserve, chacune issue de références primaires de *Queen Bee*. Correction explicite des anciennes descriptions V7 qui identifiaient d’autres figurants.
- **Mammon · Couloir des coulisses** : nouvelle arène S2 à un seul plan, fond et miniature. Les deux caisses de stockage sont des objets de réserve et ne sont pas ajoutées au couloir vide.
- **Trois accessoires de production** : briquet fermé de Blitzø, couteau de Millie et fusil de Moxxie. Le portfolio primaire qualifie les designs ; l’épisode précis reste non confirmé. Le badge « Planche de production » et la note de provenance rendent cette limite visible.
- **8 PNG natifs + 8 WebP lossless + 1 miniature**, soit **17 fichiers image / 12 046 957 octets**. Les huit exports conservent exactement les pixels RGBA de leurs masters.
- Registre, plan de production et bible V12 actualisés. Totaux : **114 bases**, **128 fiches de galerie**, **47 arènes**, **43 kits** et **24 familles de costumes**. Il reste **95 IDs / 94 identités** sans base entière.
- Le filtre des lacunes historiques compare maintenant le champ `id` des objets ; les éléments déjà résolus sont archivés avec leurs preuves. Aucun nouveau kit ni cycle animé.

### Vérifications locales

<!-- V12_LOCAL_VALIDATION -->
- Revue artistique indépendante des **8 masters**, transparence et **parité RGBA des 8 exports** vérifiées.
- **717 chemins d’assets**, aucun fichier manquant.
- **413 tests / 47 suites**, typage et lint réussis.
- Builds manager et standalone réussis ; **1 321 empreintes** de distribution vérifiées. Les builds locaux suivent la configuration Vite normale avec des liens physiques pour les fichiers publics afin d’éviter des copies inutiles.
- **171 contrôles navigateur**, **54 captures toutes inspectées**, huit dessins vus en desktop **1440×1000** et mobile tactile émulé **390×844**, deux combats. Zéro erreur console/page/HTTP/requête, zéro débordement horizontal. **184 fichiers runtime** inchangés.
- Bible **56 feuilles / 65 tableaux**, avec **54 feuilles et 63 tableaux historiques préservés octet pour octet**. Six formules recalculées, dix plages rendues inspectées. Les deux nouveaux onglets sont **Production V12** et **Cibles V12**.
- Première erreur de configuration lint et erreur de classification 8/7 dans la synthèse archivées puis corrigées. Les contrôles bruts du navigateur et les captures sont inchangés ; les rapports et le classeur finaux distinguent sept fiches de galerie et un fond.
<!-- /V12_LOCAL_VALIDATION -->

### Publication

<!-- V12_PUBLICATION -->
- Commit publié : [`bdcf1f2ec32f`](https://github.com/darknigthmare/hellbound-hotel-manager/commit/bdcf1f2ec32f3a8228b4b0bca0c61b7fdd06e963), parent `771b7cdd98a5663975d9d7c7459a693283665082`.
- Arbre distant **identique** à l’arbre local vérifié : `6b21bd5951e3b7db82df64012ec20e3f77135209`. **175 chemins / 172 blobs uniques** transférés avec comparaison des SHA ; ref avancée avec contrôle du SHA attendu et sans forçage. Checkout local propre et aligné sur le commit publié.
- [Bible V12 — même fichier Drive](https://docs.google.com/spreadsheets/d/10Yj1iCApht1WkmkI2ZpAZfsznSRoMjZU/edit) remplacée puis téléchargée à nouveau : **656 556 octets identiques** au classeur validé, SHA-256 `f3a454dd6e87171336c6741997bb81ac5d9d96d544127d381b4aef60c693e2bd`.
- **CI [Quality gate #97](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45874335966) : SUCCESS**, sur ce SHA exact ; job `verify` et commande `npm run qa` réussis.
- **Vercel : READY**, déploiement `dpl_GT9fMZjRrMyky4Jin8ufZeU7HyLT` rattaché au même SHA. [Aperçu du jeu](https://hellbound-hotel-manager-oeh9o8sm6-darknigthmares-projects.vercel.app/combat.html) — accès Vercel protégé. La requête HEAD anonyme est redirigée HTTP 302 vers `vercel.com/sso-api`. READY valide le build ; la QA visuelle documentée reste celle du navigateur local.
<!-- /V12_PUBLICATION -->

### Limites conservées

Les détails fins de Gigi et Russ proviennent de cellules natives de faible résolution ; la fidélité artistique 1:1 n’est pas certifiée. Les surfaces planes masquées de la caisse basse sont prolongées et cette adaptation est documentée. Les trois accessoires de production utilisent le plafond de filtre S2 par prudence, sans attribution canonique à S2. Le fusil de Blitzø a été refusé par le générateur (requête `2e209257-088e-48e3-b15c-47f716d0a09a`) : aucun fichier livré, aucune relance.


<details>
<summary>Historique des livraisons précédentes — V10/V11 et antérieures</summary>

## Reprise finalisée — V10 et V11

La production restée locale est désormais raccordée au jeu et documentée. Cette continuation ajoute **18 dessins statiques distincts** depuis V9 : trois bases entières, trois costumes, trois fonds d’arène et neuf autres dessins (trois portraits et six objets). Elle conserve les références, les candidats remplacés et les preuves de validation dans l’historique.

### Résultat

| Mesure | V9 | Livraison V11 |
| --- | ---: | ---: |
| Bases autonomes | 109 | **112** |
| Identifiants sans base entière | 100 | **97** |
| Identités distinctes sans base, après alias connu | 99 | **96** |
| Kits actifs | 43 | **43** |
| Familles de costumes | 21 | **24** |
| Arènes | 43 | **46** |
| Fiches de galerie | 106 | **121** |

**V10 — 11 dessins :** Melissa, Loo Loo, Crymini historique 2017 ; costumes statiques de Loona dans Queen Bee, Moxxie dans Truth Seekers et Charlie au combat final S1 ; chambre d’Asmodeus et vision de Noël de Blitzø ; console, candélabre et boule à neige séparés.

**V11 — 7 dessins :** portraits partiels de Molly historique 2015, Mister Butler et Better Than Blitzo Guy ; salle de consultation de Sloth avec son conteneur séparé ; BOZO AWARD et trophée central au masque de clown. Les portraits ne sont pas comptés comme des bases entières. Le petit majordome refusé reste distinct de Mister Butler et n’est pas relancé.

Les 18 PNG natifs, 18 WebP principaux sans perte et 3 miniatures représentent **39 fichiers / 33 957 079 octets**. Les conversions WebP restituent exactement les pixels de leurs masters ; la fidélité artistique 1:1 aux références n’est pas certifiée. Aucun nouveau cycle animé ou kit jouable n’est ajouté. La correction d’entrée tactile V10 évite qu’un clic de détail zéro réactive un bouton après son relâchement, tout en conservant l’activation sans pointeur.

### Preuves et classeur

- [Livraison V10](https://github.com/darknigthmare/hellbound-hotel-manager/blob/771b7cdd98a5663975d9d7c7459a693283665082/docs/standalone/DELIVERY_STATIC_V10_2026-11-26.md) et [livraison V11](https://github.com/darknigthmare/hellbound-hotel-manager/blob/771b7cdd98a5663975d9d7c7459a693283665082/docs/standalone/DELIVERY_STATIC_V11_2026-11-26.md).
- [Registre V11 final](https://github.com/darknigthmare/hellbound-hotel-manager/blob/771b7cdd98a5663975d9d7c7459a693283665082/docs/standalone/production-v11/delivery-register.json), [sources V11](https://github.com/darknigthmare/hellbound-hotel-manager/blob/771b7cdd98a5663975d9d7c7459a693283665082/docs/standalone/production-v11/README.md) et [plan d’extension](https://github.com/darknigthmare/hellbound-hotel-manager/blob/771b7cdd98a5663975d9d7c7459a693283665082/docs/standalone/extension-plan.json).
- Bible V11 : **54 feuilles / 63 tableaux**, 638 528 octets. **52 feuilles, 51 relations et 61 tableaux V10 préservés octet par octet** ; neuf vues rendues relues, six nouvelles formules vérifiées, zéro erreur de formule. Excel natif non exécuté.
- [Même fichier Drive, mis à jour en V11](https://docs.google.com/spreadsheets/d/10Yj1iCApht1WkmkI2ZpAZfsznSRoMjZU/edit?usp=drivesdk&ouid=102406458049746863092&rtpof=true&sd=true) : téléchargement complet comparé octet par octet, SHA-256 `c5ce2434fe38ceeb9d627d0ce511573bc4e7a2b7c7da8db0928e044b912612c0`.
- Archive de reprise : **456 fichiers uniques + 3 fichiers d’accompagnement**, 582 correspondances source/destination vérifiées. Les candidats remplacés restent exclus des dessins retenus.

### Validation

**Locale :** 413 tests / 47 suites, TypeScript, ESLint et deux builds réussis ; 708 chemins d’assets actifs sans référence cassée et 1 312 empreintes de distribution vérifiées. Les builds locaux utilisent `copyPublicDir:false` puis des liens physiques vers les fichiers publics ; cette procédure n’est pas présentée comme la commande unique `npm run qa`.

**Navigateur :** V10, 352 contrôles / 11 dessins / 68 captures dont 51 inspectées ; V11, **170 contrôles / 7 dessins / 48 captures toutes inspectées**, zéro erreur réseau ou JavaScript sur les parcours observés. Desktop 1440 × 1000 et mobile tactile émulé 390 × 844. Les proportions, l’ancrage et la parallaxe du conteneur sont contrôlés. Les deux erreurs de recette initiales V11 et leurs corrections sont conservées.

**Limites :** marges unies latérales sur desktop et bande unie supérieure du fond en portrait mobile ; destinations externes des liens non ouvertes pendant la recette. Le filtre S1/S2 vise fiches, roster et costumes ; les arènes gardent leur réglage S3 distinct. Aucun essai sur appareil mobile physique ni budget de performance exhaustif n’est revendiqué.

<!-- V11_REMOTE_VALIDATION_START -->
**Publication distante vérifiée :**
- Commit final : [`771b7cdd98a5663975d9d7c7459a693283665082`](https://github.com/darknigthmare/hellbound-hotel-manager/commit/771b7cdd98a5663975d9d7c7459a693283665082), parent V10 `e10beeef635c8ef490c1ef45e2359a44f56ee429`.
- [GitHub Actions — Quality gate nº 45864803526](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45864803526) : **success** sur ce SHA. Le job `verify` et l’étape complète **Type-check, test and build / `npm run qa`** sont terminés avec succès sous Node.js 22.
- [Déploiement Vercel](https://vercel.com/darknigthmares-projects/hellbound-hotel-manager/BbaKUQhPCEaRPwqjnbKmp4ou45s5) : **READY**, ID `dpl_BbaKUQhPCEaRPwqjnbKmp4ou45s5`, métadonnée Git égale au même SHA.
- [Aperçu Infernal Versus](https://hellbound-hotel-manager-hb7kzc8bc-darknigthmares-projects.vercel.app/combat.html) : connexion Vercel autorisée requise. La requête anonyme redirige vers le SSO ; aucun partage ni réglage de protection n’a été changé. Le contenu protégé n’a pas été testé en ligne ; la recette visuelle documentée reste locale.
- La copie de travail est propre et alignée sur le commit publié. Les jalons locaux initiaux sont conservés dans la branche locale de reprise ; leurs arbres correspondent exactement aux commits distants.
<!-- V11_REMOTE_VALIDATION_END -->

Les deux jalons de publication conservent des arbres identiques aux instantanés locaux vérifiés : V10 `a720f430d081c3e4ebd8b2ba35e8810ec9937c4d`, puis V11 `d10f9d595481e4a92a734c35c275bb22035a04a1`.

---

<details>
<summary>Historique V9 et versions antérieures — conservé intégralement</summary>

## Production statique V9 — 26 novembre 2026

Cette continuation publie la V8 récupérée, puis ajoute sept dessins statiques raccordés au jeu et documentés dans une bible vérifiée. Les identités, kits et cycles d’animation restent comptés séparément des illustrations.

### Contenu V9

- Lute après le final S1 : tenue sélectionnable, avec une seule illustration pendant les actions.
- Mère de Moxxie : portrait narratif à la taille ; la base entière reste manquante.
- Grimoire fermé de Stolas et peluche THING? : deux accessoires de galerie.
- Salon du bar de Beelzebub : nouvelle arène, fond et deux objets séparés. La cloison corrigée possède huit rangées et 38 ouvertures.

**7 dessins / 15 fichiers d’image** : sept PNG natifs, sept WebP sans perte et une miniature. Les trois candidats de cloison remplacés et les deux refus du générateur ne sont pas comptés comme livraisons.

### Résultat dans le jeu

**43 combattants, 43 arènes, 21 costumes sélectionnables et 106 entrées de galerie.** Les 109 bases autonomes sont conservées ; ce lot ajoute une incarnation et un portrait partiel, sans nouveau kit ni cycle animé. Les 100 IDs / 99 identités sans base autonome restent explicitement ouverts. Le débordement de la barre de commandes en portrait mobile est corrigé.

La V8 publiée apporte séparément **18 dessins / 38 fichiers**, dont neuf costumes, quatre incarnations narratives, deux arènes et trois accessoires. La reprise V8 + V9 représente donc 25 dessins retenus et 53 fichiers de production.

### Validation exécutée

- TypeScript, ESLint et **413 tests dans 47 suites** : réussis.
- Builds manager et standalone, packaging et **1 291 empreintes** : vérifiés.
- **687 chemins d’assets actifs** présents, aucune référence cassée.
- **99 contrôles Chromium** réussis sur bureau 1440 × 1000 et mobile tactile émulé 390 × 844 ; sept assets V9 explicitement couverts, six aperçus de galerie, filtrage S1/S2 et actions de Lute vérifiés. Aucune erreur JavaScript, réseau ou image cassée observée.
- Les builds locaux utilisent la configuration Vite avec copie publique désactivée, puis liens physiques vers les fichiers publics et contrôle d’intégrité. La commande unique `npm run qa` standard n’a pas été exécutée localement. Le [Quality gate GitHub](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45844918191) a ensuite exécuté cette commande avec succès sur le commit V9.
- La recette navigateur est locale et limitée aux parcours décrits ; elle ne certifie ni tous les appareils physiques, ni les performances, ni une fidélité artistique 1:1.

### Bible et rapports

La [bible V9](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/INFERNAL_VERSUS_BIBLE_V9.xlsx) contient **50 feuilles et 59 tableaux**. Les 48 feuilles et 57 tableaux historiques sont conservés à l’identique. La [version Drive](https://docs.google.com/spreadsheets/d/10Yj1iCApht1WkmkI2ZpAZfsznSRoMjZU/edit?usp=drivesdk&ouid=102406458049746863092&rtpof=true&sd=true) garde le même identifiant ; ses 602 294 octets ont été relus et comparés au fichier final.

[Rapport de livraison](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/DELIVERY_STATIC_V9_2026-11-26.md) · [Registre](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v9/delivery-register.json) · [Revue visuelle](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v9/independent-review-root.json) · [QA navigateur](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v9/browser-qa.json) · [QA technique](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v9/runtime-qa.json)

Leviathan et Belphegor ont été refusés par le générateur : aucun fichier livré, aucune relance. Les limites des références de Lute, du portrait partiel et de la reliure du grimoire sont conservées dans le registre.

### Publication vérifiée

V8 récupérée : [508923b](https://github.com/darknigthmare/hellbound-hotel-manager/commit/508923b4e9137523c1e97d5b05f6ee1e6241421a). V9 : [241d43a](https://github.com/darknigthmare/hellbound-hotel-manager/commit/241d43ad6b95c7a10fe05155f35c0990c165b771). L’arbre V9 publié est identique au lot local testé : `7e21f39032470c4bed35ac043f9bbc02ed468542`. Les 53 chemins du lot ont été vérifiés ; aucun fichier historique supprimé.

### Prévisualisation V9

[Ouvrir Infernal Versus V9](https://hellbound-hotel-manager-ogzgkock9-darknigthmares-projects.vercel.app/combat.html). Le déploiement Vercel est READY et ses métadonnées pointent exactement sur le commit `241d43ad6b95c7a10fe05155f35c0990c165b771`. L’aperçu est protégé : une connexion Vercel est requise.

<details>
<summary>Historique de la PR jusqu’à V7</summary>

## Production statique V7 — 26 novembre 2026

Le catalogue comptait **126 IDs sans base autonome** au début de cette continuation. Cette mise à jour réduit ces lacunes avec des dessins distincts, leurs références et leurs limites, tout en séparant les nouvelles illustrations des kits jouables et des animations.

La V7 livre **45 dessins retenus : 44 nouveaux et la correction d’Apple**, soit **93 fichiers d’image** — 45 PNG maîtres, 45 WebP sans perte et 3 miniatures. Le lot comprend 26 bases, 2 incarnations/costumes, 2 archives narratives, 4 machines/constructions, 1 accessoire et 9 dessins d’arène. Ces derniers forment trois décors : façade et parvis de Sloth, désert australien S3 et hall vitré des enchères S3, chacun avec un fond et deux éléments séparés.

Les totaux atteignent **109 bases autonomes, 84 entrées de galerie et 40 arènes**. Le roster conserve ses 43 kits et le manager ses huit arènes ; aucun cycle animé n’est ajouté. Apple garde son identifiant et son historique. Les archives de Loona au refuge et de Fizz avant l’accident restent narratives ; le buste de Loona ne compte pas comme corps entier. Le dragon de glace initial ne couvre pas la configuration multi-têtes.

Les deux décors S3 nécessitent une **activation explicite**, enregistrée dans la sauvegarde et appliquée à la sélection, aux parcours et à la galerie. Les anciennes sauvegardes les gardent masqués. La bible V7 compte **46 feuilles, dont les 43 feuilles historiques préservées**, avec trois nouvelles vues de production, de cibles et de références.

### Validation locale

**413 tests dans 47 suites**, TypeScript et ESLint passent. Le contrôle runtime couvre **659 chemins sans référence cassée** ; les **1 263 empreintes de fichiers de distribution** sont vérifiées. Les PNG et WebP retenus ont les mêmes pixels décodés, et les maîtres correspondent aux revues indépendantes.

Deux builds standard ont été interrompus avec le code 137 pendant la copie des images. Le contournement mémoire local documenté utilise une configuration Vite temporaire désactivant cette copie, puis assemble les mêmes ressources publiques par liens physiques vérifiés. Les builds manager et standalone passent ainsi ; cela ne constitue pas une réussite de la commande standard `npm run qa` dans cet environnement.

### Couverture et limites

**9 demandes ont été refusées par le générateur**, sans sortie comptée ni relance. Il reste **100 IDs, soit 99 identités distinctes, sans base autonome**, avec leur motif individuel. Le bureau VoxTek et le hall des enchères restent des vues partielles. La fidélité artistique **1:1 n’est pas certifiée** ; validation visuelle en navigateur et performances mobile **non exécutées**.

Détails : [rapport](https://github.com/darknigthmare/hellbound-hotel-manager/blob/daae49839972f31a1d55cbbe2942c1b0c7abe304/docs/standalone/DELIVERY_STATIC_V7_2026-11-26.md), [registre](https://github.com/darknigthmare/hellbound-hotel-manager/blob/daae49839972f31a1d55cbbe2942c1b0c7abe304/docs/standalone/production-v7/delivery-register.json), [validation](https://github.com/darknigthmare/hellbound-hotel-manager/blob/daae49839972f31a1d55cbbe2942c1b0c7abe304/docs/standalone/production-v7/validation.json).

Vérification distante : **[Quality gate nº93 — succès](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45734689373)** sur le commit `daae49839972f31a1d55cbbe2942c1b0c7abe304`. **[Prévisualisation du jeu — READY](https://hellbound-hotel-manager-kth4yvmrx-darknigthmares-projects.vercel.app/combat.html)** sur ce même commit ; cible preview, framework Vite. Le contrôle visuel en navigateur reste non exécuté.

Le [classeur Drive V7](https://drive.google.com/file/d/10Yj1iCApht1WkmkI2ZpAZfsznSRoMjZU) a été remplacé au même identifiant : 570 951 octets. La copie relue est identique au fichier validé (SHA256 `8c0e2d2f09011c2ef6e19c6a86cc22cab270e9923f33d311b725dc5ff88cbea9`).

---


## Historique conservé — jusqu’à V6

## Livraison V6 du 25 novembre 2026

Cette reprise complète six bases individuelles manquantes, isole la machine-portail D.H.O.R.K.S. et ajoute deux décors. **9 dessins distincts / 20 fichiers d’image** sont intégrés depuis `8d34176` : 9 PNG maîtres, 9 WebP sans perte et 2 miniatures. Les premières versions remplacées et les refus ne sont pas comptés comme des livraisons supplémentaires.

### Publication vérifiée

Commit publié : [`b0e76e3`](https://github.com/darknigthmare/hellbound-hotel-manager/commit/b0e76e35edfda695ec788bce67823073980d9217). Le tree Git distant correspond exactement au tree local validé.

- [Quality gate GitHub nº 92](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45712612653) : **réussi**.
- Vercel : **READY** sur ce commit.
- [Ouvrir Infernal Versus](https://hellbound-hotel-manager-jyzski4ig-darknigthmares-projects.vercel.app/combat.html) : entrée HTML vérifiée **HTTP 200**, titre du jeu et script de démarrage présents. Ce contrôle HTTP ne remplace pas la revue navigateur indiquée ci-dessous.

### Production et intégration

| Domaine | Livraison V6 |
| --- | --- |
| Bases Helluva S1 | Josh, Coco, Apple, Kat, Milky, Kiki — galerie de réserve |
| Machine Helluva S2 | Anneau D.H.O.R.K.S. isolé, centre transparent — galerie |
| Décor original AU | Annexe infernale · Entraînement — arène sélectionnable |
| Décor Hazbin S2 | Bureau de Vox — intérieur adapté au combat, couverture partielle du projet de tour |
| Bible | 43 feuilles : 40 historiques préservées et 3 nouvelles vues V6 |

Le jeu atteint **37 arènes**, **49 éléments en galerie** et **83 bases autonomes explicites** (40 actives, 43 en réserve). Il conserve 43 combattants jouables, 9 modes et 11 familles de costumes. Ces nouvelles bases ne deviennent pas de nouveaux kits. **Aucun cycle d’animation ni morceau audio ajouté.**

Les corrections ciblées ont rétabli les bracelets et la pointe de queue d’Apple, le haut à une seule manche de Milky et la disposition des sièges du bureau de Vox. **Le motif du mollet d’Apple reste divergent**, et les autres écarts sont consignés ; aucune fidélité 1:1 n’est certifiée.

### Validation locale et limites

- `npm run qa` complet réussi : TypeScript, ESLint, **46 suites / 408 tests**, builds manager et standalone, **1 215 empreintes vérifiées**.
- **20 fichiers image contrôlés**, 9 paires PNG/WebP aux pixels RGBA identiques.
- **612 chemins utilisés**, aucune référence cassée ; 1 211 fichiers dans `public/`.
- Bible : 40 feuilles et 39 tableaux historiques conservés octet pour octet, 9 formules vérifiées et 16 vues inspectées.
- **Contrôle en navigateur non exécuté** : Chromium absent et téléchargement officiel Playwright refusé (HTTP 403). Aucune session de jeu desktop/mobile V6 n’est revendiquée.

Les cinq tentatives KeeKee, Razzle, Dazzle, Fat Nuggets et Frank ont été refusées par le générateur : aucun fichier, aucune relance. Les scènes personnelles restent à **127/129**, la campagne globale à **11/11**. Le catalogue conserve **126 IDs sans base** (125 identités après l’alias connu) ; les lacunes de référence restent visibles dans le registre.

### Livrables et preuves

- [Bible V6](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/INFERNAL_VERSUS_BIBLE_V6.xlsx)
- [Rapport de livraison V6](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/DELIVERY_STATIC_V6_2026-11-25.md)
- [Registre final](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v6/delivery-register.json)
- [Revue visuelle indépendante](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v6/independent-visual-review.md)
- [QA finale et logs](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v6/validation.json)
- [Contrôle de la bible](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v6/workbook-qa.json)
- [Scripts et sources V6](https://github.com/darknigthmare/hellbound-hotel-manager/blob/feat/infernal-versus-assets-20261124/docs/standalone/production-v6/README.md)

<details>
<summary>Livraisons précédentes — historique V5 et antérieur</summary>

## Livraison V5 du 25 novembre 2026

La reprise récupère la production locale, complète les briefs statiques exploitables et raccorde les illustrations aux campagnes du jeu. **168 dessins distincts / 341 fichiers d’image** sont ajoutés par cette reprise : 168 masters PNG, 168 exports WebP sans perte et cinq miniatures. Les sorties rejetées restent hors des assets livrés.

### Production et intégration

| Domaine | Livraison V5 |
| --- | ---: |
| Scènes personnelles V3 | 127 sur 129 |
| Campagne « La nuit du signal libre » | 11 sur 11 |
| Bases statiques de personnages, soutiens et ennemis | 16 |
| Costumes statiques | 6 |
| Décors d’arène | 5 |
| Accessoires | 3 |
| **Dessins distincts** | **168** |

Le registre runtime contient **138 illustrations narratives**. Le jeu propose **43 combattants, 35 arènes, neuf modes, 42 créations dans la galerie et 11 tenues équipables**. Cinq des six nouveaux costumes rejoignent le vestiaire ; le déguisement humain de Barbie Wire reste en réserve.

Le filtre de saison exclut correctement les tenues S2 en contenu S1 tout en conservant le choix sauvegardé. Les soutiens originaux AU sont identifiés comme tels. Les archives narratives V1 et les fichiers déjà publiés sont préservés.

### Bible et traçabilité

La bible V5 rassemble le catalogue du projet, les incarnations, les livraisons réelles, les références, les prompts, les corrections, les contrôles de fichiers et les tâches restantes. Les sources et recettes de consolidation sont archivées dans le dépôt pour éviter une dépendance au répertoire de travail temporaire.

- Classeur V5 : **40 feuilles**, dont les 34 feuilles historiques V4 préservées.
- Registre dédoublonné : un dessin est compté par empreinte du master, indépendamment des copies et affectations.
- Catalogue : **209 IDs**, comprenant individus, groupes, AU, pilote et entrées futures. Ce nombre ne désigne pas 209 personnages canoniques distincts.
- Inventaire des bases : **77 bases autonomes explicites**, dont 40 actives et 37 en réserve ; **132 IDs** n’ont pas encore leur propre base autonome.

### Validation

- `npm run qa` réussi : TypeScript, ESLint, **46 suites / 408 tests**, builds manager et standalone.
- **1 204 fichiers du standalone** vérifiés par empreinte ; 1 200 ressources publiques.
- Builds réalisés également après application de `.vercelignore` : manager, standalone et vérification de distribution réussis ; assets identiques au build source.
- Masters et exports acceptés vérifiés par SHA-256, dimensions, alpha et égalité des pixels RGBA décodés.
- Revue réelle en navigateur : accueil, galerie de 42 entrées, aperçu Octavia et ouverture de campagne sur le point `ddb9648`, puis sélection de Mammon et nouvelle introduction V3 sur `5587b33`. L’image 1672 × 941 est chargée en entier avec son texte et son premier duel ; aucune certification de tous les combats n’est déduite de cet échantillon.

**Publication finale :** `8d34176aa08dbd566230e5a4742487d64d731cd9`, après le point runtime `5587b336729b035257abb57171ee2a4edc03eaca`. Le dernier commit contient exclusivement les **68 fichiers documentaires**, sans changement du code ou des assets déjà vérifiés. L’arbre final compte **2 696 blobs**, avec tous les chemins et empreintes attendus, aucune suppression ni modification hors du plan ; les 993 fichiers distants absents de la copie locale ont été conservés.

**Contrôles distants de la tête finale `8d34176` :** la [Quality gate GitHub](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45653275948) est **réussie** et le déploiement Vercel est **`READY` sur ce même commit**. Le point runtime précédent a également passé sa Quality gate. CodeRabbit est marqué `skipped` et n’est pas présenté comme une revue exécutée.

**Aperçu vérifié :** [Ouvrir Infernal Versus](https://hellbound-hotel-manager-phgffzikd-darknigthmares-projects.vercel.app/combat.html). Ce lien correspond au point runtime `5587b33`, dont le code et les assets sont identiques à la tête documentaire finale. Le rapport navigateur indique précisément les écrans parcourus et le commit testé ; la dernière réouverture de la nouvelle URL n’a pas été exécutée, l’outil de navigateur n’ayant plus pu démarrer.

### Ce qui reste à produire ou à confirmer

Deux scènes personnelles restent sans nouvelle illustration après refus du générateur : **Husk — rival** et **Sir Pentious — intro**. Le jeu conserve son affichage de secours avec décor et portraits.

Quatre sujets techniques demandent une référence visuelle plus complète : anneau du portail D.H.O.R.K.S., aéronef de Sir Pentious dans le pilote, flèche dorée C.H.E.R.U.B. et shuriken D.H.O.R.K.S. Le catalogue documente également les autres bases, variantes et mécaniques restant à développer.

Les créations narratives sont des adaptations AU. **La fidélité artistique 1:1 n’est pas certifiée** ; un export sans perte garantit les pixels du dessin retenu. Les nouvelles réserves ne deviennent pas automatiquement des kits jouables. **Aucun nouveau cycle d’animation** n’est ajouté.

### Livrables V5

- [Bible V5 Excel](https://github.com/darknigthmare/hellbound-hotel-manager/blob/8d34176aa08dbd566230e5a4742487d64d731cd9/docs/standalone/INFERNAL_VERSUS_BIBLE_V5.xlsx) · [Rapport détaillé de livraison](https://github.com/darknigthmare/hellbound-hotel-manager/blob/8d34176aa08dbd566230e5a4742487d64d731cd9/docs/standalone/DELIVERY_STATIC_V5_2026-11-25.md).
- [Registre de production vérifié](https://github.com/darknigthmare/hellbound-hotel-manager/blob/8d34176aa08dbd566230e5a4742487d64d731cd9/docs/standalone/production-v5-register.json) · [État consolidé](https://github.com/darknigthmare/hellbound-hotel-manager/blob/8d34176aa08dbd566230e5a4742487d64d731cd9/docs/standalone/production-static-v5.json) · [Archive et recettes](https://github.com/darknigthmare/hellbound-hotel-manager/blob/8d34176aa08dbd566230e5a4742487d64d731cd9/docs/standalone/production-v5/README.md).
- [QA des images](https://github.com/darknigthmare/hellbound-hotel-manager/blob/8d34176aa08dbd566230e5a4742487d64d731cd9/docs/standalone/QA_STATIC_IMAGES_V5_2026-11-25.json) · [QA du classeur](https://github.com/darknigthmare/hellbound-hotel-manager/blob/8d34176aa08dbd566230e5a4742487d64d731cd9/docs/standalone/QA_STATIC_WORKBOOK_V5_2026-11-25.json) · [QA du navigateur](https://github.com/darknigthmare/hellbound-hotel-manager/blob/8d34176aa08dbd566230e5a4742487d64d731cd9/docs/standalone/QA_BROWSER_V5_2026-11-25.json).

---

<details>
<summary>État historique publié V4 et vagues précédentes</summary>

## Reprise du 25 novembre 2026 — guide intégré et bible V4

Les campagnes V3 existaient dans la bible sans être raccordées au jeu. Cette reprise relie leur contenu aux Chroniques, ajoute une campagne globale jouable et rend les dessins de réserve consultables. Les sauvegardes antérieures conservent leur route et leurs épilogues historiques.

### Changements

- **43 routes personnelles V3 / 129 duels** exécutés à partir de la conception, avec motivation, rival, chapitres et épilogue ; **43 routes V1** préservées pour les anciennes sauvegardes.
- **Campagne « La nuit du signal libre »** : neuf chapitres, huit identités jouables successives, dialogues, objectifs, conséquences, défaite/reprise et épilogue dans la collection.
- **Galerie de 22 dessins** : 13 bases de personnages, huit bases d’ennemis, une fléchette ; recherche, catégories, aperçu et filtres de saison.
- **Décor vivant, ambiance réduite ou décor statique** : la présentation du décor change, les règles et mouvements du combat restent identiques. La préférence système de réduction des mouvements force le décor statique.
- **Bible V4 : 34 feuilles**, dont les 29 feuilles V3 conservées à l’octet et cinq vues ajoutées. Les 30 sections du guide, dix fiches A–J, trois propositions de liaison entre arènes et vingt scénarios de recette sont reliés à l’état réel du jeu.
- Guide original **Combat_Games_Guide_General_v1.0.txt** conservé à l’identique (55 172 octets).

Le jeu conserve **43 combattants, 30 arènes et 133 attaques paramétrées**, et propose désormais neuf modes. Cette reprise ne produit aucun nouveau dessin, cycle d’animation ou kit. Les 165 dessins livrés dans les lots précédents restent tracés dans l’historique ci-dessous.

### Vérification de cette reprise

`npm run qa` a réussi localement : TypeScript, ESLint, **45 suites / 395 tests**, builds manager et standalone, **1 031 fichiers de distribution vérifiés par SHA-256**. Les 1 027 ressources publiques ont été comparées aux blobs Git du commit de base, sans écart.

Les régressions testées couvrent notamment la migration V1/V3, les neuf chapitres et changements d’acteur, les défaites/reprises/rechargements, l’anti-doublon, les filtres de contenu, le focus de la galerie, la persistance des options et la rotation des 30 arènes.

**Limite de validation :** les tests d’interface utilisent JSDOM. Le navigateur réel n’a pas pu démarrer : binaire Chromium absent et téléchargement officiel Playwright refusé (HTTP 403). Aucun essai sur manette matérielle ni certification de fidélité artistique 1:1 n’est revendiqué.

### Limites de production

Les 129 briefs d’illustration personnelle V3, les illustrations de la campagne globale, les techniques et finitions nécessitant de nouvelles mécaniques, les transitions entre arènes et la conversion des réserves en kits jouables restent des travaux à réaliser. Les 22 illustrations narratives historiques et leurs 26 affectations restent liées aux routes V1 ; aucune affectation V3 non vérifiée n’est ajoutée.

### Livrables V4

- [Bible V4 sur Google Drive — fichier existant mis à jour](https://docs.google.com/spreadsheets/d/10Yj1iCApht1WkmkI2ZpAZfsznSRoMjZU/edit?usp=drivesdk&ouid=102406458049746863092&rtpof=true&sd=true). Nom, taille de 416 663 octets, format XLSX et dossier parent relus après remplacement.
- [Classeur V4 dans le dépôt](https://github.com/darknigthmare/hellbound-hotel-manager/blob/cf3235216f7ade84f3084b80d0e0f5b68a9551a4/docs/standalone/INFERNAL_VERSUS_BIBLE_V4.xlsx) · [Guide intégré](https://github.com/darknigthmare/hellbound-hotel-manager/blob/cf3235216f7ade84f3084b80d0e0f5b68a9551a4/docs/standalone/INFERNAL_VERSUS_GUIDE_V4.md) · [Rapport de livraison](https://github.com/darknigthmare/hellbound-hotel-manager/blob/cf3235216f7ade84f3084b80d0e0f5b68a9551a4/docs/standalone/DELIVERY_GUIDE_V4_2026-11-25.md).
- [QA runtime et contexte Vercel](https://github.com/darknigthmare/hellbound-hotel-manager/blob/cf3235216f7ade84f3084b80d0e0f5b68a9551a4/docs/standalone/QA_RUNTIME_GUIDE_V4_2026-11-25.json) · [QA données](https://github.com/darknigthmare/hellbound-hotel-manager/blob/cf3235216f7ade84f3084b80d0e0f5b68a9551a4/docs/standalone/QA_GUIDE_DATA_V4_2026-11-25.json) · [QA classeur et 14 plages visuellement revues](https://github.com/darknigthmare/hellbound-hotel-manager/blob/cf3235216f7ade84f3084b80d0e0f5b68a9551a4/docs/standalone/QA_GUIDE_WORKBOOK_V4_2026-11-25.json).

**Publication :** head `cf3235216f7ade84f3084b80d0e0f5b68a9551a4`, 34 fichiers ajoutés ou modifiés depuis la vague I. L’arbre Git complet a été vérifié sans suppression ni changement hors de la liste prévue.

**Contrôles du dernier commit :** [Quality gate #87 réussie](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45622711631), avec **45 suites / 395 tests**, TypeScript, ESLint, les deux builds et les 1 031 empreintes du standalone. Le statut GitHub **Vercel est également réussi**.

**Aperçu du jeu :** [Ouvrir Infernal Versus](https://hellbound-hotel-manager-hxc4adw32-darknigthmares-projects.vercel.app/combat.html). Le déploiement Vercel est `READY` sur ce même commit ; `/combat.html` et le module JavaScript du jeu répondent HTTP 200. Le module livré contient la campagne globale, la galerie et les options de décor. Cette vérification HTTP ne remplace pas la validation visuelle en navigateur, restée bloquée localement.

Le premier aperçu V4 a révélé que `art/` était exclu avant le build. Le correctif `cf323521` conserve uniquement le catalogue JSON de la galerie. Le build dans le contexte filtré a aussi réussi, en conservant les 1 027 fichiers publics et en excluant 897 autres fichiers sous `art/`.

---

<details>
<summary>Historique de la PR jusqu’à la vague I — état au commit 2738bfd</summary>

## Pourquoi

Le standalone avait 36 combattants, 10 poses d’attente individuelles et 14 arènes au début de cette PR. Les banques manquantes limitaient sa couverture visuelle. La PR complète les personnages, décors et effets, puis aligne les registres et la bible sur les fichiers réellement présents.

La continuation I ajoute les bases statiques manquantes et approfondit la conception des campagnes, illustrations, techniques et finitions pour les 43 combattants actuels. Les vagues G, H et I n’ajoutent aucun cycle d’animation.

## Résultat courant

**Sept lots tracés : 165 dessins / 346 fichiers de production**, soit 165 masters PNG, 165 exports WebP et 16 miniatures. Les diagnostics sont exclus de ce compte.

| Indicateur | Base de la PR | Après I |
| --- | ---: | ---: |
| Combattants jouables | 36 | 43 |
| Repos individuels dédiés | 10 | 40 |
| Gardes distinctes | 3 | 17 |
| Contacts légers individuels | 5 | 17 |
| Réactions individuelles | 4 | 18 |
| Costumes / poses de costume | 4 / 24 | 6 / 35 |
| Arènes à trois plans | 14 | 30 |
| Images VFX / associations aux attaques | 0 / 0 | 14 / 28 |
| Références actives présentes | 254 | 428 |
| Références actives manquantes | 0 | 0 |

Le jeu conserve 25 combattants Hazbin et 18 Helluva, 43 routes de trois duels et 133 attaques paramétrées, dont quatre signatures. La couverture narrative active reste à 26 affectations illustrées sur 129, avec 22 dessins distincts. Le manager conserve ses huit lieux.

## Dernière livraison : I

### Six bases statiques

- Personnages : **Chazwick Thurman, Elder Jaws, Dennis et Toledo the Igor**.
- Ennemis : **Alessio et Rolando**, ce dernier dans sa forme démoniaque.

Chaque identité possède un READY transparent, un master PNG conservé et un WebP sans perte : **6 dessins / 12 fichiers**. Un premier essai de Rolando a été remplacé ; aucun refus dans cette vague. Aucun nouveau kit, stage, projectile ou dessin d’animation n’est ajouté par I.

Le catalogue cumulatif G/H/I contient **13 bases de personnages + 8 bases d’ennemis + 1 projectile**, soit **22 dessins / 44 fichiers présents**. Ces réserves ne sont pas comptées comme combattants actifs.

### Bible V3 : 43 fiches approfondies

| Contenu de conception | Nombre |
| --- | ---: |
| Campagnes individuelles | 43 |
| Chapitres avec adversaire, arène et fonction dramatique | 129 |
| Briefs d’illustration | 129, dont 86 intros/épilogues et 43 rivalités |
| Techniques proposées | 172 |
| Storyboards de finition | 43 |
| Repères de lore / sources | 109 / 27 |

Chaque campagne décrit motivation, enjeu, introduction, rival, trois confrontations, épilogue et prolongement. Chaque brief détaille caméra, composition, action, lumière, palette, incarnation et exclusions. Les 26 affectations d’images actuelles restent des candidates à revalider ; **129 briefs ne signifient pas 129 images produites**.

**Dernier Acte** devient le nom original du système dans le carnet et l’interface de finition. Il n’est pas présenté comme un terme canonique. Les 43 nouveaux titres et storyboards individuels restent des propositions AU ; seules les chaînes d’interface ont changé. La finition actuelle garde sa fenêtre de 3,2 s et sa séquence de 1,5 s.

La bible distingue **105 concepts compatibles en principe avec le socle** et **67 nécessitant une nouvelle mécanique**. Les 127 techniques dont les preuves directes sont limitées sont marquées comme adaptations. La relecture a corrigé 48 champs, dont les contre-jeux incompatibles avec le contact simple et les projectiles présentés à tort comme autonomes. Neuf finitions prévoient désormais une cible désarmée, notamment Emily face à Sera.

Le nouveau fichier source est validé par `campaign-bible.mjs`. Il alimente six nouveaux onglets et la version Markdown complète. Le classeur V3 compte **29 feuilles** et conserve à l’octet les onze feuilles V1. La V2 reste archivée. Le fichier Drive a été mis à jour au même identifiant, sans conversion en feuille native.

## Validation du lot I

- TypeScript, ESLint, **44 suites / 376 tests réussis**.
- Builds manager et standalone réussis ; **1 031 fichiers et empreintes vérifiés**, 626 287 158 octets. Les phases ont été exécutées séparément.
- **428 chemins actifs et 44 fichiers de réserve présents**, aucun manquant.
- Six masters inchangés et six WebP identiques aux pixels RGBA des masters. Transparence de Rolando et Dennis vérifiée en composition RGBA.
- **29 feuilles, 222 formules contrôlées indépendamment, 11 577 cellules comparées, aucun écart**. Onze feuilles historiques identiques à l’octet.
- **29 vues du classeur rendues et inspectées** ; aucun défaut de mise en page relevé dans les plages contrôlées.
- Validation structurelle des 43 fiches et relecture indépendante de la cohérence moteur ; aucun blocage restant.

Les rapports décrivent la validation locale du lot. **La CI Quality gate nº 85 a également réussi sur le nouveau commit `2738bfd`** : [exécution GitHub Actions](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/45593760419). Le commit vérifié possède exactement le même arbre que le lot local validé ; 75 fichiers et 13 416 487 octets ont été comparés.

## Fidélité et limites

L’objectif est de suivre les références au plus près. **La fidélité exacte 1:1 n’est pas certifiée** : les aperçus officiels inspectés mesurent principalement 320 × 180 ; Toledo n’a pas de gros plan officiel inspecté et les détails fins d’Elder Jaws reposent surtout sur un portrait historique. Les poses neutres sont des adaptations. Un export sans perte garantit les pixels du dessin généré, pas son égalité avec le canon.

Les nouvelles campagnes, coups et storyboards sont des créations AU documentées. Les références incluent résumés accessibles, métadonnées officielles et clips, sans revendication de vérification intégrale image par image. Aucun nouveau navigateur ni capture du jeu n’est revendiqué pour I. Les réserves restent hors des kits actifs. Les refus, différés et limites des vagues antérieures sont conservés dans leurs rapports ; aucune ancienne variante E introuvable n’est comptée.

## Livrables et historique

- [Livraison I](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/docs/standalone/DELIVERY_WAVE_I_2026-11-25.md) · [Manifeste I](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/art/infernal-versus/production/delivery-wave-i-2026-11-25.json) · [Réserves](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/art/infernal-versus/production/reserve-assets.json).
- [Bible V3 Excel](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/docs/standalone/INFERNAL_VERSUS_BIBLE_V3.xlsx) · [43 fiches complètes](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/docs/standalone/INFERNAL_VERSUS_CAMPAIGNS_V3.md) · [Source structurée](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/docs/standalone/campaign-design-v3.json).
- [Revue artistique I](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/docs/standalone/REVIEW_ASSETS_WAVE_I_2026-11-25.md) · [QA runtime](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/docs/standalone/QA_RUNTIME_WAVE_I_2026-11-25.json) · [QA workbook](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/docs/standalone/QA_WORKBOOK_WAVE_I_2026-11-25.json) · [QA conception](https://github.com/darknigthmare/hellbound-hotel-manager/blob/2738bfdcc95a0a7d65cc79a4b7b38be9d0343145/docs/standalone/QA_DESIGN_WAVE_I_2026-11-25.json).

| Lot | Dessins | Fichiers |
| --- | ---: | ---: |
| Premier lot | 42 | 86 |
| C | 35 | 73 |
| D | 26 | 55 |
| F | 25 | 53 |
| G | 21 | 45 |
| H | 10 | 22 |
| I | 6 | 12 |
| **Total** | **165** | **346** |

Les rapports datés des lots précédents restent dans `docs/standalone/`. Ils conservent les preuves et les limites propres à leur commit.


</details>


</details>


</details>


</details>


</details>


</details>


</details>
