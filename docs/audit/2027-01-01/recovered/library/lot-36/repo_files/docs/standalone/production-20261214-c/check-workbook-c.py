"""Read-only validation of the four C annexes and complete immutable Bible B."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("baseline", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("build_report", type=Path)
parser.add_argument("report", type=Path)
args = parser.parse_args()
M = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
mutable = {"xl/styles.xml", "xl/sharedStrings.xml", "xl/workbook.xml", "xl/_rels/workbook.xml.rels", "[Content_Types].xml", "docProps/app.xml"}
sha = lambda data: hashlib.sha256(data).hexdigest()


def structure(element):
    if element is None:
        return None
    return (element.tag, tuple(sorted(element.attrib.items())), element.text,
            tuple(structure(child) for child in element))


build = json.loads(args.build_report.read_text())
assert sha(args.baseline.read_bytes()) == build["baselineSha256"] == "d64f8a60e231c85bab1413975df3173314455261662b944abf731113d1e9eba0"
baseline_sheets, baseline_tables = build["baselineSheets"], build["baselineTables"]
assert (baseline_sheets, baseline_tables) == (76, 85)
with ZipFile(args.baseline) as before, ZipFile(args.output) as after:
    assert after.testzip() is None
    for name in after.namelist():
        if name.endswith((".xml", ".rels")):
            ET.fromstring(after.read(name))
    frozen = [name for name in before.namelist() if name not in mutable]
    assert set(frozen).issubset(after.namelist())
    changed = [name for name in frozen if before.read(name) != after.read(name)]
    assert not changed, changed
    sheets = [name for name in frozen if re.fullmatch(r"xl/worksheets/sheet\d+\.xml", name)]
    relationships = [name for name in frozen if re.fullmatch(r"xl/worksheets/_rels/sheet\d+\.xml\.rels", name)]
    tables = [name for name in frozen if re.fullmatch(r"xl/tables/table\d+\.xml", name)]
    assert len(sheets) == baseline_sheets and len(tables) == baseline_tables
    old_book, new_book = [ET.fromstring(archive.read("xl/workbook.xml")) for archive in (before, after)]
    old_sheets, new_sheets = [book.find(M + "sheets") for book in (old_book, new_book)]
    assert len(new_sheets) == baseline_sheets + len(build["addedSheets"]) == 80
    assert [structure(item) for item in old_sheets] == [structure(item) for item in list(new_sheets)[:baseline_sheets]]
    assert [item.get("name") for item in list(new_sheets)[baseline_sheets:]] == build["addedSheets"]
    old_names = list(old_book.find(M + "definedNames")) if old_book.find(M + "definedNames") is not None else []
    new_names = list(new_book.find(M + "definedNames")) if new_book.find(M + "definedNames") is not None else []
    assert [structure(item) for item in old_names] == [structure(item) for item in new_names[:len(old_names)]]
    for item in new_names[len(old_names):]:
        assert item.get("name") in ("_xlnm.Print_Area", "_xlnm.Print_Titles")
        assert baseline_sheets <= int(item.get("localSheetId")) < len(new_sheets)
    old_strings, new_strings = [ET.fromstring(archive.read("xl/sharedStrings.xml")) for archive in (before, after)]
    assert [structure(item) for item in old_strings] == [structure(item) for item in list(new_strings)[:len(old_strings)]]
    old_styles, new_styles = [ET.fromstring(archive.read("xl/styles.xml")) for archive in (before, after)]
    for group in old_styles:
        retained = new_styles.find(group.tag)
        assert retained is not None, group.tag
        assert [structure(item) for item in group] == [structure(item) for item in list(retained)[:len(group)]], group.tag
        assert {k: v for k, v in group.attrib.items() if k != "count"} == {k: v for k, v in retained.attrib.items() if k != "count"}, group.tag
    all_tables = [ET.fromstring(after.read(name)) for name in after.namelist() if re.fullmatch(r"xl/tables/table\d+\.xml", name)]
    assert len(all_tables) == len({item.get("id") for item in all_tables}) == len({item.get("displayName") for item in all_tables}) == baseline_tables + build["newTables"] == 89
    calculation = new_book.find(M + "calcPr")
    assert calculation is not None
    for key, value in {"calcMode": "autoNoTable", "iterate": "1", "iterateCount": "100", "iterateDelta": "0.001"}.items():
        assert calculation.get(key) == value
    formulas, errors, hyperlinks = [], [], []
    freeze_panes = []
    for number in range(baseline_sheets + 1, len(new_sheets) + 1):
        part = f"xl/worksheets/sheet{number}.xml"
        sheet = ET.fromstring(after.read(part))
        pane = sheet.find(f"{M}sheetViews/{M}sheetView/{M}pane")
        assert pane is not None and pane.get("state") == "frozen"
        assert pane.get("ySplit") == "5"
        freeze_panes.append({"part": part, **pane.attrib})
        for cell in sheet.iter(M + "c"):
            if "s" in cell.attrib:
                assert int(cell.get("s")) < len(new_styles.find(M + "cellXfs"))
            value = cell.find(M + "v")
            if cell.get("t") == "s":
                assert value is not None and int(value.text) < len(new_strings)
            if cell.get("t") == "e":
                errors.append({"part": part, "cell": cell.get("r"), "error": value.text})
            formula = cell.find(M + "f")
            if formula is not None:
                assert value is not None and value.text is not None, "Formula cache missing."
                formulas.append({"part": part, "cell": cell.get("r"), "formula": formula.text, "cachedValue": float(value.text)})
        rels = ET.fromstring(after.read(f"xl/worksheets/_rels/sheet{number}.xml.rels"))
        rel_map = {link.get("Id"): link for link in rels}
        for link in sheet.findall(f"{M}hyperlinks/{M}hyperlink"):
            relation = rel_map[link.get(R + "id")]
            assert relation.get("Type").endswith("/hyperlink")
            assert relation.get("TargetMode") == "External"
            assert relation.get("Target").startswith(("https://", "../../../"))
            hyperlinks.append({"part": part, "cell": link.get("ref"), "target": relation.get("Target")})
    assert not errors
    assert len(formulas) == len(build["expectedCounts"]) == 19
    assert {row["cell"]: row["cachedValue"] for row in formulas} == build["formulaCells"]
    assert all(row["part"] == "xl/worksheets/sheet77.xml" for row in formulas)
    assert len(hyperlinks) == build["fixedHyperlinkCount"]
    report = {
        "status": "passed", "outputSha256": sha(args.output.read_bytes()), "outputBytes": args.output.stat().st_size,
        "finalSheets": len(new_sheets), "finalTables": len(all_tables), "preservedHistoricalWorksheetParts": baseline_sheets,
        "preservedHistoricalWorksheetRelationships": len(relationships), "preservedHistoricalTables": baseline_tables,
        "allFrozenOriginalPartsPreservedByteForByte": len(frozen), "changedFrozenParts": changed,
        "oldSheetOrderAttributesAndDefinedNamesPreserved": True,
        "newLocalPrintNames": [dict(item.attrib, value=item.text) for item in new_names[len(old_names):]],
        "oldSharedStringsAndStylesPreservedAsPrefix": True,
        "preservedHistoricalSheetNames": [item.get("name") for item in old_sheets],
        "calculationProperties": dict(calculation.attrib), "newFormulaErrorCells": errors,
        "newFormulaCaches": formulas, "fixedHyperlinks": hyperlinks, "newFrozenPanes": freeze_panes,
        "zipAndXml": "passed", "nativeExcelRecalculation": "not_run",
    }
args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({key: report[key] for key in ["status", "outputSha256", "finalSheets", "finalTables", "allFrozenOriginalPartsPreservedByteForByte"]}))
