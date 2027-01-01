"""Integrate the third static-art wave while preserving earlier unpublished deliveries."""
import copy
import hashlib
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BATCH = "continuation-20261214-c"
DOCS = "docs/standalone/production-20261214-c"
REGISTER = f"{DOCS}/delivery-register.json"
BASE = "9032825eb795b82df5ae88d95c3fa1aa726f358c"
REMOTE_BASE = "77fc3a5925511e3bfafe19cf61b7157ad94bce7c"


def read(path):
    return json.loads((ROOT / path).read_text())


def write(path, value):
    destination = ROOT / path
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


def upsert(rows, value):
    for index, row in enumerate(rows):
        if row.get("id") == value["id"]:
            rows[index] = value
            return
    rows.append(value)


def checksum(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def main():
    previous = read("docs/standalone/production-20261214-b/publication-register.json")
    handoffs = {kind: read(f"production/{BATCH}/{kind}/handoff.json")
                for kind in ("characters", "costumes", "stages")}
    assets = [copy.deepcopy(asset) for handoff in handoffs.values() for asset in handoff["assets"]]
    assert len({asset["id"] for asset in assets}) == len(assets)
    assert not set(asset["id"] for asset in previous["assets"]) & set(asset["id"] for asset in assets)
    catalogue = read("art/infernal-versus/production/reserve-assets.json")
    for asset in assets:
        for field in ("master", "export"):
            assert (ROOT / asset[field]).is_file(), asset[field]
            actual = checksum(asset[field])
            assert asset.get(field + "Sha256", actual) == actual, asset[field]
            asset[field + "Sha256"] = actual
        asset.update(batchId=BATCH, deliveryRegister=REGISTER,
                     fidelityOneToOneCertified=False, newPlayableKits=0,
                     newAnimationCycles=0, inGameChecked=False)
        if asset["kind"] != "stage_scenery":
            asset.setdefault("sourceIdentityId", asset.get("fighterId"))
            assert asset["sourceIdentityId"]
            assert asset.get("spoilerScope") in ("season_1", "season_2", "season_3"), asset["id"]
            asset.update(runtimeStatus="reserve", frameCoverage="full_body")
            asset["runtimeUsage"] = "Apparence statique sélectionnable avec le kit déjà associé au personnage."
            asset["addsStandaloneBase"] = asset["kind"] in ("character_base", "support_base", "enemy_base")
            asset["newIdentity"] = False
            upsert(catalogue["assets"], copy.deepcopy(asset))
    catalogue["date"] = "2026-12-14"
    for batch in ("continuation-20261214", "continuation-20261214-b", BATCH):
        if batch not in catalogue["sourceBatches"]:
            catalogue["sourceBatches"].append(batch)
    write("art/infernal-versus/production/reserve-assets.json", catalogue)

    plan = read("docs/standalone/extension-plan.json")
    source_id = "SRC-CONTINUATION-20261214-C"
    if not any(row[0] == source_id for row in plan["sources"]):
        plan["sources"].append([source_id, "Dépôt / production", "Troisième vague du 14 décembre 2026",
                                "2026-12-14", "Dessins statiques, références inspectées et reconstructions décrites individuellement.",
                                f"{DOCS}/README.md"])
    for asset in assets:
        if asset["kind"] in ("character_base", "support_base", "enemy_base"):
            row = next(item for item in plan["roster"] if item["id"] == asset["sourceIdentityId"])
            if row.get("staticProduction") and row["staticProduction"].get("batchId") != BATCH:
                row.setdefault("staticProductionHistory", []).append(copy.deepcopy(row["staticProduction"]))
            row.update(status="Partiel", asset="Base entière individuelle statique et atlas existant",
                       currentStaticCoverage="Un dessin entier statique, sélectionnable avec le kit existant. " + " ".join(asset["fidelityNotes"]),
                       next="Animations propres et comparaison plus précise des détails reconstruits.")
            row["staticProduction"] = {key: asset[key] for key in ("id", "master", "export", "masterSha256", "exportSha256", "sourceIdentityId", "frameCoverage", "batchId")}
            row["staticProduction"].update(assetId=asset["id"], register=REGISTER, addsStandaloneBase=True,
                                          fullBodyBaseStillMissing=False, newIdentity=False, animationCycles=0,
                                          runtimeSelectable=True, fidelityOneToOneCertified=False)
        elif asset["kind"] == "costume_base":
            for variant_id in asset.get("variantIds", []):
                row = next(item for item in plan["variants"] if item["id"] == variant_id)
                row.update(status="Partiel")
                incarnations = row.setdefault("staticIncarnations", [])
                upsert(incarnations, {"id": asset["id"], "assetId": asset["id"], "batchId": BATCH,
                                      "master": asset["master"], "export": asset["export"],
                                      "register": REGISTER, "fidelityOneToOneCertified": False})
                row["currentStaticCoverage"] = f"{len(incarnations)} incarnation(s) statique(s) enregistrée(s). Dernier ajout : {asset['reference']}. Les transitions et cycles restent à produire."
        elif asset["kind"] == "stage_scenery":
            existing = next((item for item in plan["stages"] if item["id"] == asset["id"]), {})
            row = copy.deepcopy(existing)
            row.update(id=asset["id"], name=asset["name"], franchise=asset["franchise"],
                       place=asset["district"], continuity=asset["continuity"], source=source_id,
                       reference="; ".join(ref["url"] for ref in asset["references"]),
                       status="Partiel",
                       runtimeId=asset["id"], batchId=BATCH, runtimeStageIntegrated=True,
                       export=asset["export"], thumbnail=asset["thumb"], register=REGISTER,
                       inGameChecked=False, fidelityOneToOneCertified=False,
                       currentStaticCoverage="Décor panoramique statique, sans personnage incrusté. " + " ".join(asset["fidelityNotes"]))
            upsert(plan["stages"], row)
    upsert(plan["tasks"], {"id": "ART-20261214-C", "domain": "Production artistique",
                           "title": "Bases, costumes et intérieurs — troisième vague du 14 décembre",
                           "detail": "Compléter des dessins absents à partir de références identifiées, puis les raccorder au vestiaire et aux stages.",
                           "status": "Partiel", "priority": "P1", "lot": "V3", "effort": "L", "depends": "Runtime autonome",
                           "acceptance": "Dessins retenus, exports exacts, sources conservées et contrôle dans le jeu.", "source": source_id, "path": REGISTER})
    write("docs/standalone/extension-plan.json", plan)

    audit = subprocess.run(["node", "scripts/audit-infernal-assets.mjs"], cwd=ROOT, capture_output=True, text=True)
    (ROOT / DOCS / "qa").mkdir(parents=True, exist_ok=True)
    (ROOT / DOCS / "qa/asset-audit.log").write_text(audit.stdout + audit.stderr)
    assert audit.returncode == 0, "Active assets must resolve; inspect qa/asset-audit.log"
    coverage = read("docs/standalone/ASSET_COVERAGE.json")
    counts = {"distinctDrawings": len(assets), "masterPng": len(assets), "losslessWebp": len(assets),
              "thumbnails": sum(bool(asset.get("thumb")) for asset in assets),
              "newStandaloneBases": sum(bool(asset.get("addsStandaloneBase")) for asset in assets),
              "newStaticCostumes": sum(asset["kind"] == "costume_base" for asset in assets),
              "newStages": sum(asset["kind"] == "stage_scenery" for asset in assets),
              "reconstitutedHistoricalDrawings": sum(bool(asset.get("recoveryOfHistoricalArtwork")) for asset in assets),
              "newPlayableKits": 0, "newAnimationCycles": 0, "newIdentities": 0}
    counts["deliveredImageFiles"] = counts["masterPng"] + counts["losslessWebp"] + counts["thumbnails"]
    production = coverage["productionCoverage"]
    cumulative = {"catalogueIds": production["catalogueIds"],
                  "distinctProductionIdentitiesAfterKnownAlias": production["distinctProductionIdentities"],
                  "activeFighters": coverage["summary"]["fighters"],
                  "standaloneBases": production["registeredIndividualBaseIds"],
                  "catalogueIdsWithoutStandaloneBase": len(production["missingBaseIds"]),
                  "distinctProductionIdentitiesWithoutStandaloneBase": len(production["missingDistinctProductionIdentities"]),
                  "reserveGalleryEntries": coverage["reserveSummary"]["artworks"],
                  "activeStages": coverage["summary"]["stages"],
                  "additionalStaticWardrobeChoices": coverage["reserveSummary"]["selectableStaticAppearances"]}
    delivery = {"schemaVersion": 1, "date": "2026-12-14", "batchId": BATCH, "baseCommit": BASE, "remoteBaseCommit": REMOTE_BASE,
                "branch": "feat/infernal-versus-continuation-20261214-c", "register": REGISTER,
                "status": "integrated_validation_in_progress", "counts": counts, "cumulativeCounts": cumulative,
                "fidelityOneToOneCertified": False, "publicationStatus": "local_only_awaiting_explicit_publication_approval",
                "historicalRecoveryAudit": f"{DOCS}/historical-recovery-audit.json", "assets": assets,
                "sourceHandoffs": [f"production/{BATCH}/{kind}/handoff.json" for kind in handoffs],
                "verification": {"pixelExactExports": len(assets), "activeAssetPaths": "passed", "browser": "pending", "technical": "pending"}}
    write(REGISTER, delivery)
    combined = copy.deepcopy(delivery)
    combined.update(batchId="publication-20261214", register=f"{DOCS}/publication-register.json",
                    sourceRegisters=[previous["register"], REGISTER],
                    assets=previous["assets"] + assets,
                    counts={key: previous["counts"].get(key, 0) + value for key, value in counts.items()})
    write(f"{DOCS}/publication-register.json", combined)
    old_meta = copy.deepcopy(plan["meta"].get("latestStaticDelivery", {}))
    if old_meta and old_meta.get("batchId") != BATCH and not any(item.get("batchId") == old_meta.get("batchId") for item in plan["meta"].get("staticDeliveryHistory", [])):
        plan["meta"].setdefault("staticDeliveryHistory", []).append(old_meta)
    summary = {key: value for key, value in delivery.items() if key not in ("assets", "sourceHandoffs", "verification")}
    plan["meta"]["latestStaticDelivery"] = summary
    plan["meta"]["latestDelivery"] = {key: value for key, value in summary.items() if key not in ("counts", "cumulativeCounts")}
    runtime = plan["meta"]["currentRuntime"]
    runtime.update(batchId=BATCH, baseCommit=BASE, remoteBaseCommit=REMOTE_BASE,
                   stages=cumulative["activeStages"], additionalStaticWardrobeChoices=cumulative["additionalStaticWardrobeChoices"])
    runtime["rendering"]["wardrobe"] = f"{cumulative['additionalStaticWardrobeChoices']} dessins de réserve sélectionnables comme apparences statiques, avec les kits existants."
    runtime["validation"].update(technicalEvidence=f"{DOCS}/qa/technical-qa.json", browserEvidence=f"{DOCS}/qa/browser-qa.json", visualReview="Recette du lot courant en cours.")
    runtime["workbook"]["continuation"] = f"{DOCS}/INFERNAL_VERSUS_BIBLE_2026-12-14_C.xlsx"
    write("docs/standalone/extension-plan.json", plan)
    print(json.dumps({"new": counts, "publication": combined["counts"], "cumulative": cumulative}, ensure_ascii=False))


if __name__ == "__main__":
    main()
