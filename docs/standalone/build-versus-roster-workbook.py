"""Append the current menu and playable atlas register to the archived V17 bible."""

import argparse
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET
from zipfile import ZIP_DEFLATED, ZipFile

HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parents[1] / "public"
S = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
P = "http://schemas.openxmlformats.org/package/2006/relationships"
C = "http://schemas.openxmlformats.org/package/2006/content-types"
MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml."
BASELINE = HERE / "INFERNAL_VERSUS_BIBLE_V17.xlsx"
BASELINE_HASH = "d7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff"


def child(parent, tag, **attrs):
    return ET.SubElement(parent, tag, {k: str(v) for k, v in attrs.items()})


def part(archive, path, root):
    archive.writestr(path, ET.tostring(root, encoding="utf-8", xml_declaration=True))


def relationship(parent, rid, kind, target):
    child(parent, "Relationship", Id=rid, Type=f"{R}/{kind}", Target=target)


def tables(plan):
    current = plan["meta"]["currentRuntime"]
    roster = [item for item in plan["roster"] if item["versus"]["selectable"]]
    active = [item["versus"] for item in roster]
    assert len(active) == current["fighters"] == len({(v["sheet"], v["row"]) for v in active})
    assert len({item["id"] for item in roster}) == len(roster)
    assert Counter(v["kit"] for v in active) == {
        "dedicated": current["dedicatedKits"], "exhibition": current["sharedExhibitionRows"]}
    assert Counter(i["franchise"] for i in roster) == {
        "Hazbin Hotel": current["hazbinRows"], "Helluva Boss": current["helluvaRows"]}
    for atlas in set(v["sheet"] for v in active):
        assert atlas.startswith("/assets/sprites/") and (PUBLIC / atlas.lstrip("/")).is_file(), atlas
    kit_names = {"dedicated": "Individuel", "exhibition": "Exhibition"}
    entry_rows = [(item["area"], item["destination"], item["source"]) for item in current["entryPoints"]]
    selection = current["selection"]
    rendering = current["rendering"]
    entry_rows.extend([
        ("Sélection libre", " → ".join(selection["freeMatch"]), "Versus, duel local et entraînement"),
        ("Chroniques et parcours", selection["scenarios"], "src/standalone/InfernalVersus.tsx"),
        ("Menu animé", selection["art"], "src/standalone/marquee.css"),
        ("Progression", current["standaloneStorageKey"], "Sauvegarde locale liée à l’origine du site"),
        ("Profils individuels", current["dedicatedKits"], rendering["kitKinds"]["dedicated"]),
        ("Kit commun", current["sharedExhibitionRows"], rendering["kitKinds"]["exhibition"]),
        ("Arènes", current["stages"], "Nombre enregistré avant filtres et déblocages"),
        ("Chroniques individuelles", current["personalRoutes"], "Parcours écrits par personnage"),
        ("Apparences de réserve", current["additionalStaticWardrobeChoices"], rendering["wardrobe"]),
        ("Travis", rendering["duplicatePerson"], "Deux entrées de sélection"),
        ("En attente", rendering["unavailable"]["id"], rendering["unavailable"]["reason"]),
        ("Vérification visuelle", current["validation"]["visualReview"], "Comparaison aux références"),
    ])
    fighters = [(item["id"], item["name"], item["franchise"], kit_names[item["versus"]["kit"]],
                 item["versus"]["sheet"], item["versus"]["row"], item["reference"]) for item in roster]
    return [
        ("Accès et sélection", "VersusEntryFlow", ["Entrée ou règle", "Valeur", "Détail ou source"],
         entry_rows, [28, 70, 84], 52),
        ("Roster en combat", "VersusAtlasRows", ["ID", "Personnage", "Univers", "Kit", "Atlas",
         "Rangée (base 0)", "Référence catalogue"], fighters, [35, 34, 19, 24, 70, 18, 65], 33),
    ]


def donor(path, data):
    """Write two filterable, frozen sheets using only standard OOXML parts."""
    with ZipFile(path, "w", compression=ZIP_DEFLATED) as book:
        manifest = ET.Element("Types", xmlns=C)
        child(manifest, "Default", Extension="rels",
              ContentType="application/vnd.openxmlformats-package.relationships+xml")
        child(manifest, "Default", Extension="xml", ContentType="application/xml")
        for name, typ in [("/xl/workbook.xml", "sheet.main+xml"), ("/xl/styles.xml", "styles+xml")]:
            child(manifest, "Override", PartName=name, ContentType=MIME + typ)
        rootrels = ET.Element("Relationships", xmlns=P)
        relationship(rootrels, "rId1", "officeDocument", "xl/workbook.xml")
        part(book, "_rels/.rels", rootrels)
        styles = ET.Element("styleSheet", xmlns=S)
        fonts = child(styles, "fonts", count=1)
        font = child(fonts, "font")
        child(font, "sz", val=11)
        child(font, "name", val="Calibri")
        fills = child(styles, "fills", count=2)
        for pattern in ("none", "gray125"):
            child(child(fills, "fill"), "patternFill", patternType=pattern)
        child(child(styles, "borders", count=1), "border")
        xf = dict(numFmtId=0, fontId=0, fillId=0, borderId=0)
        child(child(styles, "cellStyleXfs", count=1), "xf", **xf)
        base = child(child(styles, "cellXfs", count=1), "xf", **xf, xfId=0, applyAlignment=1)
        child(base, "alignment", vertical="center", wrapText=1)
        part(book, "xl/styles.xml", styles)
        workbook = ET.Element("workbook", {"xmlns": S, "xmlns:r": R})
        sheets = child(workbook, "sheets")
        wb_rels = ET.Element("Relationships", xmlns=P)
        relationship(wb_rels, "rStyle", "styles", "styles.xml")
        for index, (name, tablename, headers, rows, widths, height) in enumerate(data, 1):
            rid = f"rSheet{index}"
            sheet_path = f"worksheets/sheet{index}.xml"
            table_path = f"tables/table{index}.xml"
            child(sheets, "sheet", name=name, sheetId=index, **{"r:id": rid})
            relationship(wb_rels, rid, "worksheet", sheet_path)
            for target, typ in [(sheet_path, "worksheet+xml"), (table_path, "table+xml")]:
                child(manifest, "Override", PartName="/xl/" + target, ContentType=MIME + typ)
            sheet = ET.Element("worksheet", {"xmlns": S, "xmlns:r": R})
            area = f"A1:{chr(64 + len(headers))}{len(rows) + 1}"
            child(sheet, "dimension", ref=area)
            view = child(child(sheet, "sheetViews"), "sheetView", workbookViewId=0)
            child(view, "pane", ySplit=1, topLeftCell="A2", activePane="bottomLeft", state="frozen")
            cols = child(sheet, "cols")
            for n, width in enumerate(widths, 1):
                child(cols, "col", min=n, max=n, width=width, customWidth=1)
            cells = child(sheet, "sheetData")
            for n, values in enumerate([headers, *rows], 1):
                row = child(cells, "row", r=n, ht=height if n > 1 else 28, customHeight=1)
                for col, val in enumerate(values):
                    cell = child(row, "c", r=f"{chr(65 + col)}{n}", s=0)
                    if isinstance(val, int):
                        child(cell, "v").text = str(val)
                    else:
                        cell.set("t", "inlineStr")
                        child(child(cell, "is"), "t").text = val
            child(child(sheet, "tableParts", count=1), "tablePart", **{"r:id": "rTable"})
            part(book, "xl/" + sheet_path, sheet)
            sheet_rels = ET.Element("Relationships", xmlns=P)
            relationship(sheet_rels, "rTable", "table", "../" + table_path)
            part(book, f"xl/worksheets/_rels/sheet{index}.xml.rels", sheet_rels)
            table = ET.Element("table", xmlns=S, id=str(index), name=tablename, displayName=tablename,
                               ref=area, totalsRowShown="0")
            child(table, "autoFilter", ref=area)
            cols = child(table, "tableColumns", count=len(headers))
            for col, heading in enumerate(headers, 1):
                child(cols, "tableColumn", id=col, name=heading)
            child(table, "tableStyleInfo", name="TableStyleMedium4", showRowStripes=1,
                  showFirstColumn=0, showLastColumn=0, showColumnStripes=0)
            part(book, "xl/" + table_path, table)
        part(book, "xl/workbook.xml", workbook)
        part(book, "xl/_rels/workbook.xml.rels", wb_rels)
        part(book, "[Content_Types].xml", manifest)


def verify(output, report, rows):
    assert report["preservedWorksheetXmlParts"] == 72 and report["preservedTableXmlParts"] == 81
    assert report["addedSheets"] == [r[0] for r in rows] and report["finalSheetCount"] == 74
    with ZipFile(output) as final:
        book = ET.fromstring(final.read("xl/workbook.xml"))
        rels = ET.fromstring(final.read("xl/_rels/workbook.xml.rels"))
        destinations = {r.get("Id"): r.get("Target").lstrip("/") for r in rels}
        for sheet, (_, _, headers, expected, _, _) in zip(book.find(f"{{{S}}}sheets")[-2:], rows):
            target = destinations[sheet.get(f"{{{R}}}id")]
            xml = ET.fromstring(final.read(target))
            actual = []
            for row in xml.find(f"{{{S}}}sheetData"):
                actual.append(tuple("".join(c.itertext()) if c.get("t") == "inlineStr"
                                    else int(c.findtext(f"{{{S}}}v")) for c in row))
            assert actual == [tuple(headers), *expected], sheet.get("name")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output_directory", type=Path)
    args = parser.parse_args()
    out = args.output_directory.resolve()
    out.mkdir(parents=True, exist_ok=True)
    assert sha256(BASELINE.read_bytes()).hexdigest() == BASELINE_HASH
    plan = json.loads((HERE / "extension-plan.json").read_text(encoding="utf-8"))
    data = tables(plan)
    target = out / plan["meta"]["currentRuntime"]["workbook"]["file"]
    report = out / "workbook-check.json"
    with TemporaryDirectory() as tmp:
        addition = Path(tmp) / "menu-and-roster.xlsx"
        donor(addition, data)
        subprocess.run([sys.executable, str(HERE / "append-production-workbook.py"), str(BASELINE),
                        str(addition), str(target), str(report), "72", data[0][0], "rVersusRoster"],
                       check=True)
    verify(target, json.loads(report.read_text(encoding="utf-8")), data)
    print(f"{target.name}: {len(data[1][3])} atlas rows and both new sheets read back.")


if __name__ == "__main__":
    main()
