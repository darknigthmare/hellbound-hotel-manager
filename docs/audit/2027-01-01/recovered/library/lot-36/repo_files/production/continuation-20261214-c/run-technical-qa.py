"""Run the repository's six ordinary QA steps with bounded build storage."""
import hashlib
import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
QA = ROOT / 'docs/standalone/production-20261214-c/qa'
PUBLIC = ROOT / 'public'
BUILD_ROOT = Path('/tmp/iv-build-8d8e1424')
commands = ['typecheck', 'lint', 'test', 'build', 'build:standalone', 'check:standalone']
steps = []
initial_failures = []
if '--resume' in sys.argv:
    previous = json.loads((QA / 'technical-steps.json').read_text())
    for step in previous:
        if step['exitCode']:
            old_log = ROOT / step['log']
            saved_log = old_log.with_name(old_log.stem + '-first-attempt.log')
            shutil.copy2(old_log, saved_log)
            initial_failures.append({**step, 'log': saved_log.relative_to(ROOT).as_posix(),
                'resolution': 'Removed one unused variable from the new Bible authoring helper; no runtime behavior changed.'})
            break
        steps.append(step)


def sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as handle:
        for data in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(data)
    return digest.hexdigest()


def clear_generated(name):
    target = ROOT / name
    assert target.is_symlink() and target.resolve() == BUILD_ROOT / name
    for path in target.resolve().iterdir():
        if path.is_dir() and not path.is_symlink():
            shutil.rmtree(path)
        else:
            path.unlink()


def check_public(name):
    missing, changed = [], []
    files = sorted(path for path in PUBLIC.rglob('*') if path.is_file())
    for source in files:
        destination = ROOT / name / source.relative_to(PUBLIC)
        if not destination.is_file():
            missing.append(source.relative_to(PUBLIC).as_posix())
        elif source.stat().st_size != destination.stat().st_size or sha(source) != sha(destination):
            changed.append(source.relative_to(PUBLIC).as_posix())
    assert not missing and not changed, (name, missing, changed)
    return {'materializedPublicFiles': len(files), 'publicFilesOmittedFromDistribution': missing,
            'publicFilesChangedDuringCopy': changed}


for name in ('dist', 'dist-combat'):
    target = ROOT / name
    assert target.is_symlink() and target.resolve() == BUILD_ROOT / name
    assert not any(target.resolve().iterdir()), f'Unexpected previous build contents: {name}'

audit_log = QA / 'asset-audit.log'
if '--resume' not in sys.argv:
    with audit_log.open('w') as log:
        audit = subprocess.run(['node', 'scripts/audit-infernal-assets.mjs'], cwd=ROOT, stdout=log, stderr=subprocess.STDOUT)
    assert audit.returncode == 0
print('Active/reserve asset audit passed.', flush=True)
copies = {}
for name in commands[len(steps):]:
    logfile = QA / f"npm-{name.replace(':', '-')}.log"
    started = time.monotonic()
    print(f'Starting npm run {name}', flush=True)
    with logfile.open('w') as log:
        result = subprocess.run(['npm', 'run', name], cwd=ROOT, stdout=log, stderr=subprocess.STDOUT)
    step = {'command': f'npm run {name}', 'exitCode': result.returncode,
            'elapsedSeconds': round(time.monotonic() - started, 2),
            'log': logfile.relative_to(ROOT).as_posix()}
    steps.append(step)
    (QA / 'technical-steps.json').write_text(json.dumps(steps, indent=2) + '\n')
    print(json.dumps(step), flush=True)
    if result.returncode:
        print(logfile.read_text()[-14000:], flush=True)
        raise SystemExit(result.returncode)
    if name == 'build':
        copies['manager'] = check_public('dist')
        clear_generated('dist')
        print('Manager output verified, then removed from temporary build storage.', flush=True)

copies['standalone'] = check_public('dist-combat')
manifest_path = ROOT / 'dist-combat/standalone-manifest.json'
manifest = json.loads(manifest_path.read_text())
shutil.copy2(manifest_path, QA / 'standalone-manifest.json')
raw_tests = (QA / 'npm-test.log').read_text()
tests = re.sub(r'\x1b\[[0-9;]*m', '', raw_tests)
suites = re.search(r'Test Files\s+(\d+) passed', tests)
passed = re.search(r'Tests\s+(\d+) passed', tests)
assert suites and passed, 'Test result totals unavailable'
coverage = json.loads((ROOT / 'docs/standalone/ASSET_COVERAGE.json').read_text())
assert not coverage['summary']['brokenReferences'] and not coverage['reserveSummary']['brokenReferences']
tracked = subprocess.check_output(['git', 'ls-files', '-z', 'public'], cwd=ROOT).decode().split('\0')
tracked = [path for path in tracked if path]
missing_tracked = [path for path in tracked if not (ROOT / path).is_file()]
assert not missing_tracked, missing_tracked
source_paths = [
    'src/components/PentagramLiveFight.tsx', 'src/lib/infernal-appearances.ts',
    'src/lib/infernal-reserve.ts', 'src/lib/infernal-pose-anchors.ts',
    'src/lib/pentagram-stages.ts', 'src/styles/pentagram-arena.css',
    'src/styles/infernal-authored-poses.css', 'src/standalone/InfernalVersus.tsx',
    'src/tests/standalone-progression.test.ts',
    'art/infernal-versus/production/reserve-assets.json', 'scripts/audit-infernal-assets.mjs',
    'package.json', 'vite.config.ts', 'tsconfig.json',
    'docs/standalone/production-20261214-c/build-bible-20261214-c.mjs'
]
report = {
    'schemaVersion': 1, 'date': '2026-12-14', 'status': 'passed',
    'execution': 'The six package.json npm run qa steps were executed separately, in their original order, with their ordinary commands and configs.',
    'literalNpmRunQaInvoked': False, 'steps': steps,
    'resolvedInitialFailures': initial_failures,
    'typecheck': 'passed', 'lint': 'passed',
    'tests': {'suites': int(suites.group(1)), 'passed': int(passed.group(1)), 'failed': 0},
    'managerBuild': 'passed', 'standaloneBuild': 'passed',
    'standaloneIntegrity': {'verifiedFiles': len(manifest['files']),
        'bytes': sum(file['bytes'] for file in manifest['files']),
        'manifest': (QA / 'standalone-manifest.json').relative_to(ROOT).as_posix(),
        'manifestSha256': sha(QA / 'standalone-manifest.json')},
    'activeAssets': {'command': 'node scripts/audit-infernal-assets.mjs', 'status': 'passed',
        'report': 'docs/standalone/ASSET_COVERAGE.json',
        'trackedPublicFiles': len(tracked), 'trackedPublicFilesMissing': missing_tracked,
        **copies['standalone']},
    'publicCopyVerification': copies,
    'sourceHashes': {path: sha(ROOT / path) for path in source_paths},
    'warnings': [
        'Existing Vite JavaScript chunks exceed the recommended 500 kB size.',
        'npm reports the host http-proxy environment option as deprecated.'
    ],
    'environment': 'Full public tree copied by ordinary Vite builds, no asset filtering and no configuration edits. Output directories symlink to temporary storage. Manager output removed after successful verification before compiling standalone to bound memory/storage.',
    'limitations': [
        'Browser review used the Vite development server; this report verifies compiled distributions and their integrity.',
        'Capture-time catalogue hashes predate the final inGameChecked metadata; compiled-source hashes are recorded separately.',
        'Historical sparse masters are identified as tracked but not materialized, not as visually reviewed.',
        'Compiled outputs are reproducible and removed after verification; their manifest and logs are retained. The delivery is source/assets, not an uploaded production build.'
    ]
}
(QA / 'technical-qa.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
clear_generated('dist-combat')
print(json.dumps({'status': 'passed', 'tests': report['tests'], 'standaloneFiles': len(manifest['files']), 'publicFiles': copies['standalone']['materializedPublicFiles']}), flush=True)
