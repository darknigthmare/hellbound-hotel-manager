#!/usr/bin/env python3
"""Package the accepted V20 artwork and its review evidence, not the full game."""
from pathlib import Path
from argparse import ArgumentParser
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[3]
parser = ArgumentParser()
parser.add_argument('--output', required=True)
args = parser.parse_args()
output = Path(args.output).resolve()
register = json.loads((ROOT/'docs/standalone/production-v20/delivery-register.json').read_text())
assert register['status'] == 'verified_local_publication_blocked'
workbook_qa = json.loads((ROOT/'docs/standalone/production-v20/workbook-qa.json').read_text())
assert workbook_qa['status'] == 'passed'
files = set()
for asset in register['assets']:
    files.update([asset['master'], asset['export']])
    if asset.get('thumbnail'):
        files.add(asset['thumbnail']['path'])
    prompts = asset.get('prompts', [])
    files.update([prompts] if isinstance(prompts, str) else prompts)
    files.update(asset.get('referenceImages') or [])
    for reference in asset['references']:
        files.update(s['path'] for s in reference.get('samples', []))
        if reference.get('metadata'):
            files.add(reference['metadata'])
for evidence in workbook_qa.get('refusalEvidenceChecks', []):
    files.add(evidence['path'])

for name in ['README.md', 'PILOT_S1_AUDIT.md', 'delivery-register.json', 'pilot-s1-audit.json',
             'export-qa.json', 'technical-qa.json', 'active-asset-coverage.json',
             'browser-qa.json', 'browser-visual-review.json', 'browser-attempt-history.json',
             'environment-independent-review.json', 'correction-handoff.json',
             'workbook-qa.json', 'workbook-package-report.json', 'workbook-final-render-check.json',
             'workbook-preflight-comparison.json', 'workbook-evidence-reconciliation.json',
             'pilot-handoff.json', 'environment-handoff.json', 's1-handoff.json',
             'remote-head-readonly.json', 'report-finalization.json', 'PR_UPDATE_V20.md']:
    file = 'docs/standalone/production-v20/' + name
    if (ROOT/file).is_file():
        files.add(file)
files.add('docs/standalone/INFERNAL_VERSUS_BIBLE_V20.xlsx')
# Include the actual final evidence referenced by the QA reports, not only the
# report summaries. Diagnostic attempts remain in the repository history.
evidence_root = ROOT/'docs/standalone/production-v20'
for folder in ['browser', 'previews', 'workbook-previews']:
    files.update(str(p.relative_to(ROOT)) for p in (evidence_root/folder).glob('*.png'))
for name in ['typecheck-lint-command.log', 'test-command.log', 'build-command.log',
             'coverage-command.log', 'browser-command.log', 'browser-harness-eslint.log',
             'browser-build-inputs.json', 'browser-desktop-visual-review.json',
             'browser-mobile-visual-review.json', 'check-browser.cjs',
             'audit-runtime-coverage.mjs', 'build-delivery-v20.py', 'build-bible-v20.mjs']:
    file = evidence_root/name
    if file.is_file():
        files.add(str(file.relative_to(ROOT)))

manifest = []
for name in sorted(files):
    file = (ROOT/name).resolve()
    assert file.is_relative_to(ROOT) and file.is_file(), name
    data = file.read_bytes()
    manifest.append({'path': name, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
output.parent.mkdir(parents=True, exist_ok=True)
temporary = output.with_suffix('.partial.zip')
with zipfile.ZipFile(temporary, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for item in manifest:
        archive.write(ROOT/item['path'], item['path'])
    archive.writestr('CONTENU_V20.json', json.dumps({'scope': 'Accepted V20 assets and review evidence; not a standalone game distribution.',
                                                  'distinctDrawings': len(register['assets']), 'files': manifest}, ensure_ascii=False, indent=2))
    archive.writestr('LIRE_AVANT.txt', 'INFERNAL VERSUS — LOT V20\n\n12 dessins individuels : 5 tenues, 5 décors, 2 accessoires.\n'
                      'PNG natifs sous production/v20 ; exports WebP sous public/assets/production/v20.\n'
                      'La bible et les rapports sont sous docs/standalone. Les miniatures et références ne sont pas comptées comme nouveaux dessins.\n'
                      'Cette archive contient les images et leurs preuves, pas la distribution complète du jeu.\n'
                      'Les reconstructions et l’échelle de combat sont documentées ; la fidélité artistique 1:1 n’est pas certifiée.\n'
                      'La publication V18/V19/V20 dans la PR nº 8 reste bloquée par le contrôle automatique d’approbation.\n')
with zipfile.ZipFile(temporary) as archive:
    assert archive.testzip() is None
    for item in manifest:
        assert hashlib.sha256(archive.read(item['path'])).hexdigest() == item['sha256'], item['path']
temporary.replace(output)
report = {'status': 'passed', 'archive': str(output), 'bytes': output.stat().st_size,
          'sha256': hashlib.sha256(output.read_bytes()).hexdigest(), 'verifiedMembers': len(manifest),
          'distinctDrawings': len(register['assets']), 'packagedAllAcceptedImageFiles': True,
          'nativePngAndLosslessWebpUnmodified': True, 'scope': 'V20 art and evidence; full game not included.'}
(ROOT/'docs/standalone/production-v20/package-qa.json').write_text(json.dumps(report, ensure_ascii=False, indent=2)+'\n')
print(json.dumps(report))
