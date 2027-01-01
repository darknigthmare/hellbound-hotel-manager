# Costumes — continuation C du 14 décembre 2026

Le handoff final contient **quatre apparences statiques nouvelles**, pour des identités déjà présentes. Il n’ajoute ni identité, ni kit, ni animation. La recette dans le jeu appartient au responsable de l’intégration ; toutes les lignes de ce handoff conservent `inGameChecked: false` et `fidelityOneToOneCertified: false`.

| Asset | Continuité | Référence principale | Dimensions | Limites alpha > 16 |
| --- | --- | --- | --- | --- |
| `vaggie-two-wings-battle-s1` | S1 | Tenue de bataille S1E8 et ailes retrouvées S1E7 | 1536 × 1024 | `[31, 21, 1508, 1007]` |
| `lucifer-horned-demon-s1` | S1 | Transformation cornue du final S1E8 | 1536 × 1024 | `[177, 13, 1365, 1011]` |
| `alastor-enlarged-demon-s1e5` | S1 | Forme agrandie avec ramure, cou et tentacules S1E5 | 1024 × 1536 | `[48, 29, 983, 1517]` |
| `charlie-rainbow-tux-pilot` | `pilot_legacy` | Veste du musical officiel de 2018 repris dans le pilote 2019 | 1024 × 1536 | `[249, 43, 908, 1498]` |

## Sources et décisions

Les URL, auteurs, instants inspectés, fichiers de référence et empreintes SHA-256 sont conservés dans `handoff.json`. Les références sont de petits aperçus officiels de 320 × 180 pixels, complétés dans deux cas par des reproductions secondaires d’images de l’épisode clairement désignées comme telles. Aucune lecture plein format de ces épisodes n’est revendiquée.

Pour **Vaggie**, les captures officielles 176 s et 178 s corroborent le contexte de repousse/vol, mais ne montrent pas les deux ailes au complet. Leur morphologie détaillée est documentée par une reproduction secondaire HD. La tenue de bataille et les ailes sont assemblées dans une pose de repos reconstruite.

Pour **Lucifer**, les deux cornes, la petite flamme, le chapeau autour des cornes et les motifs oculaires de doublure distinguent cette transformation de l’apparence à six ailes du lot B. Le déploiement et la posture sont reconstruits.

Pour **Alastor**, le résultat reste une illustration de forme agrandie : aucune mécanique de géant, collision étendue ou attaque de tentacule n’est créée. Le cou segmenté et les extrémités sont reconstruits depuis les plans inspectés.

Pour **Charlie**, la veste rose/rouge à revers noirs et le pantalon noir distinguent l’apparence de sa chemise seule du pilote et de son tailleur rouge de série. Une seconde génération corrige les boutons de taille et réduit les jambes évasées de la première image. La première version est conservée comme `superseded` ; elle n’est pas exportée au runtime.

## Audit des doublons et cible écartée

Les historiques V19/V20 avaient déjà documenté Charlie en chemise et Husk du pilote. Le parent a confié leur reconstitution à `characters_c` : ces deux travaux ne sont pas comptés dans ce handoff. Sir Pentious général S1E8 et Alastor pilote étaient aussi déjà documentés et n’ont pas été recréés ici.

La candidature **Sera, forme angélique S1E6** est écartée pour cette vague. Les aperçus officiels de Welcome to Heaven et de Gate of Heaven ne montrent pas la transformation entière ; ceux de A Little Slice of Heaven passent de l’attente de son arrivée à sa forme humanoïde. Les sources et instants examinés restent dans `auditSkipped`. Aucune image de Sera n’a été générée et aucune forme S2 n’a été substituée.

Les refus historiques restent conservés : Pentious racheté, Lute à prothèse dorée S2, Valentino pilote, Carmilla accroupie et les périmètres refusés Razzle/Dazzle/Egg Boiz. Aucun de ces assets n’a été relancé.

## Contrôles effectués

- Cinq sorties imagegen au total : quatre retenues et une version Charlie remplacée ; aucun refus imagegen dans ce lot.
- PNG natifs copiés sans retouche et identiques octet pour octet aux fichiers générés.
- Exports WebP `lossless=True, exact=True` ; égalité de tous les octets RGBA décodés, y compris les couleurs invisibles sous alpha nul.
- Transparence native et contours complets ; aucun pixel alpha > 16 sur les bords.
- Inspection visuelle des sources, des images produites et des prévisualisations séparées sur fond gris.
- Aucun traitement artistique au moyen de Pillow : uniquement extraction de petites vues de référence, export sans perte et QA séparée.

La commande `python production/continuation-20261214-c/costumes/qa/build_handoff.py` reconstruit les mesures et vérifie les égalités natives et RGBA. Les prompts utilisés sont conservés sous `prompts/`, les originaux sous `masters/` et les exports sous `public/assets/production/continuation-20261214-c/costumes/`.
