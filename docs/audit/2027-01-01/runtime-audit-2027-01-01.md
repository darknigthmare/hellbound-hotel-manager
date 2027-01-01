# Audit du runtime — 1er janvier 2027

## Conclusion

Le jeu actuel contient déjà un ensemble conséquent de fonctions et d'assets. L'audit identifie **un défaut de jeu reproduit** dans la répétition des missions d'entretien, **une dérive documentaire majeure** qui réclamait 101 illustrations déjà raccordées, puis des limites de contenu, d'entrées et de livraison à prioriser. Ces catégories ne doivent pas être confondues: une fonction historique remplacée par une nouvelle mécanique ne constitue pas automatiquement un oubli.

Périmètre: `darknigthmare/hellbound-hotel-manager`, branche master, commit `a933259a12cb393577edb5b16e6e31540c706848`. Audit en lecture seule. Aucune modification du dépôt, des branches, des PR ou des sauvegardes utilisateur. Aucun ancien patch réappliqué.

P1 = correction prioritaire d'un défaut confirmé ou d'une source de planification trompeuse. P2 = fonctionnalité ou qualité à programmer si elle appartient à la cible du jeu. P3 = extension de périmètre à décider avant investissement. Les priorités P2/P3 ne sont pas des déclarations de régression.

## État réel compté dans les exports runtime

| Domaine | État au commit inspecté | Qualification |
|---|---:|---|
| Roster | 208 | 100 Hazbin, 108 Helluva |
| Kits | 45 individuels, 163 exhibition | Les noms et statistiques individuels existent; seuls quatre kits ont une signature mécanique |
| Signatures | 4 | Vaggie, Mimzy, Blitzø, Sallie May |
| Stages | 51 | 49 accessibles sans l'option saison 3; deux stages saison 3 sous option explicite |
| Costumes | 105 | 99 `staticReadyOnly`, dont 78 apports de réserve; six à plusieurs poses clés |
| Poses individuelles | 37 entrées | Suppléments aux banques; six fallbacks déclarés, plus Stella en portrait historique |
| Finishers | 43 nommés | Cinq poses d'impact propres; un accessoire de Lucifer; durée commune de 1 500 ms |
| Récits personnels | 43 routes, 129 chapitres | Trois chapitres par route; 165 combattants sans route personnelle |
| Illustrations personnelles | 127 sur 129 beats | Deux fallbacks documentés après refus du générateur: `husk:rival`, `sirpentious:intro` |
| Campagne globale | Neuf chapitres, onze illustrations | Intro, neuf scènes, épilogue |
| Illustrations V4 | 138 | Tous les chemins enregistrés existent dans l'arbre Git; qualité des pixels non auditée ici |
| Modes standalone | Neuf | Versus IA, local, dojo, arcade, survie, boss rush, histoire, campagne et tournoi |

Les compteurs proviennent des modules actuels chargés sous Node, pas de l'ancien classeur. Les résultats complets sont dans `coverage-results.json`; les 165 identités sans route y sont listées. Les deux kits individuels sans route sont les personnages AU `sim_applicant_marlow` et `sim_applicant_ember`: cela ne suffit pas à conclure qu'une route leur est nécessaire.

Le manager contient déjà le tutoriel First Arrival, Hotel Shift actif, opérations de chambre/personnel, incidents, économie, fatigue, progression par jour, dossiers de réhabilitation, réputation, relations, codex et extension Helluva. Les sauvegardes ont des validations, transactions et mécanismes de récupération: cet audit ne les décrit pas comme inexistantes.

La survie actuelle est une série de 20 adversaires avec reprise possible après défaite et PV remis à neuf entre duels. C'est le comportement documenté par l'interface, pas une survie par attrition ou un parcours infini. Les stages fournissent décors/présentation/musique; aucune conclusion de collision environnementale jouable ne doit être tirée de leur nombre.

Sources de la synthèse: [src/standalone/roster.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/roster.ts), [src/standalone/progression.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/progression.ts), [src/lib/infernal-appearances.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-appearances.ts), [src/lib/infernal-finishers.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-finishers.ts), [src/lib/pentagram-stages.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-stages.ts), [src/standalone/campaign.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/campaign.ts), [src/standalone/campaign-illustrations-v4.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/campaign-illustrations-v4.ts), [src/standalone/campaign-global.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/campaign-global.ts).

## Matrice des constats

| ID | Priorité | Nature | Constat |
|---|---|---|---|
| RT-01 | P1 | Défaut reproduit | Une chambre redevenue sale ou endommagée peut bloquer Hotel Shift |
| RT-02 | P1 | Documentation dérivée erronée | L'annexe réclame 103 illustrations alors que 101 sont déjà raccordées |
| RT-03 | P2 | Limite de mécanique actuelle | Saut et accroupissement ne modifient pas les collisions de frappe |
| RT-04 | P2 | Couverture de contenu | 208 sélections ne représentent pas 208 systèmes de combat individuels |
| RT-05 | P2 | Couverture artistique | La plupart des costumes sont des illustrations statiques |
| RT-06 | P2 | Couverture artistique | 43 finishers nommés, seulement 5 poses d'impact dédiées |
| RT-07 | P2 | Couverture narrative | Deux illustrations personnelles restent sur fallback; l'étendue des récits doit rester explicite |
| RT-08 | P2 | Entrées utilisateur | Aucun support manette natif ou remappage persistant dans le runtime inspecté |
| RT-10 | P2 | Limite de persistance | Le profil standalone cesse d'accepter des résultats après 10 000 duels |
| RT-11 | P2 | Couverture audio | La bande musicale existe; la couche de feedback sonore de combat reste à faire |
| RT-12 | P2 | Fonction historique partiellement remplacée | CampaignRuns: sauvegardes solides, mais pas de vrais slots de campagne locaux |
| RT-13 | P2 | Fonction historique partiellement remplacée | SupplyChain: stocks et achats présents, prévisions avancées absentes |
| RT-14 | P2 | Fonction historique partiellement remplacée | CanonGuardian: contrôles dispersés, audit global interactif non retrouvé |
| RT-09 | P3 | Périmètre optionnel | Le combat reste local/IA; sauvegarde cloud ne signifie pas multijoueur |
| RT-15 | P3 | Fonction historique absente | Le pack desktop Tauri n'est pas dans la livraison courante |

## Constats détaillés

### RT-01 — Une chambre redevenue sale ou endommagée peut bloquer Hotel Shift

**P1 · Défaut reproduit.** L'identité de mission room:<numéro>:<statut> ne change pas lorsque le besoin se reproduit. Le premier succès enregistre un marqueur définitif; la sélection repropose la chambre mais le deuxième succès est refusé comme déjà récompensé.

**Preuve.** Diagnostic exécuté: nettoyage de room:101:messy au jour 1 réussi, même chambre redevenue messy au jour 2 sélectionnée sous le même id et refusée; stock inchangé au second essai. La page Rooms empêche de passer directement une chambre déjà messy/damaged à clean.

**Action proposée.** Identifier chaque occurrence d'entretien par un identifiant ou une révision durable créée à l'entrée dans messy/damaged. Conserver l'idempotence par occurrence et prévoir une migration des marqueurs historiques. Un suffixe de jour seul ne couvre pas deux vrais incidents le même jour.

**Recette.** Deux callbacks du même objectif ne dépensent/récompensent qu'une fois; une nouvelle salissure le même jour et le jour suivant devient accomplissable; export/import conserve cette distinction; le prochain objectif s'affiche après succès.

**Vérification réalisée.** Fonctions réelles exécutées sous Node; parcours UI non exécuté.

Sources: [src/lib/hotel-shift.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/hotel-shift.ts#L300-L334); [src/lib/hotel-shift.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/hotel-shift.ts#L373-L379); [src/lib/hotel-shift-resolution.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/hotel-shift-resolution.ts#L13-L39); [src/pages/Rooms.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/Rooms.tsx#L52-L66); [src/pages/HotelShift.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/HotelShift.tsx#L398-L440).

### RT-02 — L'annexe réclame 103 illustrations alors que 101 sont déjà raccordées

**P1 · Documentation dérivée erronée.** Production illustrations récit est calculé depuis ASSET_COVERAGE.json historique: 129 emplacements, 26 illustrés. Le runtime V4 contient 127 illustrations personnelles pour les mêmes 129 emplacements. L'écart est une source obsolète du générateur, pas 103 assets absents.

**Preuve.** Correspondance exécutée id+beat: 103 lignes historiques, 101 déjà registered_v 4, 2 fallback. Le registre total contient 138 images (127 personnelles+11 globales), toutes présentes dans l'arbre Git courant. Le JSON historique annonce aussi 30 stages/6 costumes contre 51/105 actuels.

**Action proposée.** Conserver le classeur historique comme preuve; ajouter un erratum au backlog actif et générer désormais la couverture à partir des exports runtime versionnés. Ne pas produire de nouveau les 101 images. La correction active précise husk:rival et sirpentious:intro seulement.

**Recette.** Le prochain rapport distingue V1 archivé/V3 route/V4 registre; affiche 129, 127, 2 pour le récit personnel et 9 chapitres / 11 images globaux; le mapping de chaque ancienne ligne reste consultable.

**Vérification réalisée.** Comparaison de registres exécutée; existence des 138 chemins vérifiée dans l'arbre Git; qualité graphique non inspectée.

Sources: [docs/standalone/build-franchise-coverage-workbook.py](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/docs/standalone/build-franchise-coverage-workbook.py#L24-L26); [docs/standalone/build-franchise-coverage-workbook.py](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/docs/standalone/build-franchise-coverage-workbook.py#L254-L256); [docs/standalone/ASSET_COVERAGE.json](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/docs/standalone/ASSET_COVERAGE.json); [src/standalone/campaign-illustrations-v4.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/campaign-illustrations-v4.ts#L35-L41); [src/standalone/campaign.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/campaign.ts#L43-L68).

### RT-03 — Saut et accroupissement ne modifient pas les collisions de frappe

**P2 · Limite de mécanique actuelle.** Le moteur représente une distance horizontale et une garde; le saut est une action de pose verrouillée. Une frappe à portée touche de la même façon idle, jump et crouch. Les joueurs gardent un ordre gauche/droite et ne se croisent pas.

**Preuve.** Diagnostic de light à distance 7: idle 11 dégâts, jump 11, crouch 11; guard 3. La fonction d'impact teste uniquement la portée et la garde; l'état n'a pas d'axe vertical ni de hauteur d'attaque.

**Action proposée.** Si le jeu vise un combat avec jeu aérien, définir hauteur/hurtboxes, attaques basses/hautes/aériennes, atterrissage et règles de changement de côté. Sinon clarifier ces commandes comme poses expressives.

**Recette.** Un cas validé pour coup bas évité en saut, coup haut évité accroupi, anti-air, attaque aérienne et traversée selon les règles retenues; conserver le comportement déterministe des pas de simulation.

**Vérification réalisée.** Diagnostic de dégâts exécuté; absence de dimensions verticales confirmée dans le moteur.

Sources: [src/lib/pentagram-combat.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-combat.ts#L64-L101); [src/lib/pentagram-combat.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-combat.ts#L520-L558); [src/lib/pentagram-combat.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-combat.ts#L711-L742); [src/lib/pentagram-combat.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-combat.ts#L885-L911).

### RT-04 — 208 sélections ne représentent pas 208 systèmes de combat individuels

**P2 · Couverture de contenu.** Le roster contient 45 kits individuels et 163 kits exhibition. Tous utilisent trois catégories d'attaque paramétrées par stats/style; quatre combattants ont une signature mécanique: Vaggie, Mimzy, Blitzø, Sallie May.

**Preuve.** Exports runtime comptés, pas déduits d'une feuille ancienne. Les profils individuels ont bien identité, noms de coups et réglages; ils ne sont pas absents.

**Action proposée.** Prioriser les identités à individualiser et définir pour chacune une différence vérifiable de portée, timing, ressource ou règle. Documenter séparément présence au roster, kit individualisé et système signature.

**Recette.** Une matrice par personnage indique le niveau effectif de kit, les tests de comportement distinctif, le périmètre Simulation AU et les assets associés.

**Vérification réalisée.** Comptage des exports exécuté; revue de portée/timing commune.

Sources: [src/standalone/roster.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/roster.ts#L20-L134); [src/lib/pentagram-combat.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-combat.ts#L147-L211); [src/lib/pentagram-combat.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-combat.ts#L290-L305).

### RT-05 — La plupart des costumes sont des illustrations statiques

**P2 · Couverture artistique.** 105 costumes sont sélectionnables via le registre;99 ont staticReadyOnly et réutilisent ready pour toute action.78 viennent de la réserve. Les 6 autres reposent sur plusieurs poses clés, ce qui ne certifie pas des cycles complets. Stella garde son portrait historique;6 autres combattants sont explicitement en fallback de poses.

**Preuve.** costumePose retourne immédiatement outfit.ready pour staticReadyOnly. Les lacunes Glam strike et Carmilla loose-hair crouch existent encore; absence d'une pose individuelle supplémentaire ne signifie pas absence des banques atlas.

**Action proposée.** Produire des cycles cohérents pour les apparences prioritaires, ou garder l'étiquette illustration statique. Séparer dans le backlog pose clé, cycle, atlas, fallback et costume.

**Recette.** Revue visuelle idle/marche/garde/attaque/hit/KO/saut pour chaque costume prioritaire; cohérence d'incarnation et aucune inflation des compteurs via réutilisation de la même image.

**Vérification réalisée.** Comptage exécuté et routage des poses lu; pas de certification visuelle.

Sources: [src/lib/infernal-appearances.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-appearances.ts#L36-L97); [src/lib/infernal-appearances.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-appearances.ts#L119-L141); [src/lib/infernal-appearances.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-appearances.ts#L198-L200); [src/lib/infernal-appearances.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-appearances.ts#L296-L330).

### RT-06 — 43 finishers nommés, seulement 5 poses d'impact dédiées

**P2 · Couverture artistique.** Le registre déclare 43 finitions,8 familles d'effet et une séquence commune de 1 500 ms.5 ont un impactSprite propre; Lucifer possède un accessoire séparé.38 finitions fonctionnent avec les autres poses/effets, sans pose d'impact dédiée.

**Preuve.** Le déclenchement exige une entrée de registre et un KO de match; on ne peut pas extrapoler une finition unique à chacun des 208 combattants.

**Action proposée.** Distinguer finisher jouable commun, pose dédiée et animation spécifique. Prioriser un petit lot de storyboards, poses d'impact et transitions propres.

**Recette.** Pour chaque finition livrée: déclenchement, timing, rendu de chaque costume, accessoire, pause/reprise et mode mouvement réduit validés; compteur distinct des assets uniques.

**Vérification réalisée.** Registre et chronologie lus/comptés; rendu non inspecté.

Sources: [src/lib/infernal-finishers.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-finishers.ts#L3-L66); [src/components/PentagramLiveFight.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/components/PentagramLiveFight.tsx#L335-L351); [src/components/PentagramLiveFight.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/components/PentagramLiveFight.tsx#L999-L1006).

### RT-07 — Deux illustrations personnelles restent sur fallback; l'étendue des récits doit rester explicite

**P2 · Couverture narrative.** 43 routes personnelles V3 ont 3 chapitres chacune (129).127 des 129 beats intro/rival/ending disposent d'une illustration V4; manquent husk:rival et sirpentious:intro. La campagne globale a 9 chapitres et 11 images.165 des 208 combattants n'ont pas de route personnelle; parmi les 45 kits individuels, seuls Marlow/Ember sont sans route.

**Preuve.** Les absences se traduisent par fond de scène+portraits dans NarrativeArt. Elles ne bloquent pas le récit. Les routes sont linéaires, ce qui constitue le format actuel plutôt qu'un bug. Le README de livraison V5 consigne les deux scènes manquantes comme refusées par le générateur et non relancées: leur blocage est documenté, ce ne sont pas simplement deux exports oubliés.

**Action proposée.** Conserver le statut de blocage des deux scènes dans le backlog. Si la couverture des 43 routes reste la cible, décider du traitement de ces scènes dans le cadre autorisé avant tout nouveau chantier; aucune relance automatique ne découle de cet audit. Décider séparément si les 163 exhibition et les deux personnages AU doivent recevoir un récit; ne pas créer un backlog de 165 routes sans décision de portée.

**Recette.** 129/129 beats personnels si décidés, sources/assets présents et alt renseigné; filtrage saison 2 et version de route préservés; narration globale conservée.

**Vérification réalisée.** Comptage exécuté et 138 chemins existants dans Git.

Sources: [src/standalone/campaign.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/campaign.ts#L9-L40); [src/standalone/campaign-illustrations-v4.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/campaign-illustrations-v4.ts); [src/standalone/RunInterlude.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/RunInterlude.tsx#L21-L45); [src/standalone/RunInterlude.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/RunInterlude.tsx#L85-L111); [docs/standalone/README.md](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/docs/standalone/README.md#L168-L174).

### RT-08 — Aucun support manette natif ou remappage persistant dans le runtime inspecté

**P2 · Entrées utilisateur.** Les entrées de combat combinent clavier à touches fixes et pointeur/tactile. La recherche sur tous les fichiers runtime src ne trouve ni getGamepads ni événements de manette; les options de sauvegarde n'ont pas de profils de touches.

**Preuve.** Les handlers keyboard/pointer sont présents; ce constat ne nie pas l'usage éventuel d'une émulation clavier externe.

**Action proposée.** Ajouter une abstraction d'actions, détection 2 manettes, mapping/rebinding et retour d'état de connexion si ce périphérique fait partie de la cible.

**Recette.** Deux joueurs simultanés, déconnexion/reconnexion, pause, finisher, menus et accents AZERTY/QWERTY testés; mapping enregistré et restaurable.

**Vérification réalisée.** Recherche complète des sources téléchargées et lecture des bindings; aucun périphérique réel testé.

Sources: [src/components/PentagramLiveFight.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/components/PentagramLiveFight.tsx#L213-L244); [src/components/PentagramLiveFight.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/components/PentagramLiveFight.tsx#L711-L834); [src/standalone/progression.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/progression.ts#L22-L31).

### RT-10 — Le profil standalone cesse d'accepter des résultats après 10 000 duels

**P2 · Limite de persistance.** applyMatchResult refuse un nouveau résultat quand processedResultIds atteint 10 000, avec invitation à exporter puis démarrer un nouveau profil. L'export seul ne libère pas la capacité du profil existant.

**Preuve.** Limite intentionnelle et explicite, non une corruption. Déduplication, validation et atomicité existent déjà.

**Action proposée.** Prévoir avant ce seuil une migration/compaction du journal qui conserve totaux, déblocages, parcours et protection contre doublons; afficher la capacité restante si la limite reste assumée.

**Recette.** Un profil au seuil continue ou guide clairement une migration sans perte de collection; un callback déjà traité ne double pas les gains après compaction.

**Vérification réalisée.** Branche de code lue; pas de 10 000 parties jouées.

Sources: [src/standalone/progression.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/progression.ts#L12-L16); [src/standalone/progression.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/progression.ts#L310-L320).

### RT-11 — La bande musicale existe; la couche de feedback sonore de combat reste à faire

**P2 · Couverture audio.** Le système inspecté synthétise et joue une musique d'arène avec worker/cache/pause. Il ne contient pas de raccord des événements frappe, garde, KO ou dialogues à une banque de bruitages/voix; le réglage utilisateur est principalement soundtrack on/off.

**Preuve.** Le hook reçoit une partition de scène et gère une source de buffer; les options ne distinguent pas musique/effets/voix. Aucun audio n'a été généré, transcrit ou téléchargé pour cet audit.

**Action proposée.** Définir des événements audio et un mixage séparé musique/effets/voix, avec contenus originaux ou fournis autorisés. Prioriser hit/block/KO et navigation.

**Recette.** Feedback distinct, pas de doublon après pause/reprise, mute par catégorie et volumes cohérents; sous-titres si des voix sont ajoutées.

**Vérification réalisée.** Analyse d'intégration seulement; aucune écoute ou génération.

Sources: [src/components/usePentagramCombatSoundtrack.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/components/usePentagramCombatSoundtrack.ts#L29-L41); [src/components/usePentagramCombatSoundtrack.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/components/usePentagramCombatSoundtrack.ts#L143-L166); [src/standalone/progression.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/progression.ts#L22-L31); [src/standalone/InfernalVersus.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/InfernalVersus.tsx#L461-L486).

### RT-12 — CampaignRuns: sauvegardes solides, mais pas de vrais slots de campagne locaux

**P2 · Fonction historique partiellement remplacée.** Le manager dispose de sauvegarde centrale, export/import versionné, snapshots de récupération et cloud optionnel. Le module historique juillet promettait captures nommées, tags, comparaison et restauration des états de tous modules; cet ensemble n'est pas réimplémenté.

**Preuve.** Un STORAGE_KEY central et au plus 5 snapshots de récupération; Settings expose export/import et récupération, pas un gestionnaire de slots nommés.

**Action proposée.** Conserver l'archive et décider si des slots nommés restent nécessaires. Réutiliser le format de backup transactionnel actuel, sans réintroduire aveuglément les anciens localStorage séparés.

**Recette.** Deux campagnes nommées sont indépendantes; aperçu avant restauration, inventaire compris, import invalide sans mutation, migration documentée.

**Vérification réalisée.** Comparaison documentaire et lecture du runtime.

Sources: [src/db/localDb.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/db/localDb.ts#L33-L35); [src/pages/Settings.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/Settings.tsx#L191-L238); [src/pages/Settings.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/Settings.tsx#L282-L288).

Archive comparée: `audit/library/july_text/hellbound-campaign-runs-patch/docs/campaign-runs-save-slots.md`.

### RT-13 — SupplyChain: stocks et achats présents, prévisions avancées absentes

**P2 · Fonction historique partiellement remplacée.** Resources gère bar/clean/food, ledger, achats atomiques et limites de capacité. Le forecast à 7 jours, les stocks privacy/linge/matériaux, commandes et simulations de pénurie détaillées de l'archive juillet ne sont pas présents sous cette forme.

**Preuve.** Le coût journalier est appliqué par campaign-day; ce n'est pas une projection future par catégorie ni une chaîne logistique séparée.

**Action proposée.** Reprendre les besoins, pas les anciens fichiers: d'abord une projection lisible et sans mutation des dépenses/stocks à 7 jours, puis décisions d'achat et conséquences intégrées au modèle actuel.

**Recette.** Le forecast n'altère pas la sauvegarde; hypothèses visibles; écarts aux jours réellement simulés expliqués; aucune double dépense.

**Vérification réalisée.** Comparaison documentaire et code.

Sources: [src/pages/Resources.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/Resources.tsx#L15-L20); [src/pages/Resources.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/Resources.tsx#L47-L100); [src/lib/campaign-day.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/campaign-day.ts#L36-L49).

Archive comparée: `audit/library/july_text/hellbound-supply-chain-patch/docs/supply-chain-budget-system.md`.

### RT-14 — CanonGuardian: contrôles dispersés, audit global interactif non retrouvé

**P2 · Fonction historique partiellement remplacée.** Le codex actuel annonce explicitement une vérification des métadonnées des seules entrées visibles, avec corrections manuelles. Des gardes existent dans imports/timeline/règles, mais le rapport global personnages/relations/économie/modules et les corrections proposées de Canon Guardian 2.0 ne sont pas restaurés comme module.

**Preuve.** L'UI dit ne pas auditer personnages, factions et relations et ne pas prouver la vérité d'une citation. Il serait erroné d'appeler le scanner courant une certification canon complète.

**Action proposée.** Fédérer les validations existantes dans un rapport non destructif, avec provenance, portée/spoilers et correction explicite; ne jamais inventer une référence.

**Recette.** Rapport global reproductible; chaque règle montre entité et preuve; simulation et canon séparés; correctifs prévisualisés et réversibles; aucun canon inféré d'un score.

**Vérification réalisée.** Lecture de l'UI/validations et archive.

Sources: [src/pages/LoreCodex.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/LoreCodex.tsx#L438-L450); [src/lib/lore-validation.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/lore-validation.ts); [src/lib/export-import.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/export-import.ts#L1033-L1042).

Archive comparée: `audit/library/july_text/hellbound-canon-guardian-patch/docs/canon-guardian-system.md`.

### RT-09 — Le combat reste local/IA; sauvegarde cloud ne signifie pas multijoueur

**P3 · Périmètre optionnel.** Les 9 modes standalone contiennent versus/local/training/parcours, sans mode réseau. Aucun WebSocket/RTCPeerConnection ou protocole de synchronisation de combat n'est déclaré dans src. Le journal de résultat n'enregistre pas une séquence complète d'entrées permettant un replay.

**Preuve.** Les sous-pas du moteur sont déterministes, mais cela ne suffit pas à constituer rollback netcode, matchmaking ou replay. Le réseau identifié est la sauvegarde Supabase du manager.

**Action proposée.** Décider si le multijoueur et les replays sont dans la cible avant tout chantier. Si oui: contrat d'entrée/horloge, version de règles, replay reproductible, puis transport et récupération de désynchronisation.

**Recette.** Replay d'un même input-log identique entre exécutions; pertes/latence/reconnexion éprouvées pour un éventuel mode réseau.

**Vérification réalisée.** Recherche runtime; aucune connexion réseau de jeu tentée.

Sources: [src/standalone/progression.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/standalone/progression.ts#L8-L19); [src/lib/pentagram-combat.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-combat.ts#L279-L283); [src/lib/pentagram-combat.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/pentagram-combat.ts#L1006-L1066); [src/cloudAccount.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/cloudAccount.ts).

### RT-15 — Le pack desktop Tauri n'est pas dans la livraison courante

**P3 · Fonction historique absente.** L'arbre courant ne contient ni src-tauri ni moteur/page Tauri et package.json ne déclare pas les commandes/dependencies desktop de l'archive. La cible actuelle est React/Vite navigateur.

**Preuve.** Recherche de l'arbre Git complet non tronqué et scripts npm. Aucun exécutable natif n'a été inspecté.

**Action proposée.** Conserver le pack historique et décider la cible desktop avant réintégration; adapter ensuite config, stockage et builds OS aux sources actuelles.

**Recette.** Build natif reproductible par OS ciblé, migration de sauvegarde navigateur, import/export et données conservées après mise à jour.

**Vérification réalisée.** Inventaire Git et scripts; pas de build Tauri.

Sources: [package.json](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/package.json).

Archive comparée: `audit/library/july_text/hellbound-tauri-desktop-patch/docs/tauri-desktop-pack.md`.

## Archives de juillet: absent, partiel ou remplacé?

Les anciennes pages absentes du dossier `src/pages` ne prouvent pas que leur finalité a disparu. Cette table compare les fonctions décrites dans les README/docs extraits des ZIP et les sources actuelles; elle ne certifie pas la parité complète du code de chaque ZIP.

| Ancien module | Statut fonctionnel | Équivalent actuel et manque restant |
|---|---|---|
| CampaignRuns | Partiellement remplacé | Backup JSON versionné, récupération et cloud présents. Slots locaux nommés/tagués/comparés et capture de tous les anciens états séparés absents sous cette forme. RT-12. |
| DailyOperations | Boucle remplacée | `campaign-day.ts` applique coûts, fatigue et pression; Hotel Shift sélectionne et résout les objectifs. Les quatre phases matin/après-midi/soir/nuit avec budget d'actions de l'ancien module ne sont pas le modèle courant. À arbitrer comme choix de design. |
| CanonGuardian | Partiellement remplacé | Validations de données et de lore présentes, mais scanner UI limité au codex visible; pas de rapport global fédéré ni corrections proposées équivalentes. RT-14. |
| RedemptionCasefile | Finalité largement intégrée | `Rehabilitation.tsx` contient sessions, conditions de dossier, incidents bloquants, finalisation transactionnelle AU et historique protégé. Le module et son JSON indépendant ne sont plus présents; la rédemption n'est pas automatiquement canonisée. Ne pas classer toute la fonction comme perdue. |
| SupplyChain | Partiellement remplacé | Stocks/achats/budget existants. Prévisions à sept jours, catégories privacy/linge, chaîne de commandes et pénuries de l'archive non retrouvées. RT-13. |
| MediaWar | Partiellement remplacé | `Reputation.tsx` a actions média, cooldowns et journal; `campaign-day.ts` applique la pression Vees. Moteur séparé de rumeurs/cycles et jauges proof/privacy non retrouvé sous la forme de l'archive. |
| Tauri | Absent de la cible actuelle | Pas de `src-tauri` ni de scripts desktop; le pack historique reste matière à réintégration volontaire. RT-15. |

Sources courantes complémentaires: [src/lib/campaign-day.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/campaign-day.ts#L10-L118), [src/lib/hotel-shift.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/hotel-shift.ts#L343-L443), [src/pages/Rehabilitation.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/Rehabilitation.tsx#L98-L127), [src/pages/Rehabilitation.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/Rehabilitation.tsx#L387-L429), [src/pages/Reputation.tsx](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/pages/Reputation.tsx#L32-L105), [src/types/index.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/types/index.ts#L239-L254).

## Correction documentaire du classeur COVERAGE

La feuille « Production illustrations récit » comporte 103 lignes parce que son générateur charge `ASSET_COVERAGE.json`, dont le résumé est encore à 26 affectations illustrées sur 129, avec les anciens chemins V1 `/assets/story/infernal-versus/...`. Le registre chargé aujourd'hui est `CAMPAIGN_ILLUSTRATIONS_V4` et les nouvelles routes sont V3. Les sources de ces deux inventaires ne sont donc pas équivalentes.

La correction à annexer au document d'audit est:

> La liste historique de 103 illustrations non déclarées ne constitue pas le backlog courant. Au commit a933259a12cb393577edb5b16e6e31540c706848, 101 de ces affectations sont raccordées au registre V4. Deux affectations personnelles restent sur fond de scène et portraits: Husk — rival; Sir Pentious — intro. La couverture active est de 127/129 beats personnels, complétée par 11 illustrations de la campagne globale. Les 138 chemins enregistrés existent dans Git. Ce constat vérifie le raccordement des fichiers, sans certifier la fidélité visuelle ni la fluidité.

Conserver le classeur historique intact. Mettre à jour la source de génération pour une future édition, et joindre le mapping ligne par ligne `document-drift-results.json` à l'audit actuel. Le simple nom « coverage » ou une date récente de compilation du classeur ne garantit pas la fraîcheur de chacun de ses JSON d'entrée.

| Sujet | Document historique | Runtime actuel | Correction d'interprétation |
|---|---|---|---|
| Tiffany | « casting non raccordé » | `referenceUnavailable`, `fighterEligible:false`, `lore-only`; test d'exclusion du roster | Restriction documentaire explicite dans le dépôt. Ne pas inventer un design puis le compter comme canon. Ce n'est pas un oubli automatique d'asset. |
| Stella | Portrait historique de remplacement | Toujours retourné par `infernalFallbackPose` | Lacune artistique toujours réelle; priorité produit à décider, pas incident de fichier manquant. |
| Six fallbacks | Katie, Tom, Mammon, Vortex, Glitz, Glam | Toujours `fallbackToKeyPoses:true` | Constat valide; ces images ne sont pas des cycles complets. |
| Glam | Attaque individuelle non déclarée | Pas de `strike` dans son jeu de poses; ready remplace le contact | Constat valide et précisément borné. |
| Carmilla cheveux lâchés | Crouch non déclaré | `crouch:undefined`, fallback ready | Constat valide pour ce costume; ne dit rien des autres animations de Carmilla. |
| Poses individuelles supplémentaires | Longue liste guard/lightContact/hit absents | Banques atlas encore utilisées lorsque la pose supplémentaire n'existe pas | Dire « pose supplémentaire absente », pas « personnage incapable d'animer cette action ». |
| Finishers | 38 poses dédiées absentes | 43 finitions, cinq impactSprites, 38 sans impactSprite dédié | Compteur toujours cohérent; ne pas dire 38 finishers injouables. |
| Récits | 103 illustrations absentes | 101 désormais raccordées, deux fallbacks | Backlog historique obsolète, correction nécessaire. |

Sources pour Tiffany/poses: [src/data/hazbin-directory.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/data/hazbin-directory.ts#L198), [src/tests/standalone-roster.test.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/tests/standalone-roster.test.ts#L137-L142), [src/lib/infernal-appearances.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-appearances.ts#L36-L141), [src/lib/infernal-appearances.ts](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/src/lib/infernal-appearances.ts#L198-L200), [docs/standalone/build-franchise-coverage-workbook.py](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/docs/standalone/build-franchise-coverage-workbook.py#L24-L26), [docs/standalone/build-franchise-coverage-workbook.py](https://github.com/darknigthmare/hellbound-hotel-manager/blob/a933259a12cb393577edb5b16e6e31540c706848/docs/standalone/build-franchise-coverage-workbook.py#L254-L256).

## Vérifications et limites

Exécuté:

- Chargement des modules runtime actuels et comptage des registres.
- Diagnostic de combat isolé: idle/jump/crouch/garde comparés à situation identique.
- Diagnostic de mission d'entretien: premier succès et nouvelle occurrence le lendemain.
- Correspondance des 103 lignes historiques avec le registre actuel: 101 raccordées, deux fallbacks.
- Contrôle des 138 chemins narratifs contre l'arbre Git récursif non tronqué.
- Recherche dans tous les fichiers runtime `src` récupérés pour manette, transport de combat et audio; comparaison de sept descriptions de modules des ZIP de juillet.

Le chargeur de diagnostic adapte uniquement les extensions d'import TypeScript et les imports de types pour Node; aucune expression runtime n'est modifiée. Les fixtures isolées ne constituent pas une recette navigateur complète. Le défaut d'entretien est reproduit au niveau des fonctions de domaine, sans prétendre avoir cliqué le parcours UI.

Non exécuté par ce sous-audit: installation npm, suite Vitest complète, build complet, tests navigateur, manette réelle, tests de charge, audition audio, revue de pixels des centaines d'assets. Les résultats CI et captures analysés par l'audit parent restent des preuves distinctes. Une CI verte ne certifie ni la fidélité 1:1, ni l'absence de défaut logique hors tests.

Les fichiers et le code actuels ont été lus; aucune conclusion d'absence n'est fondée seulement sur un document historique. Ce sous-audit ne garantit pas que toutes les conversations ChatGPT ou tous les fichiers de la Library ont été retrouvés: cette réconciliation appartient à l'audit parent.

## Fichiers de preuve

- `runtime-audit-2027-01-01.json`: 15 constats structurés, priorité, recette et URLs immuables.
- `coverage-results.json`: compteurs exacts et identités sans route.
- `diagnostic-results.json`: reproduction Hotel Shift et résultat de combat.
- `document-drift-results.json`: mapping des 103 anciennes lignes vers l'état actuel.
- `registered-narrative-files.json`: existence des chemins dans Git.
- `diagnostics.mjs`, `coverage-diagnostic.mjs`, `document-drift-diagnostic.mjs`, `diagnostic-loader.mjs`: diagnostics reproductibles.
- `source/`: copies locales des sources lues, rattachées au commit indiqué; aucune mutation du dépôt.
