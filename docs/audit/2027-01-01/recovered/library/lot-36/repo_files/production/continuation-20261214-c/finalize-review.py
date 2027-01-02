"""Attach observed UI evidence to this wave without relabelling earlier checks."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = Path("docs/standalone/production-20261214-c")
QA = DOCS / "qa"


def read(path):
    return json.loads((ROOT / path).read_text())


def write(path, value):
    (ROOT / path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


delivery = read(DOCS / "delivery-register.json")
publication = read(DOCS / "publication-register.json")
visual = read(QA / "visual-review.json")
reports = []
for path in sorted((ROOT / QA).glob("*-browser-report.json")):
    report = json.loads(path.read_text())
    assert report["status"] == "capture_complete_pending_visual_review", path
    assert all(check["ok"] for check in report["checks"]), path
    for key in ("pageErrors", "consoleErrors", "failedResponses", "requestFailures"):
        assert not report[key], (path, key, report[key])
    reports.append((path.relative_to(ROOT).as_posix(), report))

captures = [capture for _, report in reports for capture in report["captures"]]
seen_appearances = {capture["assetId"] for capture in captures if capture["kind"] == "combat"}
seen_stages = {capture["stageId"] for capture in captures if capture["kind"] == "combat"}
ids = {asset["id"] for asset in delivery["assets"]}
assert len(ids) == len(delivery["assets"])
for asset in delivery["assets"]:
    assert asset["id"] in (seen_stages if asset["kind"] == "stage_scenery" else seen_appearances), asset["id"]
    assert asset["id"] in visual["reviewedAssetIds"], asset["id"]
capture_files = {capture["screenshot"] for capture in captures}
assert set(visual["reviewedScreenshots"]).issubset(capture_files)

browser = {
    "schemaVersion": 1,
    "date": "2026-12-14",
    "status": "passed_with_documented_limits",
    "method": "Chromium local, interface Dojo réelle, serveur Vite de développement ; état du jeu non injecté.",
    "viewports": [{"width": 1440, "height": 1000}, {"width": 390, "height": 844, "emulatedMobile": True}],
    "drawingsCheckedInGame": len(ids),
    "staticAppearancesChecked": sum(asset["kind"] != "stage_scenery" for asset in delivery["assets"]),
    "stagesChecked": sum(asset["kind"] == "stage_scenery" for asset in delivery["assets"]),
    "mobileAppearanceIds": sorted({capture["assetId"] for _, report in reports
                                    if report["runName"].startswith("mobile")
                                    for capture in report["captures"] if capture["kind"] == "wardrobe-selection"}),
    "checksPassed": sum(len(report["checks"]) for _, report in reports),
    "captures": len(captures),
    "capturesExplicitlyReviewed": len(visual["reviewedScreenshots"]),
    "pageErrors": [], "consoleErrors": [], "failedHttpResponses": [], "failedRequests": [],
    "inGameCheckedIds": sorted(ids),
    "reports": [path for path, _ in reports],
    "visualReview": str(QA / "visual-review.json"),
    "corrections": visual.get("corrections", []),
    "limitations": [
        "Les poses livrées restent statiques ; aucun nouveau cycle, match complet, technique, finisher, réseau ou audio n'est validé ici.",
        "Le mobile est un viewport émulé, sans mesure sur appareil physique.",
        "Les panoramas sont ajustés sans recadrage avec des marges colorées.",
        "La recette porte sur le serveur de développement. Les distributions sont compilées et leurs chemins vérifiés séparément.",
        "Cette validation de l'affichage ne certifie pas une fidélité artistique exacte 1:1.",
    ],
}
write(QA / "browser-qa.json", browser)

for register, path in [(delivery, DOCS / "delivery-register.json"), (publication, DOCS / "publication-register.json")]:
    register["status"] = "integrated_and_render_reviewed_locally"
    register["publicationStatus"] = "local_only_awaiting_explicit_publication_approval"
    register.setdefault("verification", {}).update(
        browser="passed", browserEvidence=str(QA / "browser-qa.json"),
        nativeImageEvidence=str(QA / "native-image-qa.json"),
        priorBatchEvidence="docs/standalone/production-20261214-b/qa/browser-qa.json",
    )
    for asset in register["assets"]:
        if asset["id"] in ids:
            asset["inGameChecked"] = True
            asset["inGameEvidence"] = str(QA / "browser-qa.json")
    write(path, register)

catalogue_path = Path("art/infernal-versus/production/reserve-assets.json")
catalogue = read(catalogue_path)
for asset in catalogue["assets"]:
    if asset["id"] in ids:
        asset["inGameChecked"] = True
        asset["inGameEvidence"] = str(QA / "browser-qa.json")
write(catalogue_path, catalogue)

plan_path = Path("docs/standalone/extension-plan.json")
plan = read(plan_path)
rows = list(plan["stages"])
rows += [row.get("staticProduction", {}) for row in plan["roster"]]
rows += [incarnation for row in plan["variants"] for incarnation in row.get("staticIncarnations", [])]
for row in rows:
    if row.get("assetId", row.get("id")) in ids:
        row["inGameChecked"] = True
        row["inGameEvidence"] = str(QA / "browser-qa.json")
cumulative = delivery["cumulativeCounts"]
counts = delivery["counts"]
plan["meta"]["currentRuntime"]["validation"].update(
    catalogue=f"{cumulative['activeFighters']} entrées ; {cumulative['activeStages']} stages ; {cumulative['additionalStaticWardrobeChoices']} apparences statiques de réserve. Aucun nouveau kit propre dans cette vague.",
    visualReview=f"{len(ids)} dessins de cette vague vus en jeu ; {browser['checksPassed']} contrôles navigateur. Revue et limites dans le rapport daté.",
)
for key in ("latestStaticDelivery", "latestDelivery"):
    plan["meta"][key]["status"] = "integrated_and_render_reviewed_locally"
plan["meta"]["currentPublication"] = {
    "date": "2026-12-14", "register": str(DOCS / "publication-register.json"),
    "status": "local_only_awaiting_explicit_publication_approval",
    "counts": publication["counts"], "cumulativeCounts": cumulative,
    "fidelityOneToOneCertified": False,
}
write(plan_path, plan)
print(json.dumps({key: browser[key] for key in ("drawingsCheckedInGame", "checksPassed", "captures")}))
