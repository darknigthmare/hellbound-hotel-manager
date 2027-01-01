# Production statique V18 — huit dessins

Cette vague poursuit les manquants documentés de la bible V17. Les huit dessins ont passé une revue graphique indépendante avec leurs limites explicites. Le registre `delivery-register.json` indique séparément l’état de la recette dans le runtime.

## Contenu retenu

| Dessin | Usage | Limite de couverture |
| --- | --- | --- |
| Arackniss, concept de la créatrice de 2025 | Archive de la silhouette assise visible | Ne ferme pas la lacune de base entière de la série ou du combat. |
| Adam sans masque, PR-07 | Portrait tête et col | VAR-012 partiel ; animations faciales et atlas non ajoutés. |
| Striker, poncho de Western Energy | Tenue statique sélectionnable | Proportions du merchandising officiel ; armes et munitions de VAR-028 restent à produire. |
| Moxxie, robe du mariage arrangé | Tenue statique sélectionnable | Pose liée du pin officiel ; mains et pieds cachés, aucun nouveau cycle. |
| Sloth, distributeur mural de gants | Accessoire de galerie | Petit détail de décor redessiné ; plis et projection approximatifs. |
| Crimson, chaise à trois lobes | Accessoire de galerie | V1 retenue pour sa palette ; contours et perspective régularisés. |
| Crimson, trophée ailes et queue | Accessoire de galerie | V2 corrigée ; plaque encore plus étroite que la source. |
| Crimson, anneau denté | Accessoire de galerie | V2 corrigée à douze pointes et médaillon rond ; formes plus régulières que la source. |

## Comptage et fidélité

- 8 dessins retenus, 8 PNG maîtres et 8 WebP de diffusion comptés, soit 16 fichiers et 11 295 517 octets.
- 16 appels imagegen : 14 images produites, dont 8 retenues et 6 candidats non sélectionnés conservés ; 2 demandes refusées sans relance.
- 8 entrées de galerie ajoutées : 149 → 157. Deux familles de tenues statiques ajoutées : 27 → 29.
- Aucune nouvelle identité, base entière de combat, animation, mécanique, arène ou kit jouable.
- Les 115 bases existantes ne changent pas ; 94 identifiants de catalogue correspondant à 93 identités restent sans base entière. Les familles de manquants se recoupent et ne doivent pas être additionnées.

Tous les PNG natifs sont conservés. Les huit exports sont sans perte avec égalité de **tous les pixels RGBA**, y compris les couleurs sous alpha nul. Ce contrôle technique ne constitue pas une certification de fidélité artistique exacte 1:1. Les observations détaillées et les sources primaires réellement inspectées figurent dans les handoffs et les trois revues indépendantes.

## Refus et cibles ouvertes

Les tentatives Alastor Radio Demon (`VAR-007`, requête `02b5b3d6-77ce-47fd-b8be-424f6f4950e6`) et Lucifer Demon (`VAR-011`, requête `4c104c3f-fdca-4d2d-a645-4a5ab1d894a3`) n’ont produit aucune image. Elles sont ajoutées aux exclusions de relance. Les refus historiques, dont `VAR-010`, restent conservés.

Les portraits et concepts n’effacent pas les besoins de modèles complets. Les six cibles techniques, quatre décors précis, cinq ensembles partiels et les deux illustrations personnelles toujours manquantes restent suivis dans le registre ; leur périmètre exact est hérité de V17.

## Preuves et validation

- `hazbin-handoff.json`, `helluva-handoff.json`, `environment-handoff.json` : fichiers, prompts, références et candidats.
- `helluva-review-of-hazbin.json`, `hazbin-review-of-helluva.json`, `environment-independent-review.json` : examens graphiques indépendants.
- `assembly-qa.json` : vérifications d’assemblage, empreintes et égalité RGBA.
- `check-browser.cjs` : recette réelle du bundle CI sur ordinateur et mobile émulé ; navigation, filtres, références, tenues et combat d’entraînement.
- `audit-runtime-coverage.mjs` : correspondance entre les références actives du code et les octets du bundle.
- `pr-history-through-v17.md` : description antérieure de la PR conservée pour préserver l’historique.

Au premier commit d’intégration, les contrôles navigateur et la bible V18 sont encore en attente. Aucun résultat navigateur n’est déduit de la seule revue d’image. La finalisation remplace ce paragraphe par les preuves réellement obtenues.
