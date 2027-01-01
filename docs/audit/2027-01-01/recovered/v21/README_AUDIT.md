# Archive V21 : récupération historique du 1er janvier 2027

Ce dossier conserve les objets V18–V20 explicitement référencés dans le checkpoint V21 du 27 novembre 2026 et retrouvés hors des arbres des branches actuelles. La référence de comparaison est master `a933259a12cb393577edb5b16e6e31540c706848`. Le checkpoint source porte le Git blob SHA `fe751ae02c39d04c0558fc1bfcf68194f8c426c6`.

## Portée

Le manifeste propose 233 chemins d’archive, reposant sur 222 blobs uniques : 144 chemins texte / 142 blobs et 89 chemins d’images / 80 blobs. Les textes ont été récupérés et contrôlés octet par octet par longueur et empreinte Git. Les objets binaires répondent à la lecture par SHA, mais le connecteur ne les décode pas en UTF-8 ; leur conservation repose sur leur ancrage par SHA dans l’arbre du commit de publication. Les rapports distinguent ces deux niveaux de vérification.

Les noms de fichiers et sous-dossiers reproduisent les chemins prévus dans le checkpoint, sous le préfixe documentaire de cette archive. Les octets des objets historiques sont préservés, y compris leurs liens, assertions de tests, dates et chemins historiques. Ces éléments ne décrivent pas nécessairement la version actuelle du jeu.

## Comment utiliser cette archive

Consulter d’abord le rapport V21 et les manifestes. Retrouver un ancien document par `source_path`, puis contrôler son `sha` dans le commit d’archive. Pour une reprise de développement, comparer explicitement l’ancien contenu aux sources actuelles et qualifier chaque changement avant toute intégration.

**Ne pas exécuter les scripts archivés, activer le workflow historique, ouvrir les HTML avec accès réseau ou recopier automatiquement les fichiers vers les dossiers actifs.** Aucun de ces fichiers n’a été exécuté pendant la récupération. Les copies de configuration, scripts et workflow sont conservées comme preuves documentaires, dans ce dossier.

Les images archivées ne sont pas comptées comme assets actifs, costumes jouables ou contenu validé visuellement. La parité Git ne prouve ni l’équivalence fonctionnelle, ni la qualité artistique, ni la présence dans le build.

## Éléments non résolus

Parmi les 565 blobs du checkpoint, 14 sont déjà présents ailleurs dans master, 222 sont proposés pour cette archive et 329 répondent actuellement 404 à la lecture par SHA. Ces derniers ne sont pas déclarés définitivement perdus : une copie peut encore exister dans une archive ou une pièce jointe autorisée.

La présence de cette archive ne suffit pas à autoriser la suppression de conversations ChatGPT. Le contenu propre à chaque conversation doit encore être rapproché d’une copie persistante identifiée.
