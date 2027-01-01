# Audit de conservation et du jeu — Hazbin Hotel / Infernal Versus

**Date : 1er janvier 2027 — Europe/Paris.** Dépôt : `darknigthmare/hellbound-hotel-manager`. État de jeu audité : [`a933259a12cb393577edb5b16e6e31540c706848`](https://github.com/darknigthmare/hellbound-hotel-manager/commit/a933259a12cb393577edb5b16e6e31540c706848). Dossier de consolidation : [PR nº 16](https://github.com/darknigthmare/hellbound-hotel-manager/pull/16).

## Résultat principal

Il existait bien du contenu de production conservé hors des branches actives. Les deux ensembles prioritaires sont les fichiers du 14 décembre et les objets détachés du checkpoint V21. En parallèle, plusieurs anciens manques documentaires sont déjà résolus dans le jeu : les images des branches Recovery V10/V14 sont présentes sur `master`, le classeur de couverture comporte déjà 129 onglets, et 101 des 103 anciennes illustrations narratives dites manquantes sont raccordées au registre actuel.

L'archive de cette PR conserve **859 chemins correspondant à 799 contenus distincts**, soit 214 095 389 octets uniques, avec leurs empreintes et leur provenance. Deux de ces contenus sont de simples journaux déjà présents ailleurs dans master. Elle ne transforme pas les anciennes copies de code en code actif. Un dessin conservé, une apparence sélectionnable, un ensemble d'animations et un profil de combat individualisé restent quatre états différents.

**Aucune conversation n'est certifiée supprimable.** Les résumés disponibles ont été rapprochés des preuves techniques, mais les transcriptions intégrales de toutes les discussions et toutes leurs pièces jointes n'ont pas été fournies. Aucune conversation, branche ni sauvegarde de jeu n'a été supprimée.

## 1. Périmètre effectivement contrôlé

| Source | Contrôle effectué | Limite |
|---|---|---|
| GitHub | 16 PR, 10 branches et leurs arbres complets ; `master` contient 5 550 blobs dans 6 220 entrées | Instantané des références accessibles, pas toutes les copies locales historiques |
| Branches anciennes | 100 chemins introduits par cinq branches divergentes, comparés à leur ancêtre commun puis à tous les blobs de `master` | L'avance/retard de commits ne suffit pas à conclure à une perte |
| Checkpoint V21 | 608 chemins / 565 blobs explicitement cités ; disponibilité vérifiée objet par objet | Un 404 ne prouve pas une perte définitive dans toutes les sauvegardes |
| Library | Deux ZIP et deux bibles du 14 décembre ; 28 ZIP Manager de juillet | Ce sont les fichiers retrouvés, pas une certification de toute la Library |
| Code du jeu | 119 fichiers sources ou registres sélectionnés, dont le runtime, avec diagnostics des fonctions réelles | Pas de campagne complète rejouée ni d'essai sur téléphone physique |
| CI | Journaux du commit exact de `master`, artifacts de bibles et captures navigateur téléchargés et contrôlés | Une CI verte ne couvre pas toutes les interactions et tous les personnages |
| Discussions | Décisions et livraisons retrouvées dans le contexte du projet et recherches ciblées | Extraits et résumés, non équivalence intégrale des conversations |

Les listes détaillées sont conservées dans les manifestes joints. Les données privées de recherche de conversations et les URL temporaires de téléchargement sont exclues de ce dossier public.

## 2. Conservation des fichiers retrouvés

### Branches Recovery V10 et V14

Sur les 100 chemins des cinq branches divergentes, **76 sont identiques au même emplacement**, **6 identiques ailleurs**, **3 ont une version ultérieure différente**, et **15 fichiers exacts sont absents de l'arbre courant de `master`**. Les **51 images V10 et 7 masters V14** sont déjà conservés à l'identique ; les reproduire serait inutile.

Les 15 documents absents et l'ancien README V10 sont conservés dans `recovered/branches/` : **16 fichiers, 252 167 octets**, avec SHA Git et SHA-256. Ils comprennent index, checkpoints, prompts et copies historiques. Les quatre textes de prompts V10 existent déjà dans un autre conteneur JSON sur `master` ; l'archive conserve leur enveloppe historique sans les compter comme quatre nouvelles créations.

Les trois versions différentes ont été expliquées : le README général et la feuille de style marquee ont été enrichis sur `master` ; le README V10 de reprise a été remplacé par le bilan de livraison. Les anciennes copies de code V14 ne doivent pas remplacer leurs évolutions actuelles.

### Checkpoint V21 et productions V18–V20

| État au départ de la récupération | Blobs uniques | Chemins |
|---|---:|---:|
| Déjà identiques ailleurs dans `master` | 14 | 15 |
| Textes détachés retrouvés et vérifiés | 142 | 144 |
| Objets binaires détachés retrouvés | 80 | 89 |
| Réponse GitHub 404 / NOT_FOUND | 329 | 360 |
| **Total du checkpoint** | **565** | **608** |

Les **116 uploads déclarés** dans le checkpoint ne sont pas perdus : trois blobs existaient déjà ailleurs et les 113 autres sont récupérés exactement. La recherche des autres SHA explicitement cités a retrouvé 29 textes et 80 binaires supplémentaires.

Après ancrage dans le commit `7cdc2af276e9a8b81c8e18cbf04bb9c84dfe31ac`, les 80 binaires ont été relus en base64 et leurs tailles, SHA Git et SHA-256 contrôlés : zéro écart. Les 16 sources Recovery ont également été vérifiées dans cet arbre.

Les **233 chemins récupérables** sont conservés sous `recovered/v21/`. Les textes couvrent 1 639 086 octets sur leurs chemins ; les 80 binaires représentent 45 741 428 octets uniques. Ils incluent des sources de production, références, images et preuves historiques. Leur rattachement à Git ne certifie ni leur sélection artistique finale ni leur intégration jouable. Les 329 objets non retrouvés restent listés avec leur chemin attendu ; il faudra chercher les sauvegardes locales, exports ou pièces jointes correspondants.

### Lots du 14 décembre : 36 dessins, 83 fichiers image acceptés

La vérification initiale des dix branches ne retrouve **aucun des 83 blobs image acceptés du lot de 36 dessins**. Les 36 dessins sont répartis en neuf bases, seize costumes et onze décors ; un dessin peut avoir plusieurs fichiers de livraison. Les commits locaux cités dans les anciens comptes rendus (`4f9b026…`, `9032825…`) ne sont pas accessibles comme commits distants.

L'archive extraite conserve **598 fichiers du lot de 36**, ainsi que **neuf versions propres au lot de 26**. Les **352 autres fichiers du lot de 26 sont identiques** à leurs homologues dans le lot de 36. La correspondance est fournie fichier par fichier, sans suppression des anciennes versions divergentes.

Les ZIP d'origine restent en Library. Dans Git, l'identité certifiée porte sur les fichiers extraits et leur correspondance, pas sur les octets du conteneur ZIP reconstitué. Le ZIP de 36 dessins pèse 175 084 997 octets ; l'extraction évite de placer ce conteneur massif dans un fichier Git unique.

Les bibles **C (80 onglets)** et **D (83 onglets)** sont également conservées. Les 80 onglets de C subsistent dans D avec les mêmes cellules et formules. D ajoute un suivi de neuf dessins, mais **les 22 chemins de livraison qu'il déclare ne sont pas retrouvés dans les deux ZIP ni dans les dix arbres Git inspectés**. Aucun des 22 SHA-256 déclarés par D ne correspond non plus aux 80 images V21 retrouvées. Une ligne dans une bible n'est pas une preuve de livraison du fichier associé.

Le contenu local de décembre annonce 62 arènes et d'autres ajouts ; le runtime audité en expose 51. Les sources de décembre sont archivées pour permettre une intégration contrôlée, sans annoncer que ces 62 arènes sont déjà accessibles dans le jeu actuel.

### Archives Manager de juillet

`hellbound-ultimate-master-all-patches.zip` contient exactement les **27 autres archives retrouvées**, vérification SHA-256 à l'appui. Une seule copie de cet ensemble conserve donc les 26 patchs et l'archive legacy de consolidation.

Les 292 membres examinés représentent 268 contenus distincts ; aucun n'est identique à un blob courant de `master`. Cela ne signifie pas que toutes leurs fonctions sont absentes : certaines ont été réimplémentées autrement. La matrice fonctionnelle de l'audit runtime distingue ces cas. Les vieux patchs restent des sources historiques, pas des correctifs prêts à appliquer.

## 3. PR et branches : décisions de nettoyage

Les PR **1 à 14 sont fusionnées**. La PR 9 avait été fusionnée dans la branche de la PR 8, puis la PR 8 dans `master` : ce chemin indirect explique une partie des apparences de divergence.

La **PR 15 — GameFactory-3A** reste ouverte en brouillon. Sa tête vérifiée est `a67a361f7240df8c82a5c2a419b753cbfe35d23e` : trois commits et quatre fichiers. Son contrôle du 1er janvier réussit ; le dernier commentaire Vercel annonce une preview prête après un ancien échec de quota. L'audit ne fusionne pas cette PR et ne transforme pas sa documentation en fonctionnalité du jeu.

| Branche ou groupe | Conclusion | Action envisageable |
|---|---|---|
| `feat/versus-distribution` | 7/7 contributions exactes sur `master` | Candidate au nettoyage après conservation du relevé |
| `feat/versus-roster-integration` | 9/9 contributions exactes sur `master` | Candidate au nettoyage après conservation du relevé |
| `feat/versus-marquee-art` | Deux fichiers exacts, deux enrichis sur `master` | Candidate après revue du diff explicatif |
| `chore/img2threejs-pinned-2.6.1` et `chore/shared-contextual-skills` | Commits intégrés, branches en retard | Candidates après contrôle de la tête au moment de supprimer |
| Recovery V10/V14 | Images déjà conservées ; documents repris dans cette PR | Conserver jusqu'à fusion et vérification de l'archive |
| `skills/gamefactory-3a` | PR 15 ouverte | Conserver |
| Branche de PR 16 | Consolidation de cet audit | Conserver jusqu'à décision de fusion |

Ces états sont des preuves pour décider, pas des suppressions effectuées.

## 4. Bibles et registres : corrections du bilan précédent

Le classeur **COMBAT** du commit `a933259` contient **74 onglets** : les 72 historiques V17 plus les vues d'accès et de roster. Le classeur **COVERAGE** généré le 16 décembre contient **129 onglets**, dont **55 annexes d'audit et 6 247 lignes de données d'audit**. Ces lignes se recoupent ; elles ne représentent pas 6 247 contenus uniques manquants.

Le générateur et les fichiers sous `src/`, `art/`, `public/` et `docs/standalone/` sont identiques entre le commit de génération `449301e…` et `a933259…`. La comparaison des **230 parties OOXML de feuilles, relations et tables historiques** avec le classeur COMBAT actuel ne trouve aucune différence. Les SHA-256 des trois artifacts téléchargés correspondent aux empreintes publiées par GitHub.

**Correction : le README mentionnant 83 onglets et une génération non exécutée était périmé.** Les deux classeurs ont été retrouvés ; aucune nouvelle ouverture ou recalculation dans Excel natif n'est revendiquée.

**Autre correction : une génération réussie peut reproduire des données anciennes.** L'onglet « Production illustrations récit » lit `ASSET_COVERAGE.json`, registre historique de 43 combattants, 30 arènes et 26 affectations narratives illustrées. Il calcule donc 103 lacunes. Le registre runtime V4 contient aujourd'hui **127 illustrations personnelles pour 129 emplacements**. Le rapprochement identifiant + scène reclasse **101 anciennes lacunes comme déjà raccordées**.

Les deux scènes restantes sont **`husk:rival`** et **`sirpentious:intro`**. Leur historique les décrit comme refusées par le générateur, sans relance : ce statut est conservé. Le rapport n'ordonne pas de reproduire les 101 images existantes ni de relancer automatiquement les deux demandes bloquées. Le générateur devra être raccordé à des exports runtime versionnés avant d'être utilisé comme backlog courant.

## 5. État jouable mesuré et manques du combat

| Domaine | État vérifié dans le code | Travail restant ou qualification |
|---|---|---|
| Roster | 208 entrées : 100 Hazbin, 108 Helluva | 163 profils d'exhibition partagés ; 45 profils individualisés |
| Signatures mécaniques | Quatre : Vaggie, Mimzy, Blitzø, Sallie May | Ne pas confondre noms de coups et nouvelles mécaniques |
| Campagnes | 43 routes personnelles, 129 chapitres | 165 entrées du roster sans route personnelle si l'objectif est une route par entrée |
| Narration illustrée | 127/129 images personnelles ; 11 globales pour neuf chapitres + intro/fin | Deux fallbacks personnels persistants ; qualité graphique non certifiée |
| Arènes | 51 exposées par le runtime | Lots archivés à intégrer ; trois anciennes cibles de décor non raccordées à réconcilier |
| Costumes | 105 entrées, dont 99 `staticReadyOnly` | Ces 99 entrées réutilisent une pose ; elles ne constituent pas 99 ensembles animés complets |
| Réserve | 149 fiches documentées ; 78 apparences de réserve réutilisables | Une fiche de galerie n'implémente pas une arme, un ennemi ou un boss |
| Derniers Actes | 43 titres ; cinq poses d'impact dédiées ; durée commune 1 500 ms | 38 sans pose d'impact dédiée ; mise en scène partagée |
| Poses | 37 entrées individuelles, dont six fallbacks déclarés | Stella, attaque de Glam et accroupissement de Carmilla à traiter selon leur statut réel |
| Déplacements | Simulation à distance horizontale | Saut et accroupissement n'apportent pas de collisions verticales de frappe |
| Projectiles | 17 effets documentés comme surimpressions d'attaques | Pas d'entités autonomes avec trajectoire et collision propre pour ces effets |
| Manette / réseau | Aucun gestionnaire Gamepad, WebSocket ou RTCPeer retrouvé dans les sources examinées | Pas de preuve de manette, jeu en ligne ou rollback livré |

Le diagnostic de frappe confirme **11 dégâts** contre idle, jump et crouch, contre **3 en garde**, à distance identique. Ce résultat expose une limite réelle de mécanique ; une pose de saut ne suffit pas à créer un jeu aérien.

Le profil standalone refuse les nouveaux résultats lorsque son journal atteint **10 000 duels traités** ; exporter seul ne libère pas cette capacité. Le feedback sonore de combat reste également incomplet : la musique d'arène existe, mais les événements frappe, garde et KO ne sont pas raccordés à une banque dédiée de bruitages ou de voix dans les sources examinées.

Les systèmes d'équipe, assistances, attaques collectives, nouveaux bonus, taunts et finitions élaborées figurent dans les guides. Leur présence documentaire ne vaut pas implémentation. Le guide général et ses deux extensions restent bien conservés ; la matrice des demandes relie chaque objectif à une preuve et à son état.

Pour les boss, véhicules, machines, armes, props et créatures, les annexes de décembre conservent notamment 18 candidats boss, 33 entrées de factions, 37 équipements de réserve, 18 cibles d'arsenal/véhicule et dix créatures/montures. Ces inventaires servent de base à des contrôles d'intégration et de référence ; ils ne prouvent pas autant de systèmes jouables. Les 55 variantes documentées se répartissent historiquement en 15 « à produire » et 40 partielles, mais les archives retrouvées obligent à reclasser celles qui possèdent déjà un dessin.

**Tiffany n'est pas un sprite oublié à produire automatiquement.** Le code la maintient volontairement dans le lore sans référence exploitable et interdit sa sélection. La fidélité visuelle 1:1, la justesse de toutes les attributions canoniques et l'exhaustivité de toute la franchise restent non certifiées par cet audit de dépôt.

## 6. Manager : défauts et anciens modules

Le défaut prioritaire reproduit concerne **Hotel Shift**. Une mission de chambre garde un identifiant du type `room:101:messy`. Une première réussite l'inscrit définitivement dans les jalons accomplis. Lorsque la chambre redevient sale, la sélection repropose la mission, mais sa réussite est refusée comme déjà récompensée. La page Rooms empêche en parallèle de nettoyer directement une chambre déjà sale ou endommagée.

Le correctif à concevoir doit identifier chaque occurrence d'entretien et conserver l'idempotence d'une même validation. Ajouter seulement le jour à l'identifiant ne résout pas deux incidents le même jour. Les critères de recette couvrent les doubles callbacks, une nouvelle salissure le même jour, le lendemain et après export/import. Ce rapport documente le défaut ; le runtime n'est pas modifié dans la PR d'archive.

| Ancien module de juillet | Concordance actuelle |
|---|---|
| CampaignRuns | Export/import versionné, cinq sauvegardes de récupération et cloud optionnel ; pas de vrais emplacements locaux nommés/comparés |
| DailyOperations | Campaign Day et Hotel Shift reprennent une partie de l'intention ; pas le déroulé historique complet en quatre phases |
| RedemptionCasefile | Largement réimplémenté dans Rehabilitation avec preuves, blocages et finalisation AU transactionnelle |
| CanonGuardian | Contrôle du codex visible ; pas d'audit global automatique de tout le projet |
| SupplyChain | Stocks bar/clean/food et budget atomique ; prévisions à sept jours, linge et contraintes associées non retrouvés |
| MediaWar | Actions média, délais et journal dans Reputation ; pas le moteur historique complet de rumeurs/cycles |
| Tauri | Aucun `src-tauri` ni chaîne de compilation desktop retrouvés |

L'audit runtime joint détaille quinze constats avec sources immuables, impacts, critères d'acceptation et limites des contrôles. Il couvre aussi les interactions, les contrôles, la sauvegarde et le périmètre des fonctions plutôt que de déclarer chaque ancien fichier absent comme un système perdu.

## 7. Demandes des discussions à conserver dans le suivi

La demande du 3 décembre — jeu de combat autonome, menu animé, choix des personnages puis choix du stage — dispose de preuves dans le code, la PR 11 fusionnée et la recette navigateur actuelle. Le raccordement au menu existe, mais ne rend pas les 163 profils partagés individualisés.

La demande d'extension originale du 27 novembre — **10 personnages et 20 stages**, avec extension des ennemis, boss et autres catégories — reste ouverte faute de preuve d'une livraison complète identifiée. La quantité exacte demandée pour ennemis/boss ne doit pas être inventée à partir de « pareil ». Les deux personnages AU Marlow et Ember déjà présents ne constituent pas à eux seuls cette extension.

Les demandes de fidélité au pilote et à la saison 1, de costumes, d'armes, de décors et de séparation des éléments restent actives. Les livraisons statiques doivent rester distinguées des animations : les consignes historiques donnaient explicitement priorité aux dessins statiques lors de plusieurs vagues. Cet audit ne lance aucune génération supplémentaire.

Les anciennes annonces « mis dans la PR », « récupéré » ou « prêt localement » sont traitées comme des pistes. Seuls une référence Git vérifiée, un blob exact ou une pièce jointe lisible constituent ici une preuve de conservation. Une ancienne CI locale, même annoncée réussie, n'est pas présentée comme une validation de `master`.

## 8. Vérifications techniques et portée

Le **Quality gate nº 210**, exécuté sur le commit exact de `master`, réussit : **442 tests dans 51 suites**, TypeScript, lint, builds Manager et standalone, vérification de **1 350 fichiers de distribution**. Le bundle standalone est annoncé à **918,1 MiB** dans ce contrôle. Source : [run 52934953197](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/52934953197).

Le même run contrôle l'entrée Manager, la racine du jeu de combat, le choix des personnages, le choix du stage et l'entrée en combat, sur ordinateur et écran tactile émulé. Huit captures sont conservées ; leur présence ne certifie pas tous les modes, l'équilibrage, les performances sur appareils physiques ni l'absence de bugs comme celui d'Hotel Shift.

Les bibles et captures téléchargées ont passé le contrôle CRC des ZIP et leur empreinte correspond à celle de GitHub. Les artifacts COMBAT et navigateur ont une expiration déclarée au **7 janvier 2027** ; COVERAGE au **15 janvier 2027**. Les copies conservées dans le dossier d'audit évitent de dépendre de cette rétention temporaire.

Les diagnostics ciblés du rapport runtime exécutent les fonctions du projet avec adaptation des imports TypeScript pour Node. Ils ne constituent pas une nouvelle exécution locale de toute la CI. Aucun script historique de production n'a été lancé volontairement, aucun asset n'a été régénéré et aucun patch historique n'a remplacé le jeu actuel.

Le [premier contrôle de la PR enrichie](https://github.com/darknigthmare/hellbound-hotel-manager/actions/runs/53079054117), sur `7fc3ffcf9efd475169897387172db5b847f5eb84`, a validé TypeScript, le lint et les **442 tests actifs dans 51 suites**. Il a cependant découvert quatre anciennes copies de tests dans l'archive et échoué sur leurs imports historiques absents. Une configuration Vitest dédiée exclut désormais uniquement `docs/audit/2027-01-01/recovered/**`, en conservant les exclusions par défaut et la configuration Vite actuelle. Aucun test actif n'est retiré. Le résultat du contrôle de la nouvelle tête doit être lu dans la PR et dans le reçu de publication joint aux livrables.

## 9. Conditions de nettoyage des conversations

Pour chaque conversation, le contrôle final doit disposer de son texte intégral et de toutes ses pièces jointes, relever les décisions uniques et les versions modifiées, puis les relier à un fichier conservé et à un commit. Les fichiers binaires doivent avoir une empreinte vérifiée ; les contenus reformulés exigent une vérification sémantique, pas seulement une recherche de mots.

L'identité du lot de fichiers ne certifie pas automatiquement l'identité de la conversation qui l'a produit : elle peut encore contenir une décision, un refus, une correction de référence ou un élément non joint. Les conversations de reprise V18–V21 et de la bible D sont particulièrement à garder tant que leurs éléments non retrouvés ne sont pas résolus.

Le résultat présent permet de préparer une liste de conversations candidates et de centraliser des livrables. Il ne permet pas de confirmer « aucun oubli dans toutes les discussions ». **Le seul apport manquant pour fermer ce volet est l'export intégral des conversations du projet et leurs pièces jointes encore absentes.** Le reste de l'audit ne nécessite pas de refaire les comparaisons déjà consignées.

## 10. Ordre de travail recommandé

1. Fusionner seulement après revue l'archive et les errata de PR 16, puis vérifier les manifestes sur le commit fusionné.
2. Corriger la répétition des missions Hotel Shift avec une identité par occurrence et une migration des anciens jalons.
3. Raccorder le générateur de couverture aux registres runtime actuels ; conserver l'historique sans lui faire piloter les nouvelles productions.
4. Intégrer le lot de décembre par familles cohérentes, à partir des masters conservés, avec tests des costumes, décors, filtres et sauvegardes ; ne pas recopier en bloc ses anciens fichiers `src/`.
5. Rechercher les 329 blobs V21 et les neuf dessins D encore non retrouvés, sans les confondre avec des créations jamais réalisées.
6. Prioriser les mécaniques de combat, profils partagés, poses, projectiles et systèmes d'équipe suivant les critères détaillés du rapport runtime.
7. Achever le rapprochement des transcriptions, puis décider conversation par conversation du nettoyage.

Les annexes et manifestes de ce dossier constituent la piste de preuve. Le statut de conservation et le statut d'intégration restent explicitement séparés pour que les prochaines reprises ne réintroduisent ni travail perdu ni fausses lacunes.


## Annexes et preuves

- [Audit détaillé des branches](BRANCH_AUDIT_2027-01-01.md) et [100 chemins comparés](evidence/branch-file-parity.csv).
- [Checkpoint V21, état avant ancrage](V21_RECOVERY_AUDIT_2027-01-01.md), [vérification après ancrage](V21_RECOVERY_VERIFICATION_ERRATUM_2027-01-01.md) et [reçu des 80 binaires](evidence/v21-anchored-object-verification.json).
- [Réconciliation des fichiers Library](LIBRARY_RECONCILIATION_2027-01-01.md), [83 images acceptées](evidence/accepted-images-83.csv), [manifeste de conservation](evidence/library-publication-manifest.json) et [correspondance du lot de 26](evidence/lot26-contents-map.json).
- [Quinze constats sur le jeu](runtime-audit-2027-01-01.md), [données des constats](evidence/runtime-audit-2027-01-01.json), [diagnostics](evidence/runtime-diagnostic-results.json) et [correction des 103 anciennes lignes narratives](evidence/document-drift-results.json).
- [Concordance des demandes](request-concordance-2027-01-01.md), [métadonnées des artifacts CI](evidence/ci-artifacts.json) et [contrôle des classeurs](evidence/workbook-inspection.json).

Les rapports secondaires décrivent parfois l'état avant création du commit d'archive ; le reçu de vérification et le présent bilan précisent l'état de conservation final. Les fichiers sources récupérés restent intégralement historiques. Les exclusions ESLint et Vitest sont limitées à `docs/audit/2027-01-01/recovered/**` pour ce dossier ; toutes les sources et tous les tests courants gardent leurs contrôles habituels. La configuration de compilation Vite n'est pas modifiée.
