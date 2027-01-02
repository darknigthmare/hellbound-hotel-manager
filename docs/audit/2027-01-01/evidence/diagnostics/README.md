# Diagnostics de lecture seule

Ces fichiers .txt conservent les scripts réellement utilisés pour les diagnostics de cet audit. Ils ne sont pas exécutés par le jeu ou la CI. Pour les reproduire, utiliser une copie isolée du commit a933259a12cb393577edb5b16e6e31540c706848 sous un sous-dossier source, restituer les extensions .mjs et disposer d’un Node prenant en charge les imports TypeScript utilisés par le chargeur. Les résultats publiés décrivent l’environnement de cette session ; ils ne constituent pas une nouvelle recette navigateur ni une exécution de npm run qa.
