"""Record observed render coverage after the delivered artwork passes UI review."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = Path("docs/standalone/production-20261214-b")
QA = DOCS / "qa"


def read(path):
    return json.loads((ROOT / path).read_text())


def write(path, value):
    (ROOT / path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")


publication = read(DOCS / "publication-register.json")
reports = []
for path in sorted((ROOT / QA).glob("*-browser-report.json")):
    report = json.loads(path.read_text())
    assert report["status"] == "capture_complete_pending_visual_review", path
    assert all(check["ok"] for check in report["checks"]), path
    assert not report["pageErrors"] + report["failedResponses"] + report["requestFailures"], path
    reports.append((path.relative_to(ROOT).as_posix(), report))

captures = [capture for _, report in reports for capture in report["captures"]]
seen_appearances = {capture["assetId"] for capture in captures if capture["kind"] == "combat"}
seen_stages = {capture["stageId"] for capture in captures if capture["kind"] == "combat"}
ids = {asset["id"] for asset in publication["assets"]}
assert len(ids) == len(publication["assets"]) == 26
for asset in publication["assets"]:
    assert asset["id"] in (seen_stages if asset["kind"] == "stage_scenery" else seen_appearances), asset["id"]

browser = {
    "schemaVersion": 1,
    "date": "2026-12-14",
    "status": "passed_with_documented_limits",
    "method": "Chromium local, interface Dojo réelle, serveur Vite de développement ; état du jeu non injecté.",
    "viewports": [{"width": 1440, "height": 1000}, {"width": 390, "height": 844, "emulatedMobile": True}],
    "drawingsCheckedInGame": 26,
    "staticAppearancesChecked": 19,
    "stagesChecked": 7,
    "mobileAppearanceIds": sorted({capture["assetId"] for _, report in reports if report["runName"].startswith("mobile") for capture in report["captures"] if capture["kind"] == "wardrobe-selection"}),
    "checksPassed": sum(len(report["checks"]) for _, report in reports),
    "captures": len(captures),
    "pageErrors": [], "failedHttpResponses": [], "failedRequests": [],
    "inGameCheckedIds": sorted(ids),
    "reports": [path for path, _ in reports],
    "visualReviews": [str(QA / "prior-visual-review.json"), str(QA / "new-visual-review.json")],
    "corrections": [
        "Clara : dessin natif orienté gauche, inversion composée avec le côté J1/J2 sans déplacement du pivot.",
        "Lucifer à six ailes : largeur plafonnée à 51% du conteneur de combat ; défaut de coupe mobile initial archivé.",
        "Adam sans masque : échelle 1,45 et contact au sol explicites pour le natif presque carré.",
        "Alastor à canne brisée : natif recadré par le générateur, compensation de ses marges dans le rendu du combat.",
    ],
    "limitations": [
        "Les poses livrées sont statiques ; cette recette ne valide pas de nouveaux cycles, matchs complets, techniques, finishers, réseau ou audio.",
        "Le mobile est un viewport émulé, sans mesure sur appareil physique.",
        "Les panoramas sont ajustés sans recadrage avec des marges colorées ; l'espace libre au-dessus demeure visible en portrait.",
        "Les journaux page/HTTP/requête sont collectés ; les messages console ne sont pas collectés séparément par ce harnais.",
        "Les captures portent leurs empreintes sources ; certaines précèdent les réglages ciblés Adam/Lucifer, dont les cas concernés ont été repris.",
        "Cette validation de l'affichage ne certifie pas une fidélité artistique exacte 1:1.",
    ],
}
write(QA / "browser-qa.json", browser)

for path in [Path("docs/standalone/production-20261214/delivery-register.json"), DOCS / "delivery-register.json", DOCS / "publication-register.json"]:
    register = read(path)
    register["status"] = "integrated_and_render_reviewed"
    register.setdefault("verification", {}).update(browser="passed", browserEvidence=str(QA / "browser-qa.json"), nativeImageEvidence=str(QA / "native-image-qa.json"))
    for asset in register["assets"]:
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
for row in plan["stages"]:
    if row["id"] in ids:
        row["inGameChecked"] = True
        row["inGameEvidence"] = str(QA / "browser-qa.json")
for row in plan["roster"]:
    production = row.get("staticProduction", {})
    if production.get("assetId", production.get("id")) in ids:
        production["inGameChecked"] = True
        production["inGameEvidence"] = str(QA / "browser-qa.json")
for row in plan["variants"]:
    for incarnation in row.get("staticIncarnations", []):
        if incarnation.get("assetId", incarnation.get("id")) in ids:
            incarnation["inGameChecked"] = True
            incarnation["inGameEvidence"] = str(QA / "browser-qa.json")
runtime = plan["meta"]["currentRuntime"]
runtime["validation"].update(
    catalogue="208 entrées, 45 kits propres et 163 profils d'exhibition conservés. Deux lots : 19 apparences statiques et 7 stages supplémentaires ; cumul de 58 stages et 97 apparences statiques de réserve.",
    visualReview="26 dessins vus en jeu ; 280 contrôles navigateur passent. Limites et revue des captures dans le rapport daté.",
)
for key in ("latestStaticDelivery", "latestDelivery"):
    plan["meta"][key]["status"] = "integrated_and_render_reviewed"
plan["meta"]["currentPublication"] = {
    "date": "2026-12-14", "register": str(DOCS / "publication-register.json"),
    "counts": publication["counts"], "cumulativeCounts": publication["cumulativeCounts"],
    "fidelityOneToOneCertified": False,
}
write(plan_path, plan)
print(json.dumps({key: browser[key] for key in ("drawingsCheckedInGame", "checksPassed", "captures")}))
