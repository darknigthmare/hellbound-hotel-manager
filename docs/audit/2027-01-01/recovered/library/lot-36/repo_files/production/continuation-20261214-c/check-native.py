"""Inspect native canvases and prove that the playable WebP exports are exact."""
import hashlib
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DOCS = Path("docs/standalone/production-20261214-c")
register_path = ROOT / DOCS / "delivery-register.json"
register = json.loads(register_path.read_text())
checks = []
for asset in register["assets"]:
    master_path, export_path = ROOT / asset["master"], ROOT / asset["export"]
    with Image.open(master_path) as source, Image.open(export_path) as exported:
        native, webp = source.convert("RGBA"), exported.convert("RGBA")
        exact = native.size == webp.size and native.tobytes() == webp.tobytes()
        assert exact, asset["id"]
        alpha = native.getchannel("A")
        bounds = alpha.point(lambda value: 255 if value >= 16 else 0).getbbox()
        asset["alphaBounds16"] = list(bounds) if bounds else None
        asset["dimensions"] = list(native.size)
        if asset["kind"] != "stage_scenery":
            assert alpha.getextrema()[0] == 0, (asset["id"], "transparent background missing")
        info = {
            "id": asset["id"], "kind": asset["kind"],
            "master": asset["master"], "export": asset["export"],
            "dimensions": list(native.size), "rgbaExact": exact,
            "alphaExtrema": list(alpha.getextrema()), "alphaBounds16": asset["alphaBounds16"],
            "masterSha256": hashlib.sha256(master_path.read_bytes()).hexdigest(),
            "exportSha256": hashlib.sha256(export_path.read_bytes()).hexdigest(),
        }
        if asset.get("thumb"):
            thumbnail = ROOT / asset["thumb"]
            with Image.open(thumbnail) as image:
                info["thumbnailDimensions"] = list(image.size)
                image.load()
            info["thumbnailSha256"] = hashlib.sha256(thumbnail.read_bytes()).hexdigest()
        checks.append(info)
register_path.write_text(json.dumps(register, ensure_ascii=False, indent=2) + "\n")
publication_path = ROOT / DOCS / "publication-register.json"
publication = json.loads(publication_path.read_text())
current = {asset["id"]: asset for asset in register["assets"]}
publication["assets"] = [current.get(asset["id"], asset) for asset in publication["assets"]]
publication_path.write_text(json.dumps(publication, ensure_ascii=False, indent=2) + "\n")
report = {
    "schemaVersion": 1, "date": "2026-12-14", "status": "passed", "drawings": len(checks),
    "exactRgbaExports": len(checks), "creativePixelProcessingOutsideImagegen": False,
    "checks": checks,
    "limitations": ["Exact export equality is a file-conversion check, not a 1:1 canon fidelity certification."],
}
(ROOT / DOCS / "qa/native-image-qa.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"drawings": len(checks), "exactRgbaExports": len(checks)}))
