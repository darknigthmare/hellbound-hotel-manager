"""Register the accepted 2026-12-14 artwork without replacing earlier deliveries."""
import copy
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BATCH = "continuation-20261214"
BASE = "77fc3a5925511e3bfafe19cf61b7157ad94bce7c"
REGISTER = "docs/standalone/production-20261214/delivery-register.json"

def read(path):
    return json.loads((ROOT / path).read_text())

def write(path, data):
    target = ROOT / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")

def upsert(rows, row):
    for i, existing in enumerate(rows):
        if existing.get("id") == row["id"]:
            rows[i] = row
            return
    rows.append(row)

def main():
    characters = read("production/continuation-20261214/characters/handoff.json")["assets"]
    costumes = read("production/continuation-20261214/costumes/handoff.json")["assets"]
    stages = read("production/continuation-20261214/stages/handoff.json")["assets"]
    assert (len(characters), len(costumes), len(stages)) == (6, 5, 4)
    all_assets = characters + costumes + stages
    assert len({item["id"] for item in all_assets}) == 15
    catalogue = read("art/infernal-versus/production/reserve-assets.json")
    for item in characters + costumes:
        assert item["kind"] in ("character_base", "costume_base")
        assert (ROOT / item["export"]).is_file()
        registered = copy.deepcopy(item)
        registered["batchId"] = BATCH
        registered["runtimeUsage"] = "Apparence entière statique sélectionnable dans le vestiaire, avec le kit existant du personnage."
        registered["deliveryRegister"] = REGISTER
        upsert(catalogue["assets"], registered)
    catalogue["date"] = "2026-12-14"
    write("art/infernal-versus/production/reserve-assets.json", catalogue)

    plan = read("docs/standalone/extension-plan.json")
    runtime = plan["meta"]["currentRuntime"]
    if runtime.get("batchId") != BATCH:
        plan["meta"]["runtimeHistory"].append(copy.deepcopy(runtime))
    runtime.update(date="2026-12-14", batchId=BATCH, baseCommit=BASE, stages=55, additionalStaticWardrobeChoices=89)
    runtime["rendering"]["wardrobe"] = "81 bases entières et 8 costumes de réserve proposés en apparences statiques ; chaque choix réutilise le kit de son porteur. Les autres costumes déjà raccordés restent disponibles."
    runtime["validation"] = {"catalogue": "208 combattants, 45 kits propres et 163 profils d'exhibition conservés. 11 nouvelles apparences statiques et 4 nouveaux stages intégrés.", "technicalEvidence": "docs/standalone/production-20261214/qa/technical-qa.json", "browserEvidence": "docs/standalone/production-20261214/qa/browser-qa.json", "fidelityOneToOneCertified": False, "visualReview": "Sources et images natives inspectées ; recette dans le jeu en cours."}
    runtime["workbook"]["continuation"] = "docs/standalone/production-20261214/INFERNAL_VERSUS_BIBLE_2026-12-14.xlsx"
    previous_delivery = plan["meta"].get("latestStaticDelivery")
    if previous_delivery and previous_delivery.get("batchId") != BATCH and not any(x.get("batchId") == previous_delivery.get("batchId") for x in plan["meta"].get("staticDeliveryHistory", [])):
        plan["meta"].setdefault("staticDeliveryHistory", []).append(copy.deepcopy(previous_delivery))
    counts = {"distinctDrawings": 15, "masterPng": 15, "losslessWebp": 15, "thumbnails": 4, "deliveredImageFiles": 34, "newStandaloneBases": 6, "newStaticCostumes": 5, "newStages": 4, "newPlayableKits": 0, "newAnimationCycles": 0, "newIdentities": 0, "generationAttempts": 19, "supersededCandidates": 4}
    cumulative = {"catalogueIds": 209, "distinctProductionIdentitiesAfterKnownAlias": 208, "activeFighters": 208, "standaloneBases": 121, "catalogueIdsWithoutStandaloneBase": 88, "distinctProductionIdentitiesWithoutStandaloneBase": 87, "reserveGalleryEntries": len(catalogue["assets"]), "activeStages": 55, "additionalStaticWardrobeChoices": 89}
    delivery = {"date": "2026-12-14", "batchId": BATCH, "baseCommit": BASE, "branch": "feat/infernal-versus-continuation-20261214", "register": REGISTER, "status": "integrated_validation_in_progress", "counts": counts, "cumulativeCounts": cumulative, "fidelityOneToOneCertified": False, "scope": "Six premières bases entières, cinq costumes et quatre stages. Toutes les incarnations sont statiques ; zones masquées documentées comme reconstruites."}
    plan["meta"]["latestStaticDelivery"] = copy.deepcopy(delivery)
    plan["meta"]["latestDelivery"] = {k:v for k,v in delivery.items() if k not in ("counts", "cumulativeCounts")}
    source_id = "SRC-CONTINUATION-20261214"
    if not any(row[0] == source_id for row in plan["sources"]):
        plan["sources"].append([source_id, "Dépôt / production", "Personnages, costumes et stages — 14 décembre 2026", "2026-12-14", "15 images retenues depuis les références des épisodes et du court officiel ; sources secondaires identifiées et reconstructions décrites individuellement.", "docs/standalone/production-20261214/README.md"])
    for asset in characters:
        row = next(item for item in plan["roster"] if item["id"] == asset["sourceIdentityId"])
        if row.get("staticProduction", {}).get("batchId") != BATCH and row.get("staticProduction"):
            row.setdefault("staticProductionHistory", []).append(copy.deepcopy(row["staticProduction"]))
        row.update(asset="Base entière statique et atlas existant", status="Partiel", currentStaticCoverage="Base entière statique sélectionnable avec le kit d'exhibition existant. Les cycles propres restent à produire. " + " ".join(asset["fidelityNotes"]))
        row["staticProduction"] = {k:asset[k] for k in ("id", "master", "export", "masterSha256", "exportSha256", "frameCoverage", "runtimeStatus", "sourceIdentityId", "spoilerScope")}
        row["staticProduction"].update(assetId=asset["id"], batchId=BATCH, addsStandaloneBase=True, newIdentity=False, animationCycles=0, fullBodyBaseStillMissing=False, runtimePlayable=True, fidelityOneToOneCertified=False, register=REGISTER)
        row["next"] = "Produire les animations propres et comparer les détails reconstruits à de futures références lisibles."
        if row["id"] in ("hz_ethan", "hz_velvette_assistant"):
            row["continuity"] = "season_1"
            row["reference"] = "Hazbin Hotel S1E2 — Radio Killed the Video Star"
            row["role"] = "Vox assistant" if row["id"] == "hz_ethan" else "Velvette assistant"
    for asset in costumes:
        upsert(plan["variants"], {"id": "VAR-20261214-" + asset["id"], "fighter": asset["sourceIdentityId"], "name": asset["name"], "type": "Costume", "reference": "; ".join(asset["referenceUrls"]), "requirements": "Cycles propres et comparaison future des parties reconstruites.", "canonEvidence": asset["reference"], "priority": "P2", "lot": "V3", "source": source_id, "status": "Partiel", "batchId": BATCH, "assetId": asset["id"], "currentStaticCoverage": "Un dessin entier statique sélectionnable. " + " ".join(asset["fidelityNotes"]), "master": asset["master"], "export": asset["export"], "register": REGISTER})
    for asset in stages:
        upsert(plan["stages"], {"id": asset["id"], "name": asset["name"], "franchise": asset["franchise"], "place": asset["reference"], "continuity": asset["continuity"], "canonicalState": " ".join(asset["fidelityNotes"]), "priority": "P2", "lot": "V3", "source": source_id, "reference": "; ".join(x["url"] for x in asset["references"]), "design": "Fond unique statique, sans personnage incrusté, adapté au duel. Miniature indépendante du fichier de jeu ; pas de nouveaux plans de parallaxe.", "status": "Ajout PR", "runtimeId": asset["id"], "batchId": BATCH, "runtimeStageIntegrated": True, "export": asset["export"], "thumbnail": asset["thumb"], "inGameChecked": False, "fidelityOneToOneCertified": False, "register": REGISTER})
    upsert(plan["tasks"], {"id": "ART-20261214", "domain": "Production artistique", "title": "Six bases, cinq costumes, quatre stages", "detail": "Compléter des lacunes de dessin en pied et raccorder quinze ressources au runtime.", "status": "Ajout PR", "priority": "P1", "lot": "V3", "effort": "L", "depends": "Runtime autonome", "acceptance": "Fichiers natifs préservés, exports sans perte, choix sélectionnables et recette visuelle documentée.", "source": source_id, "path": REGISTER})
    upsert(plan["qa"], {"id": "QA-20261214", "domain": "Art et intégration", "scenario": "Apparences statiques et quatre arènes", "steps": "Sélectionner les nouveaux choix et afficher les quatre stages en combat.", "expected": "Les quinze exports se chargent ; corps entiers, alpha et appuis lisibles ; filtres S1/S2 conservés.", "priority": "P1", "status": "À vérifier", "method": "Navigateur et tests ciblés", "source": source_id, "evidence": "docs/standalone/production-20261214/qa/browser-qa.json"})
    write("docs/standalone/extension-plan.json", plan)
    register = copy.deepcopy(delivery)
    register.update(schemaVersion=1, assets=all_assets, verification={"nativeVisualReview": "passed_with_documented_limits", "pixelExactExports": 15, "browser": "pending", "technical": "pending"}, sourceHandoffs=["production/continuation-20261214/" + group + "/handoff.json" for group in ("characters", "costumes", "stages")])
    write(REGISTER, register)
    print(json.dumps({"catalogueEntries": len(catalogue["assets"]), "deliveryAssets": len(all_assets), "counts": counts, "runtimeStages": runtime["stages"]}, ensure_ascii=False))

if __name__ == "__main__":
    main()
