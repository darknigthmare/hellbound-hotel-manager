# Complément de vérification V21 — 1er janvier 2027

## La conservation exacte des images est maintenant vérifiée

Ce complément actualise la limite de lecture binaire exposée dans `V21_RECOVERY_AUDIT_2027-01-01.md`. **Les 80 blobs d’images ont désormais tous été relus et vérifiés sur leurs octets**, après leur ancrage dans le commit documentaire [7cdc2af276e9a8b81c8e18cbf04bb9c84dfe31ac](https://github.com/darknigthmare/hellbound-hotel-manager/commit/7cdc2af276e9a8b81c8e18cbf04bb9c84dfe31ac).

Le commit a pour arbre `dd9281fcf5ce9aef6c9b2c8122397cee620cca74` et pour parent `c8619406d9cf1461c92bf1985899b6a1ea3045de`. Sa vérification porte sur cette référence immuable ; elle ne prétend pas constater le déplacement ultérieur de la branche PR16 ou sa fusion dans master.

## Résultats

| Contrôle | Résultat |
|---|---:|
| Chemins V21 présents avec SHA, taille et mode exacts | 233 / 233 |
| Blobs V21 uniques ancrés | 222 |
| Chemins binaires présents avec SHA, taille et mode exacts | 89 / 89 |
| Blobs binaires relus en base64, décodés et vérifiés | 80 / 80 |
| Octets binaires uniques vérifiés | 45 741 428 |
| Sources historiques V10/V14 supplémentaires conservées exactement dans l’arbre | 16 / 16 |
| Écart détecté | 0 |

L’arbre récursif contient 6 553 entrées et n’est pas tronqué. La vérification a rapproché tous les chemins de `publication-manifest.json` de l’arbre du commit, puis lu un chemin par blob binaire unique avec `fetch_file`, `encoding=base64`, au commit immuable.

Pour chacun des 80 objets binaires, le contrôle a décodé strictement le base64, comparé la longueur au checkpoint, recomputé l’empreinte Git sur l’en-tête du blob et ses octets, puis vérifié sa concordance avec le SHA attendu et le SHA renvoyé par l’API. Un SHA-256 est aussi enregistré. Les 89 copies correspondant aux chemins prévus sont maintenant disponibles dans l’archive locale de travail.

Les 142 blobs texte déjà vérifiés et les 80 blobs binaires désormais vérifiés forment **222 blobs exacts sur 233 chemins V21**. Les textes représentent 1 608 560 octets uniques ; l’ensemble texte et images représente **47 349 988 octets uniques**, soit **52 047 243 octets répartis sur les 233 chemins** avec leurs doublons historiques.

## Ce qui change dans le rapport préliminaire

La catégorie de 80 objets « reçus mais non décodables en UTF-8 » décrit correctement l’étape antérieure à l’ancrage. Elle doit maintenant se lire **« 80 blobs binaires ancrés et vérifiés octet par octet »**. L’ancrage fournit un chemin et un commit utilisables par la lecture base64, ce qui résout la limitation précédente du connecteur.

Les autres résultats restent ceux de l’audit figé : 14 blobs sur 15 chemins prévus existaient déjà ailleurs dans master ; 329 blobs sur 360 chemins répondaient 404. Ces 329 objets n’ont pas été recherchés à nouveau pendant ce complément et ne sont toujours pas déclarés définitivement perdus.

## Portée de la preuve

Cette vérification prouve la conservation des octets et leur présence dans l’arbre du commit. **Elle ne certifie ni la qualité visuelle, ni la fidélité artistique, ni la présence dans le build, ni le fonctionnement du jeu.** Aucune image n’a été évaluée artistiquement et aucun script récupéré ou test du jeu n’a été exécuté.

Le reçu exploitable est `anchored-object-verification.json` : il contient les 233 contrôles de chemins V21, les 80 contrôles d’octets binaires et les 16 contrôles des sources historiques V10/V14. Il conserve les références de commit et d’arbre, les tailles et les empreintes, sans chemin d’environnement local ni donnée personnelle.
