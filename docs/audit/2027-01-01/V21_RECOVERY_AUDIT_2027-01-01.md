# Audit de récupération du checkpoint V21 — 1er janvier 2027

> **Mise à jour de vérification :** les 233 chemins ont depuis été ancrés dans `7cdc2af276e9a8b81c8e18cbf04bb9c84dfe31ac`. Les 80 binaires ont tous été relus et leurs octets vérifiés, sans écart. Voir l’[erratum](V21_RECOVERY_VERIFICATION_ERRATUM_2027-01-01.md) et le [reçu](evidence/v21-anchored-object-verification.json). Le corps ci-dessous conserve le constat de la phase précédant cet ancrage.

> **Mise à jour de vérification :** les 233 chemins ont depuis été ancrés dans `7cdc2af276e9a8b81c8e18cbf04bb9c84dfe31ac`. Les 80 binaires ont tous été relus et leurs octets vérifiés, sans écart. Voir l’[erratum](V21_RECOVERY_VERIFICATION_ERRATUM_2027-01-01.md) et le [reçu](evidence/v21-anchored-object-verification.json). Le corps ci-dessous conserve le constat de la phase précédant cet ancrage.

## Résultat

Le checkpoint V21 décrit bien **608 chemins et 565 blobs distincts**. La comparaison des dix branches actuelles n’en retrouve que **15 chemins prévus, correspondant à 14 blobs**, sous d’autres chemins de `master`. Aucun des 608 chemins ne possède actuellement le blob prévu à son emplacement prévu.

L’absence d’un blob dans un arbre de branche ne permettait pourtant pas de conclure à sa perte. La lecture directe des seuls SHA explicitement cités dans le checkpoint a permis de retrouver **142 blobs texte**, copiés et vérifiés localement, ainsi que **80 objets binaires** dont le connecteur reçoit le contenu mais refuse le décodage UTF-8. Les **329 autres blobs** répondent actuellement `NOT_FOUND` / HTTP 404. Cette dernière catégorie signifie « non récupérables par cette API et dans ce dépôt au moment du contrôle », pas « perdus définitivement ».

L’archive proposée comporte **233 chemins**, soit **144 chemins texte et 89 chemins binaires**, reposant sur **222 blobs uniques**. Elle ne modifie aucun fichier actif du jeu. L’ancrage Git des objets binaires doit être vérifié dans l’arbre du commit de publication ; aucune vérification visuelle ou fonctionnelle n’est revendiquée.

## Sources et périmètre figé

- Dépôt : [darknigthmare/hellbound-hotel-manager](https://github.com/darknigthmare/hellbound-hotel-manager).
- Référence de comparaison : [master au commit a933259a12cb393577edb5b16e6e31540c706848](https://github.com/darknigthmare/hellbound-hotel-manager/tree/a933259a12cb393577edb5b16e6e31540c706848).
- Source : [RECOVERY_CHECKPOINT_2026-11-27.json au même commit](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/docs/standalone/production-v21/RECOVERY_CHECKPOINT_2026-11-27.json), blob `fe751ae02c39d04c0558fc1bfcf68194f8c426c6`. Les octets de cette source ont été relus et son empreinte Git vérifiée.
- Dix branches inspectées, arbres récursifs tous non tronqués. `master` comporte 6 220 entrées, dont 5 550 blobs. Les noms, commits immuables et URL de lecture sont enregistrés dans `checkpoint-parity.json`.
- Recherche limitée aux 565 blobs prévus et aux trois références locales de commit/arbre explicitement indiquées dans le checkpoint. Aucun autre objet détaché n’a été deviné ou exploré.

Le contrôle distingue trois questions : l’identité exacte du fichier au chemin prévu ; l’existence du même blob ailleurs dans les branches ; l’accessibilité d’un objet détaché par son SHA. Il n’établit pas l’équivalence fonctionnelle de sources différentes et n’exécute aucun fichier récupéré.

## Comparaison des chemins à master

| État du chemin prévu | Chemins | Sens exact |
|---|---:|---|
| Même blob au même chemin | 0 | Aucune livraison V21 exacte déjà présente à l’emplacement prévu. |
| Même blob à un autre chemin | 15 | Contenu exact conservé ailleurs ; 14 SHA distincts. |
| Chemin existant avec un blob différent | 11 | Les versions actuelles et prévues ne sont pas identiques. |
| Chemin absent, sans blob identique ailleurs | 582 | Nécessite le contrôle des objets détachés ci-dessous. |
| **Total** | **608** | **565 blobs distincts.** |

Les neuf autres branches n’apportent aucun blob exact supplémentaire parmi ces 565 SHA. Le fichier `checkpoint-parity.csv` conserve le résultat pour chacun des 608 chemins ; le JSON fournit aussi les correspondances par branche.

Les 15 correspondances à un autre emplacement portent sur des références et preuves historiques : une même capture V17 réutilisée par deux chemins prévus, un journal vide, des images de référence déjà conservées en V10/V11/V14/V15 et deux JSON de références V10. Un journal vide identique prouve uniquement l’identité de ses octets ; il ne valide pas un nouveau contrôle ESLint.

Les onze chemins divergents sont :

| Chemin | Accès à la version prévue |
|---|---|
| `art/infernal-versus/production/reserve-assets.json` | HTTP 404 |
| `docs/standalone/COMBAT_GUIDES.md` | Texte récupéré et vérifié |
| `docs/standalone/README.md` | HTTP 404 |
| `docs/standalone/extension-plan.json` | HTTP 404 |
| `eslint.config.js` | Texte récupéré et vérifié |
| `src/lib/infernal-appearances.ts` | HTTP 404 |
| `src/lib/pentagram-stages.ts` | HTTP 404 |
| `src/standalone/ReserveGallery.tsx` | HTTP 404 |
| `src/styles/pentagram-arena.css` | HTTP 404 |
| `src/tests/standalone-progression.test.ts` | HTTP 404 |
| `src/tests/standalone-reserve-provenance.test.tsx` | HTTP 404 |

Ces écarts ne justifient pas de remplacer les versions actuelles par des copies historiques. Les deux textes récupérés sont conservés dans le dossier documentaire de récupération. Les neuf autres versions ne peuvent pas être comparées ligne à ligne sans une autre source.

## Accessibilité des 565 blobs

| Catégorie exclusive | Blobs uniques | Chemins prévus | Preuve |
|---|---:|---:|---|
| Identiques ailleurs dans master | 14 | 15 | SHA exact dans un arbre non tronqué. |
| Textes détachés récupérés | 142 | 144 | Octets UTF-8, longueur attendue et Git blob SHA recomputé, tous concordants. |
| Binaires reçus, décodage UTF-8 refusé | 80 | 89 | Réponse du connecteur : `Could not decode this GitHub file as UTF-8 text`. |
| Non trouvés par l’API GitHub | 329 | 360 | `NOT_FOUND`, HTTP 404, par SHA explicitement référencé. |
| **Total** | **565** | **608** | **Toutes les entrées sont classées.** |

### Les 116 uploads déclarés dans le checkpoint

Le checkpoint déclare 116 blobs transférés pour 341 534 octets. Les listes et sommes sont cohérentes. Trois de ces blobs existent déjà ailleurs dans master : un journal vide et deux JSON V10, soit 11 464 octets. Les **113 autres blobs déclarés uploadés sont tous encore accessibles** et ont été récupérés exactement : **330 070 octets**.

### Les 449 autres blobs prévus

La vérification ne s’est pas arrêtée à la liste des uploads. Parmi les 449 autres SHA prévus, 11 étaient déjà présents ailleurs dans master ; **29 textes supplémentaires** sont accessibles ; **80 objets binaires** atteignent l’étape de décodage du connecteur ; **329 objets** répondent 404. Le checkpoint n’est donc pas une liste exhaustive de tous les objets qui avaient atteint GitHub avant l’interruption.

Les 29 textes supplémentaires comprennent notamment les registres et transmissions V18, les rapports et scripts d’audit V18/V19, l’inventaire du classeur, une qualification artistique, l’historique public des livraisons jusqu’à V17 et une page de référence publique. Ces documents décrivent des travaux historiques ; leurs affirmations de tests ou de livraisons ne constituent pas une nouvelle validation du code actuel.

## Archive exacte proposée

### Textes

Les **142 blobs texte** représentent **1 608 560 octets uniques**. Leurs **144 chemins** représentent **1 639 086 octets**, car deux blobs sont réutilisés sous deux chemins. Les longueurs et SHA Git de tous les fichiers locaux ont été recomputés et concordent avec le checkpoint ; `text-archive-index.json` contient aussi leur SHA-256.

L’archive comprend des prompts, rapports, journaux, références, scripts historiques et un workflow historique. Leurs chemins de destination commencent tous par `docs/audit/2027-01-01/recovered/v21/`. Le workflow reste donc hors de `.github/workflows/`, les sources hors de `src/`, et les assets hors de `public/`.

Le contrôle textuel des motifs de clés privées, jetons GitHub/OpenAI/AWS, affectations de credentials, URL signées et liens de conversations privées n’a trouvé aucun secret. Un contact professionnel public figure dans une page d’artiste archivée ; il n’est pas reproduit dans les manifestes ou le rapport. Aucun export de conversation privée n’a été ajouté. Ce contrôle circonscrit ne remplace pas un scanner exhaustif de secrets.

### Binaires

Les **80 blobs binaires** totalisent **45 741 428 octets uniques** et **50 408 157 octets sur 89 chemins** : 8 WebP, 33 PNG, 37 JPG et 2 JPEG uniques. Il s’agit d’images ; aucun audio ou vidéo n’est inclus.

L’outil de lecture par SHA renvoie une erreur de décodage, distincte de la réponse 404. Le repli par l’outil GitHub Fetch refuse également les binaires. Aucun octet binaire local, aucune identité pixel, aucune qualité artistique et aucune intégration runtime ne sont donc certifiés par ce sous-audit.

Ces SHA peuvent être référencés directement dans un nouvel arbre Git documentaire, sans réimporter les données. Le manifeste prépare ces références. Après création du commit, le contrôle pertinent est la présence de chaque chemin avec le même SHA et le même mode dans son arbre. Une lecture `fetch_file` en base64 devient alors possible sur ce commit pour une vérification complémentaire ciblée.

### Manifestes

- `publication-manifest.json` : 233 entrées avec `target_path`, `sha`, `source_path`, `mode`, `bytes` ; tous les modes sont `100644`.
- `text-archive-index.json` : 144 chemins texte, preuves d’identité et URL de blob.
- `binary-object-index.json` : 80 objets, leurs 89 chemins et la limite de lecture.
- `blob-accessibility.json` : résultat exhaustif par SHA, y compris les 329 réponses 404.
- `checkpoint-parity.json` et `checkpoint-parity.csv` : comparaison exhaustive par chemin et références de branches.
- `ARCHIVE_README.md` : consignes de lecture et portée historique de la récupération.

## Ce qui reste à retrouver

Les 360 chemins dont les 329 blobs répondent 404 comprennent les deux classeurs V19/V20, des images et captures, des documents V19/V20, les versions prévues du catalogue et du plan d’extension, ainsi que les six fichiers de runtime/tests listés plus haut.

Les références locales de commit `371e83a9fc29e8e328162c44b2fc355f875959d9` et `7c9eb1458a7e533458ed4eb0629edc03f4100186`, ainsi que l’arbre local `cb16258ff2d1c893fd6ff2f1d32d9a3c5dff984e`, ne sont pas résolus comme commit/arbre par l’API Git trees : réponse 422. Cela ne renseigne pas sur l’existence d’autres copies autorisées.

Le checkpoint identifie également une archive V20 et une copie de classeur historiques. Le rapprochement avec la Bibliothèque, les pièces jointes autorisées et les autres espaces de fichiers doit se poursuivre séparément, sur noms, tailles et empreintes. L’absence actuelle dans GitHub n’autorise pas à supprimer les conversations ou fichiers qui pourraient être les dernières copies.

## Limites et décision de nettoyage

Ce sous-audit couvre les dix arbres courants et les objets explicitement référencés par V21. Il ne couvre pas toutes les conversations ChatGPT, tous les artifacts CI expirés, les anciens environnements locaux ni toutes les pièces jointes possibles. Il n’a exécuté aucune source récupérée, lancé aucun test du jeu, modifié aucune branche et supprimé aucun contenu.

La conservation Git des 222 blobs retrouvés réduit le risque lié aux objets détachés. La fermeture d’une conversation exige encore une correspondance démontrée entre son contenu utile et une copie persistante identifiée. Les 329 réponses 404 restent une liste de recherche, pas une autorisation de nettoyage.
