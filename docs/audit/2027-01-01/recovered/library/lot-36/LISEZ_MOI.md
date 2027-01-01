# Infernal Versus — lot complet du 14 décembre 2026

Ce paquet contient **36 dessins retenus : 9 bases, 16 costumes et 11 stages**, soit 83fichiers image (36 PNG,36 WebP,11 miniatures). La vague C apporte 10 dessins (6 apparences dont 2reconstitutions historiques,4 stages) aux 26 dessins A+B déjà préparés. Les sources du jeu, la bible Excel C et les preuves de validation sont incluses.

Les fichiers à intégrer sont sous `repo_files/`, à leur chemin relatif d’origine. Ce paquet complète `darknigthmare/hellbound-hotel-manager` depuis le commit distant `77fc3a5925511e3bfafe19cf61b7157ad94bce7c`. Le commit local préparé est `4f9b026ae66ff90d5ba46b76fe47bbace924e75a`. Il ne contient pas tout le jeu, ses dépendances ou un build de production. Vérifier la branche cible et ses changements plus récents avant toute intégration.

## À ouvrir

- `repo_files/docs/standalone/production-20261214-c/README.md` : contenu, provenance, accès dans le jeu et limites.
- `repo_files/docs/standalone/production-20261214-c/INFERNAL_VERSUS_BIBLE_2026-12-14_C.xlsx` : bible complète à 80 feuilles et 89 tableaux.
- `repo_files/docs/standalone/production-20261214-c/publication-register.json` : les 36 dessins, leurs chemins, sources et empreintes.
- `repo_files/docs/standalone/production-20261214-c/remaining-bases.json` :84 identités toujours sans couverture par une base individuelle, avec audit ciblé de 22 candidats cette vague.
- `repo_files/production/continuation-20261214-c/` :10 masters natifs, prompts retenus, handoffs et outils de contrôle.
- `repo_files/public/assets/production/continuation-20261214-c/` :10 WebP et 4 miniatures C.
- `repo_files/docs/standalone/production-20261214-c/qa/` :443 tests/51 suites,200 contrôles navigateur,56 captures dont 33 relues, et 1 397 empreintes de distribution vérifiées.

## État réel

Les six apparences et les quatre stages C sont intégrés dans la version locale. Le cumul runtime est de 62 stages et 103 apparences statiques supplémentaires. Les poses sont statiques et utilisent les kits existants. La fidélité artistique exacte 1:1 n’est pas certifiée ; les reconstructions et sources partielles sont documentées. Les contrôles mobiles emploient un viewport émulé.

La revue automatique d’autorisation a bloqué la publication GitHub précédente faute de confirmation suffisamment explicite du contenu et de sa destination. Aucun push de cette livraison ni création de PR n’a été réalisé. Cette archive est le paquet privé prêt à relire ; elle ne prouve pas une mise à jour de la version en ligne.

Les caches d’images de référence et les dessins remplacés non retenus restent hors du paquet ; les URL, minutages, provenances et décisions correspondantes sont conservés dans les registres. Les anciennes preuves A+B sont historiques et séparées des nouveaux contrôles C.

`PACKAGE_MANIFEST.json` fournit la taille et l’empreinte SHA-256 de chaque fichier du paquet. Toutes les entrées sont vérifiées après écriture.
