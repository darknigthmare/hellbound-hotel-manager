"""Package native fixed hyperlinks into Artifact Tool authored annexes.

No cell values, formulas, cached values, styles or historical sheets are authored
here. Hyperlinks are fixed metadata, placed in the CT_Worksheet schema order.
"""
import json
from pathlib import Path
from sys import argv
from xml.etree import ElementTree as ET
from zipfile import ZipFile, ZIP_DEFLATED

M = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
P = '{http://schemas.openxmlformats.org/package/2006/relationships}'
ET.register_namespace('x', M[1:-1])
ET.register_namespace('r', R[1:-1])
book, links_path = map(Path, argv[1:3])
links = json.loads(links_path.read_text())
with ZipFile(book) as source:
    parts = {name: source.read(name) for name in source.namelist()}
late = {'printOptions', 'pageMargins', 'pageSetup', 'headerFooter', 'rowBreaks', 'colBreaks', 'customProperties', 'cellWatches', 'ignoredErrors', 'smartTags', 'drawing', 'legacyDrawing', 'legacyDrawingHF', 'picture', 'oleObjects', 'controls', 'webPublishItems', 'tableParts', 'extLst'}
for part, records in links.items():
    root = ET.fromstring(parts[part])
    assert root.find(M + 'hyperlinks') is None
    native = ET.Element(M + 'hyperlinks')
    index = next((i for i, child in enumerate(root) if child.tag.removeprefix(M) in late), len(root))
    root.insert(index, native)
    rel_path = str(Path(part).parent / '_rels' / (Path(part).name + '.rels'))
    relationships = ET.fromstring(parts.get(rel_path, ('<Relationships xmlns="' + P[1:-1] + '"/>').encode()))
    existing = {item.get('Id') for item in relationships}
    for i, record in enumerate(records, 1):
        relation_id = f'rFixedSource20261214_{i}'
        assert relation_id not in existing
        ET.SubElement(native, M + 'hyperlink', ref=record['cell'], attrib={R + 'id': relation_id})
        ET.SubElement(relationships, P + 'Relationship', Id=relation_id, Target=record['target'], TargetMode='External', Type=R[1:-1] + '/hyperlink')
    parts[part] = ET.tostring(root, encoding='utf-8', xml_declaration=True)
    parts[rel_path] = ET.tostring(relationships, encoding='utf-8', xml_declaration=True)
temporary = book.with_suffix('.links.xlsx')
with ZipFile(temporary, 'w', compression=ZIP_DEFLATED, compresslevel=6) as result:
    for name, data in parts.items():
        result.writestr(name, data)
temporary.replace(book)
print(json.dumps({'fixedHyperlinks': sum(len(v) for v in links.values())}))
