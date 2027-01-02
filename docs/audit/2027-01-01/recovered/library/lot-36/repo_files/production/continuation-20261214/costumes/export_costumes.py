"""Preserve native generated PNGs and create pixel-identical lossless WebP exports.

Run from the repository root. Generation outputs remain outside the repository;
this script copies accepted native files without retouching or thresholding alpha.
"""
import hashlib
import json
import shutil
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
LOT = ROOT / "production/continuation-20261214/costumes"
PUBLIC = ROOT / "public/assets/production/continuation-20261214/costumes"
NATIVES = ROOT.parent / "generated_images"

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def rel(path):
    return path.relative_to(ROOT).as_posix()

def main():
    config = json.loads((LOT / "generation-config.json").read_text())
    (LOT / "masters").mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    assets = []
    for spec in config["assets"]:
        native = NATIVES / spec["native"]
        master = LOT / "masters" / (spec["id"] + ".png")
        export = PUBLIC / (spec["id"] + ".webp")
        shutil.copyfile(native, master)
        assert sha(native) == sha(master)
        with Image.open(master) as image:
            assert image.mode == "RGBA"
            rgba = image.convert("RGBA")
            rgba.save(export, "WEBP", lossless=True, exact=True, method=6)
        with Image.open(export) as decoded:
            assert decoded.convert("RGBA").tobytes() == rgba.tobytes()
        alpha = rgba.getchannel("A")
        bounds = alpha.point(lambda value: 255 if value > 16 else 0).getbbox()
        assert bounds and bounds[0] > 0 and bounds[1] > 0 and bounds[2] < rgba.width and bounds[3] < rgba.height
        histogram = alpha.histogram()
        references = [{"url": url, "kind": "official_episode_or_short" if "youtube.com" in url else "official_licensed_merchandise", "title": spec["sourceWorkTitle"]} for url in spec["urls"]]
        source_files = []
        for ref in spec["refs"]:
            path = ROOT / ref
            with Image.open(path) as source:
                dimensions, mode = list(source.size), source.mode
            source_files.append({"path": ref, "sha256": sha(path), "bytes": path.stat().st_size, "dimensions": dimensions, "mode": mode, "viewed": True})
        generation = {"tool": "image_gen.imagegen", "mode": "builtin", "prompt": spec["prompt"], "referencedImagePaths": spec["refs"], "transparentBackground": True, "nativeOutputPreserved": True, "attempts": 2 if spec.get("correctionPrompt") else 1}
        if spec.get("correctionPrompt"):
            generation.update(correctionPrompt=spec["correctionPrompt"], supersededNativeSha256=sha(NATIVES / spec["supersededNative"]))
        item = {"id": spec["id"], "name": spec["name"], "kind": "costume_base", "category": "costume", "franchise": "Helluva Boss", "sourceIdentityId": spec["owner"], "frameCoverage": "full_body", "runtimeStatus": "reserve", "runtimeUsage": "Apparence statique sélectionnable via le vestiaire automatique, avec les règles et le kit existants du porteur.", "sourceWorkTitle": spec["sourceWorkTitle"], "reference": spec["sourceWorkTitle"], "spoilerScope": spec["scope"], "references": references, "referenceUrls": spec["urls"], "sourceReferences": source_files, "fidelityNotes": spec["limitations"] + ["Une pose entière statique, sans cycle d'animation supplémentaire ni kit propre.", "PNG natif préservé et export WebP sans perte vérifié par égalité de tous les octets RGBA. Alpha native conservée, y compris les très faibles pixels de frange.", "Redessin depuis les sources inspectées avec zones occultées reconstruites ; fidélité artistique exacte 1:1 non certifiée."], "generation": generation, "master": rel(master), "export": rel(export), "masterSha256": sha(master), "exportSha256": sha(export), "masterBytes": master.stat().st_size, "exportBytes": export.stat().st_size, "dimensions": list(rgba.size), "mode": "RGBA", "rgbaPixelSha256": hashlib.sha256(rgba.tobytes()).hexdigest(), "pixelExactExport": True, "alphaExtrema": list(alpha.getextrema()), "alphaBounds16": bounds, "fullyTransparentPixels": histogram[0], "faintAlphaPixels1To7": sum(histogram[1:8]), "batchId": "continuation-20261214", "accepted": True, "status": "accepted_with_documented_limits", "nativeVisualReviewed": True, "inGameChecked": False, "fidelityOneToOneCertified": False, "addsStandaloneBase": False, "newIdentity": False, "newAnimationCycles": 0, "newPlayableKits": 0}
        if spec["continuity"]:
            item["continuity"] = spec["continuity"]
        assets.append(item)
    handoff = {"schemaVersion": 1, "date": "2026-12-14", "batchId": "continuation-20261214", "generatedImages": 6, "acceptedImages": 5, "supersededImages": 1, "assets": assets}
    (LOT / "handoff.json").write_text(json.dumps(handoff, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"assets": len(assets), "bytes": sum(x["masterBytes"] + x["exportBytes"] for x in assets), "pixelExact": all(x["pixelExactExport"] for x in assets), "bounds": {x["id"]:x["alphaBounds16"] for x in assets}},ensure_ascii=False))

if __name__ == "__main__":
    main()
