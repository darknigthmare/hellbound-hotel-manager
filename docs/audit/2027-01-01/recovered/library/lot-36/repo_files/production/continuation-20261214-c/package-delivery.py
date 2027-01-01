"""Package the committed, unpublished A+B+C changes with byte-level verification."""
import hashlib
import json
import os
import subprocess
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = Path('docs/standalone/production-20261214-c')
OUT = ROOT.parent / 'deliverables'
BASE = '77fc3a5925511e3bfafe19cf61b7157ad94bce7c'
OUT.mkdir(exist_ok=True)
archive = OUT / 'INFERNAL_VERSUS_LOT_2026-12-14_36_DESSINS.zip'
assert not archive.exists(), 'Do not replace an already delivered archive.'
head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
assert head != '9032825eb795b82df5ae88d95c3fa1aa726f358c', 'Commit C locally before packaging.'
git_env = os.environ.copy()
git_env['GIT_NO_LAZY_FETCH'] = '1'
paths = subprocess.check_output(['git', 'diff', '--no-renames', '--name-only', '-z', '--diff-filter=AM', BASE, head], cwd=ROOT, env=git_env).decode().split('\0')
paths = sorted(path for path in paths if path)
deleted = [path for path in subprocess.check_output(['git', 'diff', '--no-renames', '--name-only', '-z', '--diff-filter=D', BASE, head], cwd=ROOT, env=git_env).decode().split('\0') if path]
assert not deleted, 'Review any deletion explicitly before preparing the package.'
assert all(not Path(path).is_absolute() and '..' not in Path(path).parts for path in paths)
assert all('node_modules' not in Path(path).parts and Path(path).parts[0] not in ('dist', 'dist-combat') for path in paths)
committed = {}
for entry in subprocess.check_output(['git', 'ls-tree', '-r', '-z', head], cwd=ROOT, env=git_env).decode().split('\0'):
    if entry:
        metadata, path = entry.split('\t', 1)
        if path in paths:
            committed[path] = metadata.split()[2]
assert committed.keys() == set(paths)
for path in paths:
    data = (ROOT / path).read_bytes()
    object_id = hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()
    assert object_id == committed[path], ('Working file differs from committed delivery', path)


def sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as handle:
        for data in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(data)
    return digest.hexdigest()


register = json.loads((ROOT / DOCS / 'publication-register.json').read_text())
accepted = []
for asset in register['assets']:
    for key in ('master', 'export', 'thumb'):
        if not asset.get(key):
            continue
        file = asset[key]
        assert file in paths, ('Accepted asset absent from changes', file)
        expected = asset.get({'master': 'masterSha256', 'export': 'exportSha256', 'thumb': 'thumbnailSha256'}[key])
        if expected:
            assert sha(ROOT / file) == expected, ('Asset changed', file)
        accepted.append(file)
assert len(accepted) == len(set(accepted)) == register['counts']['deliveredImageFiles'] == 83
files = [{'path': path, 'archivePath': f'repo_files/{path}', 'bytes': (ROOT / path).stat().st_size,
          'sha256': sha(ROOT / path), 'acceptedImage': path in accepted} for path in paths]
manifest = {
    'date': '2026-12-14', 'type': 'reviewable_change_package',
    'repository': 'darknigthmare/hellbound-hotel-manager',
    'remoteBaseCommit': BASE, 'localDeliveryCommit': head,
    'proposedBranch': 'feat/infernal-versus-continuation-20261214-c',
    'publicationStatus': 'awaiting_explicit_authorization_after_automatic_approval_rejection',
    'counts': register['counts'], 'newWaveDrawings': 10, 'retainedPriorDrawings': 26,
    'deletedPaths': deleted,
    'excluded': ['Reference image caches', 'Superseded generated artwork not accepted in the register',
                 'Dependencies and compiled distributions', 'Unrelated project files'],
    'files': files,
}
readme = f'''# Infernal Versus — lot complet du 14 décembre 2026

Ce paquet contient **36 dessins retenus : 9 bases, 16 costumes et 11 stages**, soit 83fichiers image (36 PNG,36 WebP,11 miniatures). La vague C apporte 10 dessins (6 apparences dont 2reconstitutions historiques,4 stages) aux 26 dessins A+B déjà préparés. Les sources du jeu, la bible Excel C et les preuves de validation sont incluses.

Les fichiers à intégrer sont sous `repo_files/`, à leur chemin relatif d’origine. Ce paquet complète `darknigthmare/hellbound-hotel-manager` depuis le commit distant `{BASE}`. Le commit local préparé est `{head}`. Il ne contient pas tout le jeu, ses dépendances ou un build de production. Vérifier la branche cible et ses changements plus récents avant toute intégration.

## À ouvrir

- `repo_files/{DOCS}/README.md` : contenu, provenance, accès dans le jeu et limites.
- `repo_files/{DOCS}/INFERNAL_VERSUS_BIBLE_2026-12-14_C.xlsx` : bible complète à 80 feuilles et 89 tableaux.
- `repo_files/{DOCS}/publication-register.json` : les 36 dessins, leurs chemins, sources et empreintes.
- `repo_files/{DOCS}/remaining-bases.json` :84 identités toujours sans couverture par une base individuelle, avec audit ciblé de 22 candidats cette vague.
- `repo_files/production/continuation-20261214-c/` :10 masters natifs, prompts retenus, handoffs et outils de contrôle.
- `repo_files/public/assets/production/continuation-20261214-c/` :10 WebP et 4 miniatures C.
- `repo_files/{DOCS}/qa/` :443 tests/51 suites,200 contrôles navigateur,56 captures dont 33 relues, et 1 397 empreintes de distribution vérifiées.

## État réel

Les six apparences et les quatre stages C sont intégrés dans la version locale. Le cumul runtime est de 62 stages et 103 apparences statiques supplémentaires. Les poses sont statiques et utilisent les kits existants. La fidélité artistique exacte 1:1 n’est pas certifiée ; les reconstructions et sources partielles sont documentées. Les contrôles mobiles emploient un viewport émulé.

La revue automatique d’autorisation a bloqué la publication GitHub précédente faute de confirmation suffisamment explicite du contenu et de sa destination. Aucun push de cette livraison ni création de PR n’a été réalisé. Cette archive est le paquet privé prêt à relire ; elle ne prouve pas une mise à jour de la version en ligne.

Les caches d’images de référence et les dessins remplacés non retenus restent hors du paquet ; les URL, minutages, provenances et décisions correspondantes sont conservés dans les registres. Les anciennes preuves A+B sont historiques et séparées des nouveaux contrôles C.

`PACKAGE_MANIFEST.json` fournit la taille et l’empreinte SHA-256 de chaque fichier du paquet. Toutes les entrées sont vérifiées après écriture.
'''
with zipfile.ZipFile(archive, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as handle:
    handle.writestr('LISEZ_MOI.md', readme)
    handle.writestr('PACKAGE_MANIFEST.json', json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    for entry in files:
        handle.write(ROOT / entry['path'], entry['archivePath'])
with zipfile.ZipFile(archive) as handle:
    assert handle.testzip() is None
    assert len(handle.infolist()) == len(files) + 2
    assert len(set(handle.namelist())) == len(handle.namelist())
    for entry in files:
        data = handle.read(entry['archivePath'])
        assert len(data) == entry['bytes'] and hashlib.sha256(data).hexdigest() == entry['sha256'], entry['path']
report = {'file': str(archive), 'bytes': archive.stat().st_size, 'sha256': sha(archive),
          'localDeliveryCommit': head, 'projectFiles': len(files), 'zipEntries': len(files) + 2,
          'acceptedImageFiles': len(accepted), 'distinctDrawings': 36, 'newWaveDrawings': 10,
          'validation': 'CRC and SHA256 of every archived project file passed'}
(OUT / 'package-verification-36.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(report, ensure_ascii=False), flush=True)
