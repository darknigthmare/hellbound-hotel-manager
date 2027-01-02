# Audit des branches — 1er janvier 2027

> **Consolidation vérifiée :** les **16 sources** historiques ont été ancrées dans le commit `7cdc2af276e9a8b81c8e18cbf04bb9c84dfe31ac`. Leur SHA et leur taille correspondent aux sources. Voir le [reçu](evidence/v21-anchored-object-verification.json). Les comparaisons ci-dessous portent sur le master initial `a933259`.

## Résultat

Sur les **100 chemins introduits par les cinq branches divergentes**, **76 sont identiques au même chemin sur master**, **6 sont identiques sous un autre chemin**, **3 ont été remplacés ou enrichis**, et **15 documents/snapshots n'ont pas de blob identique dans l'arbre courant de master**. Aucun des 58 fichiers d'image des deux branches de récupération n'est manquant : les **51 images V10 et 7 masters V14 sont identiques**.

La divergence de l'historique ne démontre donc pas une perte de gameplay ou d'images. Les documents absents sont des checkpoints, index et copies historiques, partiellement redondants avec des documents plus récents. Les quatre textes de prompts du fichier `characters-prompts-recovered.json` existent exactement dans `docs/standalone/production-v10/characters-prompts.json`, avec une structure de fichier différente.

## Instantané et méthode

- Dépôt : `darknigthmare/hellbound-hotel-manager`.
- Master : [`a933259a12cb393577edb5b16e6e31540c706848`](https://github.com/darknigthmare/hellbound-hotel-manager/commit/a933259a12cb393577edb5b16e6e31540c706848).
- Liste des branches : dix branches au relevé, dont la branche documentaire de PR16.
- Arbre master : 6 220 entrées, dont 5 550 blobs ; réponse GitHub non tronquée.
- Chaque arbre de branche et chaque ancêtre commun est lu par SHA immuable. Tous sont non tronqués.
- Le delta réel des arbres entre chaque branche et son ancêtre commun est exactement égal à la liste de fichiers de l'API compare : 7 + 4 + 9 + 58 + 22 = 100.
- Les SHA de blobs et modes Git sont comparés au même chemin puis sur tout l'arbre master pour détecter les déplacements.
- Les autres anciennes versions de fichiers présentes sur les branches correspondent aux blobs de leurs ancêtres communs avec master ; elles ne sont pas des contributions nouvelles perdues.
- Les images n'ont pas été téléchargées ou revues visuellement dans cet audit. Leur identité est établie par les identifiants de blobs et tailles Git, pas par une nouvelle observation du rendu.

## Résultats par branche

| Branche | SHA tête | Avance / retard | Chemins | Identique même chemin | Identique déplacé | Différent | Absent comme fichier exact |
|---|---|---:|---:|---:|---:|---:|---:|
| feat/versus-distribution | 400874afa102a85fa2c55e1318855be9331486e9 | 3 / 96 | 7 | 7 | 0 | 0 | 0 |
| feat/versus-marquee-art | bcc49e35e88db426931253837cb39ed622a49df9 | 2 / 96 | 4 | 2 | 0 | 2 | 0 |
| feat/versus-roster-integration | e93e2b70a64fb756ffe451f424b83780cd9f0c2c | 2 / 96 | 9 | 9 | 0 | 0 | 0 |
| recovery/infernal-v10-static-20261126 | 9aa49d946dd68533078461a00d7e36d9057e8ac3 | 1 / 120 | 58 | 51 | 2 | 1 | 4 |
| recovery/infernal-v14-20261126 | dcbcf8025d4bb549ad818f95f309d33b3cbc3387 | 1 / 116 | 22 | 7 | 4 | 0 | 11 |
| **Total** | | | **100** | **76** | **6** | **3** | **15** |

### Trois différences expliquées

1. `docs/standalone/README.md`, branche marquee : master conserve tout le texte de la branche et ajoute l'annexe d'audit du 15 décembre. Aucun contenu de cette version n'est retiré.
2. `src/standalone/marquee.css` : master conserve les règles de la branche et ajoute l'orientation du second personnage ainsi que `.iv-stance-preview`. Aucun comportement de la branche n'est absent du texte courant ; ce contrôle n'est pas une nouvelle recette visuelle.
3. `docs/standalone/production-v10/README.md` : le document de reprise interrompue est remplacé par le compte rendu de livraison finale. L'ancien fichier est conservé dans le lot de récupération afin de garder sa provenance et ses liens historiques. Il ne faut pas le remettre à la place du README actuel.

### Six fichiers relocalisés identiques

Les deux scripts de recette V10 sont conservés dans `docs/standalone/local-recovery-2026-11-26/evidence/infernal-v10/browser/`. Quatre copies V14 sont identiques aux sources actives : `src/lib/pentagram-stages.ts`, `src/styles/pentagram-arena.css`, `src/tests/infernal-preload.test.tsx`, `src/tests/standalone-progression.test.ts`.

### Quinze fichiers exacts absents de l'arbre master

V10 : `github-immutable-blobs.json`, `recovery-catalogue-plan-bible.json`, `recovery-state.json`, `recovery/characters-prompts-recovered.json`.

V14 : `README.md`, `asset-recovery.json`, `recovery-checkpoint.json`, `recovery-crypto.js.txt`, `register-bible-handoff.md`, `source-index.json`, `validation-and-resume.md`, et les copies `.txt` de `eslint.config.js`, `PentagramLiveFight.tsx`, `infernal-appearances.ts`, `ReserveGallery.tsx` sous `docs/standalone/production-v14-recovery/`.

Les quatre copies de code V14 ont été comparées aux chemins actifs correspondants. Les différences sont des évolutions ultérieures déjà présentes sur master : conventions lint V15–V17, garde du Dernier Acte selon le vainqueur, raccordement des réserves au vestiaire et enrichissement de la galerie. Elles sont à archiver comme anciennes versions, pas à réappliquer au runtime.

## Récupération prête pour publication documentaire

Le répertoire `recovered/` contient les quinze fichiers absents et l'ancien README V10 : **16 fichiers, 252 167 octets**. Les **16 SHA Git recalculés correspondent exactement aux blobs sources**. Un SHA-256 local est aussi conservé dans `recovered-index.json`. Les fichiers sont déjà publics sur leurs branches sources. Un scan ciblé des secrets n'a détecté aucun secret ; les occurrences détectées étaient une description d'autorisation d'intégration et des chemins d'images. Le script de récupération contient seulement hachage d'intégrité et décodage base64 ; aucune source récupérée n'a été exécutée.

Publication proposée : archives sous un dossier documentaire dédié, avec index source/commit/chemin/SHA. Aucun remplacement de code actif. Aucun contenu n'a encore été envoyé sur GitHub par cet agent.

## Nettoyage

- Distribution et roster : leurs contributions sont entièrement présentes à l'identique sur master. La branche marquee est également couverte par deux blobs identiques et deux versions enrichies sans retrait de contenu.
- Recovery V10 et V14 : conserver jusqu'à intégration et vérification de l'archive documentaire ; les images n'ont pas besoin d'être régénérées.
- Une conversation ChatGPT ne peut pas être déclarée supprimable par ce seul contrôle de branches. Ses textes et pièces jointes doivent être comparés séparément.
- Aucune branche, conversation ou donnée de jeu n'a été supprimée.

## Preuves fournies

`branches.json` : têtes de branches. `master-tree.json` : arborescence complète. `parity-results.json` : résultats et comparaisons des ancêtres communs. `branch-file-parity.csv` : 100 lignes détaillées. `recovered-index.json` : provenance et contrôle local des 16 textes. `differences/` : versions de branche et master des trois fichiers différents.

Limites : pas de nouvelle exécution des tests, pas d'audit visuel, pas de lecture intégrale des conversations, pas de certification d'exhaustivité de l'ensemble de l'historique Git.
