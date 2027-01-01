"""Rebuild measured costume handoff without changing any source pixels."""
from pathlib import Path
from PIL import Image
import hashlib
import json

ROOT = Path(__file__).resolve().parents[4]
BASE = Path("production/continuation-20261214-c/costumes")
EXPORT = Path("public/assets/production/continuation-20261214-c/costumes")
B = Path("production/continuation-20261214-b/costumes")

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def source(path, role):
    p = ROOT / path
    im = Image.open(p)
    return {"path": str(path), "sha256": sha(p), "bytes": p.stat().st_size,
            "dimensions": list(im.size), "mode": im.mode, "viewed": True, "role": role}

COMMON_LIMITS = [
    "Une seule illustration statique de repos ; aucun cycle, transition, rig ni kit nouveau.",
    "Comparaison visuelle native effectuée ; comparaison dans le jeu réservée à l’intégration.",
    "Fidélité 1:1 non certifiée : posture et détails fins reconstruits, notamment depuis les aperçus officiels de 320×180 pixels.",
]

SPECS = [
    {
        "id": "vaggie-two-wings-battle-s1", "fighterId": "vaggie",
        "name": "Vaggie · Deux ailes déployées, bataille S1",
        "extensionPlanIds": ["VAR-004"],
        "reference": "Hazbin Hotel S1E8 · tenue de bataille avec les deux ailes retrouvées en S1E7.",
        "sourceWorkTitle": "The Show Must Go On / Hello Rosie! — Hazbin Hotel S1",
        "nativeGenerationPath": "/workspace/scratch/8d8e1424fdc0/generated_images/exec-4cefc4a2-c912-4a8d-93fa-694c45412adc.png",
        "references": [
            {"url": "https://www.youtube.com/watch?v=lk6uf9Lkq9s", "kind": "official_clip", "title": "Carmilla Sings Out For Love | Hazbin Hotel", "author": "Amazon Prime Video UK & IE", "approximatePreviewTimesSeconds": [176, 178], "method": "Aperçus publics YouTube 320×180 inspectés ; pas de lecture plein format. Corroborent uniquement la séquence de repousse/vol : 176s montre la pose de vol avant déploiement, 178s le plancher et un morceau d’aile. Ces deux images ne montrent pas intégralement les ailes ; leur morphologie détaillée provient de la reproduction secondaire HD citée séparément."},
            {"url": "https://www.youtube.com/watch?v=7OIa6bri7aE", "kind": "official_clip", "title": "Lucifer Morningstar vs. Adam | Hazbin Hotel | Clip | Prime Video", "author": "Prime Video", "approximatePreviewTimesSeconds": [160, 165, 195, 215], "method": "Aperçus officiels inspectés dans le lot B : tenue de bataille, visage et proportions."},
            {"url": "https://www.youtube.com/watch?v=AP4gYXroxHw", "imageUrl": "https://i.ytimg.com/vi/AP4gYXroxHw/maxresdefault.jpg", "kind": "secondary_reproduction", "title": "Reproduction secondaire de la pose aux ailes déployées", "method": "Vignette 1280×720 inspectée. Utilisée pour les formes des plumes, jamais présentée comme une publication officielle."},
        ],
        "sourceFiles": [
            (B / "masters/vaggie-battle-s1.png", "previous_accepted_project_style_and_battle_uniform"),
            (BASE / "references/vaggie-wings-secondary.jpg", "secondary_wing_shape"),
            (BASE / "references/vaggie-regrowth-official-176s.png", "official_sequence_context_before_full_wing_deployment"),
            (BASE / "references/vaggie-regrowth-official-178s.png", "official_sequence_context_partial_wing_only"),
            (B / "references/vaggie-battle-full-secondary.jpg", "secondary_episode_uniform_screenshot"),
        ],
        "limitations": [
            "Assemblage documenté de la tenue de bataille S1E8 et des ailes retrouvées S1E7 ; la pose de repos complète n’est pas un décalque d’un plan unique.",
            "La séquence primaire documente le contexte de repousse/vol ; les deux captures primaires conservées ne constituent pas une vue complète des ailes. Leur dessin détaillé est fondé sur la reproduction secondaire HD inspectée.",
            "Les ailes sont deux ailes pâles de la repousse ; le dessin B sans ailes reste une apparence distincte.",
            "La lance, la symétrie des ailes et la position des mains sont réagencées pour la lisibilité statique.",
        ],
    },
    {
        "id": "lucifer-horned-demon-s1", "fighterId": "lucifer",
        "name": "Lucifer · Forme démoniaque cornue, final S1",
        "extensionPlanIds": ["VAR-011"],
        "reference": "Hazbin Hotel S1E8 · forme transformée cornue, petite flamme, six ailes et doublure aux yeux.",
        "sourceWorkTitle": "The Show Must Go On — Hazbin Hotel S1E8",
        "nativeGenerationPath": "/workspace/scratch/8d8e1424fdc0/generated_images/exec-fd510ef4-28eb-48f6-9af2-4b5e35654e55.png",
        "references": [
            {"url": "https://www.youtube.com/watch?v=7OIa6bri7aE", "kind": "official_clip", "title": "Lucifer Morningstar vs. Adam | Hazbin Hotel | Clip | Prime Video", "author": "Prime Video", "approximatePreviewTimesSeconds": [295], "method": "Aperçu public YouTube 320×180 inspecté : instant après transformation, Charlie partiellement devant le corps. Pas de lecture plein format."},
            {"url": "https://i.pinimg.com/736x/88/c7/de/88c7de386b4852ea9c6633741f8fcf2b.jpg", "kind": "secondary_reproduction", "title": "Reproduction secondaire du plan Lucifer transformé S1E8", "method": "Image 735×504 inspectée pour les deux cornes, flamme, yeux et motifs de doublure. Provenance secondaire, non revendiquée officielle."},
        ],
        "sourceFiles": [
            (BASE / "references/lucifer-horned-secondary.jpg", "secondary_episode_transformation_detail"),
            (B / "references/lucifer-adam-295s.png", "official_preview_frame"),
            (B / "masters/lucifer-six-wings-battle-s1.png", "previous_accepted_project_style_and_wings"),
        ],
        "limitations": [
            "Conserve le chapeau autour des deux cornes comme le plan inspecté ; silhouette cornue distincte de l’apparence B avant transformation.",
            "Pose debout et déploiement symétrique reconstruits ; pieds partiellement occultés dans le plan transformé et complétés par la tenue de référence.",
            "Flamme statique : aucune métamorphose ni animation de feu ou d’ailes ajoutée.",
        ],
    },
    {
        "id": "alastor-enlarged-demon-s1e5", "fighterId": "alastor",
        "name": "Alastor · Forme démoniaque agrandie S1E5",
        "extensionPlanIds": ["VAR-007"],
        "reference": "Hazbin Hotel S1E5 · grande forme, ramure, cou articulé, longs membres et quatre tentacules.",
        "sourceWorkTitle": "Dad Beat Dad — Hazbin Hotel S1E5",
        "nativeGenerationPath": "/workspace/scratch/8d8e1424fdc0/generated_images/exec-5815d8c1-8cbb-41e9-a516-92d0c8163c2a.png",
        "references": [
            {"url": "https://www.youtube.com/watch?v=KprmIkQfmnI", "kind": "official_clip", "title": "Alastor Making Other Demons Look Like Fluffy Bunnies | Hazbin Hotel | Prime Video", "author": "Prime Video", "approximatePreviewTimesSeconds": [370, 380, 385], "method": "Trois aperçus publics officiels 320×180 du passage S1E5 inspectés ; pas de lecture plein format."},
        ],
        "sourceFiles": [
            (BASE / "references/alastor-enlarged-official-370s.png", "official_preview_frame"),
            (BASE / "references/alastor-enlarged-official-380s.png", "official_preview_frame"),
            (BASE / "references/alastor-enlarged-official-385s.png", "official_preview_frame"),
            (B / "masters/alastor-broken-staff-s1.png", "previous_accepted_project_linework_and_uniform_only"),
        ],
        "limitations": [
            "Interprétation statique de la forme agrandie : aucune mécanique de géant, collision étendue, saisie ni attaque de tentacule n’est créée.",
            "Le cou segmenté, les mains, le bas des jambes et la disposition de la ramure sont reconstruits depuis des plans petits, partiellement occultés et en perspective.",
            "Les quatre tentacules reprennent le plan de forme entière ; leur courbure est adaptée au cadre. Les lumières vertes de scène sont omises.",
            "Pas de canne brisée dans cette incarnation ; l’image B n’a servi que pour les traits et la palette du costume.",
        ],
    },
    {
        "id": "charlie-rainbow-tux-pilot", "fighterId": "charlie",
        "name": "Charlie · Veste de scène, pilote",
        "continuity": "pilot_legacy", "spoilerScope": "season_1",
        "extensionPlanIds": [],
        "reference": "Inside of Every Demon is a Rainbow · veste rose à revers noirs et pantalon noir ; musical officiel de 2018 repris dans le pilote 2019.",
        "sourceWorkTitle": "Inside of Every Demon is a Rainbow — Vivziepop 2018 / Hazbin Hotel pilot 2019",
        "nativeGenerationPath": "/workspace/scratch/8d8e1424fdc0/generated_images/exec-b7c8b011-25df-4087-8fbe-7199263c22b0.png",
        "promptFile": BASE / "prompts/charlie-rainbow-tux-pilot-v2.txt",
        "references": [
            {"url": "https://www.youtube.com/watch?v=ZWrM-eDxTas", "kind": "official_clip", "title": "HAZBIN HOTEL - INSIDE OF EVERY DEMON IS A RAINBOW (ORIGINAL SONG) NOT FOR KIDS", "author": "Vivziepop", "published": "2018-10-05", "approximatePreviewTimesSeconds": [74, 90, 134, 174], "method": "Aperçus publics officiels 320×180 inspectés : 74s pose sur le piano, 90s visage et veste, 134s pantalon et taille, 174s silhouette debout complète. Pas de lecture plein format."},
        ],
        "sourceFiles": [
            (BASE / "references/charlie-rainbow-official-74s.png", "official_preview_frame"),
            (BASE / "references/charlie-rainbow-official-90s.png", "official_preview_frame"),
            (BASE / "references/charlie-rainbow-official-134s.png", "official_preview_frame"),
            (BASE / "references/charlie-rainbow-official-174s.png", "official_preview_frame"),
            (Path("production/continuation-20261214-c/characters/masters/charlie-pilot-shirt-2019-reconstructed-c.png"), "current_batch_pilot_face_and_linework_only"),
        ],
        "generationHistory": [
            {"iteration": 1, "nativeGenerationPath": "/workspace/scratch/8d8e1424fdc0/generated_images/exec-d22e34da-b1f3-43dc-8997-de14fae4c832.png", "master": str(BASE / "masters/charlie-rainbow-tux-pilot-v1.png"), "promptFile": str(BASE / "prompts/charlie-rainbow-tux-pilot.txt"), "status": "superseded", "reason": "Boutons jaunes initialement sur la veste et pantalon trop évasé."},
            {"iteration": 2, "nativeGenerationPath": "/workspace/scratch/8d8e1424fdc0/generated_images/exec-b7c8b011-25df-4087-8fbe-7199263c22b0.png", "promptFile": str(BASE / "prompts/charlie-rainbow-tux-pilot-v2.txt"), "status": "accepted", "change": "Correction imagegen ciblée : boutons sur le tissu noir de la taille, pantalon aminci, revers inférieurs rétrécis ; transparence native conservée."},
        ],
        "limitations": [
            "Apparence pilote antérieure à la série, conservée en continuité pilot_legacy ; aucune équivalence visuelle canonique avec le tailleur rouge de la série n’est affirmée.",
            "Veste de la prestation et des scènes du pilote, distincte de la chemise seule charlie-pilot-shirt-2019 reconstruite par characters_c et du costume de série courant.",
            "Pose de repos recomposée depuis plusieurs vues du numéro ; aucun chant, instrument, danse ou cycle de combat ajouté.",
            "La taille, la coupe des pans de veste et la finesse des chaussures restent une reconstruction depuis les petites captures ; la V2 corrige les boutons de taille et réduit les jambes évasées de la V1.",
        ],
    },
]

def make_asset(spec):
    spec = dict(spec)
    sid = spec["id"]
    master = BASE / "masters" / f"{sid}.png"
    export = EXPORT / f"{sid}.webp"
    im = Image.open(ROOT / master).convert("RGBA")
    exported = Image.open(ROOT / export).convert("RGBA")
    alpha = im.getchannel("A")
    hist = alpha.histogram()
    bounds = alpha.point(lambda a: 255 if a > 16 else 0).getbbox()
    w, h = im.size
    border = sum(v > 16 for v in alpha.crop((0, 0, w, 1)).getdata()) + sum(v > 16 for v in alpha.crop((0, h-1, w, h)).getdata()) + sum(v > 16 for v in alpha.crop((0, 1, 1, h-1)).getdata()) + sum(v > 16 for v in alpha.crop((w-1, 1, w, h-1)).getdata())
    exact = im.tobytes() == exported.tobytes()
    assert exact and hist[0] > 0 and border == 0
    native = Path(spec["nativeGenerationPath"])
    native_exact = sha(native) == sha(ROOT / master) if native.exists() else None
    assert native_exact is not False
    limits = spec.pop("limitations") + COMMON_LIMITS
    source_files = spec.pop("sourceFiles")
    promptfile = spec.pop("promptFile", BASE / "prompts" / f"{sid}.txt")
    return {
        "kind": "costume_base", "category": "costume", "franchise": "Hazbin Hotel",
        "spoilerScope": "season_1", "continuity": "season_1", "frameCoverage": "full_body",
        "pose": "ready", "facing": "right", "runtimeStatus": "reserve",
        "runtimeUsage": "Illustration statique alternative du combattant existant ; aucun kit ou cycle nouveau.",
        "batchId": "continuation-20261214-c", "accepted": True,
        "status": "accepted_with_documented_limits", "nativeVisualReviewed": True,
        "inGameChecked": False, "fidelityOneToOneCertified": False,
        "addsStandaloneBase": False, "newIdentity": False, "newAnimationCycles": 0, "newPlayableKits": 0,
        "sourceIdentityId": spec["fighterId"],
        **spec,
        "variantIds": spec["extensionPlanIds"],
        "extensionPlanCoverage": "Partiel : une base statique de l’apparence, sans animations, transitions ou mécanique propre.",
        "master": str(master), "export": str(export),
        "runtimeAssetUrl": "/" + str(export).removeprefix("public/"),
        "referenceUrls": [r["url"] for r in spec["references"]],
        "limitations": limits, "fidelityNotes": limits,
        "dimensions": list(im.size), "mode": "RGBA", "alphaBounds": list(alpha.getbbox()),
        "alphaBounds16": list(bounds), "alphaBoundsThreshold": 16,
        "alphaExtrema": list(alpha.getextrema()), "fullyTransparentPixels": hist[0],
        "faintAlphaPixels1To16": sum(hist[1:17]), "borderVisiblePixels": border,
        "margins": {"left": bounds[0], "top": bounds[1], "right": w-bounds[2], "bottom": h-bounds[3]},
        "suggestedGroundContactYPx": bounds[3]-1,
        "suggestedGroundContactYNormalized": round((bounds[3]-1)/h, 6),
        "groundContactNote": "Repère alpha du point bas de la chaussure, à valider dans le cadrage du moteur.",
        "masterSha256": sha(ROOT/master), "exportSha256": sha(ROOT/export),
        "nativeMasterByteIdentical": native_exact,
        "masterBytes": (ROOT/master).stat().st_size, "exportBytes": (ROOT/export).stat().st_size,
        "rgbaPixelSha256": hashlib.sha256(im.tobytes()).hexdigest(),
        "pixelExactExport": exact, "staticReadyOnly": True,
        "absenceCheck": {
            "inspectedFiles": ["art/infernal-versus/production/reserve-assets.json", "src/lib/infernal-appearances.ts", "src/lib/infernal-costumes-v8.ts", "docs/standalone/extension-plan.json", "docs/standalone/production-v21/RECOVERY_CHECKPOINT_2026-11-27.json"],
            "idPresentInCatalogAtHandoff": False, "idPresentInAuthoredAtHandoff": False,
            "distinctFromExistingCostumes": True,
            "note": "Absence vérifiée avant production et remise au responsable intégration ; mises à jour runtime ultérieures possibles.",
        },
        "sourceReferences": [source(path, role) for path, role in source_files],
        "generation": {"tool": "image_gen.imagegen", "mode": "builtin", "promptFile": str(promptfile), "prompt": (ROOT/promptfile).read_text()},
    }

if __name__ == "__main__":
    assets = [make_asset(s) for s in SPECS]
    handoff = {
        "schemaVersion": 1, "date": "2026-12-14", "batchId": "continuation-20261214-c",
        "scope": "Costumes manquants Hazbin Hotel · formes de saison 1 et éventuelles apparences pilotes distinctes.",
        "status": "complete_four_sourced_costumes", "generatedImages": len(assets) + 1,
        "acceptedImages": len(assets), "supersededImages": 1, "blockedOutputs": 0,
        "failedReferenceReadPreflight": 0, "fidelityOneToOneCertified": False,
        "assets": assets, "blockedAttempts": [], "superseded": [
            {"id": "charlie-rainbow-tux-pilot-v1", "status": "superseded_after_visual_review", "reason": "Boutons sur la veste au lieu du pantalon et jambes trop évasées ; corrigés artistiquement avec imagegen dans la V2.", "master": str(BASE / "masters/charlie-rainbow-tux-pilot-v1.png"), "masterSha256": sha(ROOT / BASE / "masters/charlie-rainbow-tux-pilot-v1.png"), "nativeGenerationPath": "/workspace/scratch/8d8e1424fdc0/generated_images/exec-d22e34da-b1f3-43dc-8997-de14fae4c832.png", "promptFile": str(BASE / "prompts/charlie-rainbow-tux-pilot.txt"), "replacedBy": "charlie-rainbow-tux-pilot"},
        ],
        "auditSkipped": [
            {"requestedTarget": "Charlie pilote 2019", "historicalId": "charlie-pilot-shirt-2019", "decision": "Évité comme nouvelle création : V19 déjà documenté au checkpoint V21. Reconstitution historique confiée par le parent à characters_c, hors ce handoff."},
            {"requestedTarget": "Husk pilote 2019", "historicalId": "husk-pilot-2019", "decision": "Évité comme nouvelle création : V20 déjà documenté au checkpoint V21. Reconstitution historique confiée par le parent à characters_c, hors ce handoff."},
            {"candidate": "sir-pentious-general-s1e8", "decision": "Non produit : costume général déjà documenté en V19."},
            {"candidate": "alastor-pilot-2019", "decision": "Non produit : dessin documenté dans v21.drawings."},
            {"candidate": "sera-angelic-form-s1e6", "decision": "Non produit : références primaires inspectées insuffisantes pour une silhouette complète de la forme angélique transformée. Aucune génération tentée, aucun refus ; aucune extension à une incarnation S2.", "sourceGap": True, "generationAttempted": False, "inspectedSources": [
                {"url": "https://www.youtube.com/watch?v=a9s6FRLNJAo", "title": "Welcome to Heaven Full Song | Hazbin Hotel | Prime Video", "author": "Prime Video", "inspectedPreviewTimesSeconds": "0–26 et 36–62 par pas de 1 seconde", "finding": "La séquence commence après la transformation : Sera humanoïde et ses ailes visibles, pas sa silhouette angélique intégrale distincte."},
                {"url": "https://www.youtube.com/watch?v=RFiEU6ZXyWg", "title": "Hazbin Hotel: Gate of Heaven | Prime Video", "author": "Prime Video Philippines", "inspectedPreviewTimesSeconds": "0–36 par pas de 1 seconde", "finding": "Le clip se termine après le contrôle de St. Peter et avant l’apparition de Sera ; pas de vue de la forme recherchée."},
                {"url": "https://www.youtube.com/watch?v=he543NS0bq8", "title": "A Little Slice of Heaven | Hazbin Hotel | Prime Video", "author": "Prime Video", "inspectedPreviewTimesSeconds": "0–175 par pas de 5 secondes", "finding": "55s montre le regard vers l’arrivée ; à 60s Sera est déjà humanoïde. L’échantillonnage inspecté saute l’instant de transformation. Les images du bloc0–175s ne fournissent pas la forme entière recherchée."},
            ]},
        ],
        "historicalRefusalsPreserved": ["Sir Pentious racheté VAR-010", "Lute prothèse dorée S2", "Valentino pilote 2019 V21", "Carmilla accroupissement", "Razzle / Dazzle / Egg Boiz — périmètres refusés conservés"],
        "globalLimitations": COMMON_LIMITS,
        "technicalMethod": "PNG natif copié sans retouche ; export Pillow WebP lossless exact=True ; égalité de tous les octets RGBA décodés vérifiée ; QA sur fond gris limitée à une prévisualisation séparée.",
    }
    (ROOT/BASE/"handoff.json").write_text(json.dumps(handoff, ensure_ascii=False, indent=2)+"\n")
    print(json.dumps({"assets": [{"id": a["id"], "dimensions": a["dimensions"], "alphaBounds16": a["alphaBounds16"], "margins": a["margins"], "pixelExactExport": a["pixelExactExport"]} for a in assets]}, ensure_ascii=False, indent=2))
