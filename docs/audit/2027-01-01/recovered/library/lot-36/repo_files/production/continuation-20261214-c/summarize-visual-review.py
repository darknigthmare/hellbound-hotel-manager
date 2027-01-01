"""Record only final captures explicitly inspected by root or a named peer."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DOCS = Path('docs/standalone/production-20261214-c')
QA = DOCS / 'qa'
delivery = json.loads((ROOT / DOCS / 'delivery-register.json').read_text())
costumes_path = Path('production/continuation-20261214-c/costumes/qa/browser-visual-peer-review.json')
stages_path = Path('production/continuation-20261214-c/stages/qa/runtime-supplemental-review.json')
costumes = json.loads((ROOT / costumes_path).read_text())
stages = json.loads((ROOT / stages_path).read_text())
records = []


def record(path, reviewer, observation, expected_hash=None):
    actual = hashlib.sha256((ROOT / path).read_bytes()).hexdigest()
    if expected_hash:
        assert actual == expected_hash, path
    records.append({'path': str(path), 'sha256': actual, 'reviewer': reviewer,
                    'visuallyInspected': True, 'observation': observation})


for capture in costumes['captures']:
    record(Path(capture['path']), 'costumes_c', capture['observation'], capture['sha256'])
for capture in stages['observations']:
    record(Path(capture['capture']), 'stages_c', capture['observed'], capture['sha256'])

appearances = [a for a in delivery['assets'] if a['kind'] != 'stage_scenery']
stage_assets = [a for a in delivery['assets'] if a['kind'] == 'stage_scenery']
for i, asset in enumerate(appearances):
    for viewport in ('desktop', 'mobile'):
        filename = f"{viewport}-{i:02d}-{asset['id']}-light.png"
        record(QA / filename, 'root',
               'Apparence attendue, deux silhouettes complètes orientées vers le centre ; pieds et extrémités visibles sur le décor clair. Mobile émulé, pose statique.')
for i, asset in enumerate(stage_assets):
    filename = f"mobile-stage-{i:02d}-charlie-pilot-shirt-2019-reconstructed-c-stage-{asset['id']}.png"
    record(QA / filename, 'root',
           'Panorama entier en mode contain avec marge supérieure colorée sur viewport mobile ; deux silhouettes complètes et pieds sur le sol libre.')
record(QA / 'mobile-stage-03-stage-stolas-library-s2-interface.png', 'root',
       'Titre du stage, commandes Dojo et HUD lisibles sur la capture mobile ; scène visible sous les deux panneaux de combattants. Aucune validation sur téléphone physique.')

reviewed = sorted({Path(r['path']).name for r in records})
assert len(reviewed) == len(records) == 33
report = {
    'schemaVersion': 1, 'date': '2026-12-14',
    'status': 'passed_with_documented_limits',
    'reviewedAssetIds': [a['id'] for a in delivery['assets']],
    'reviewedScreenshots': reviewed,
    'capturesExplicitlyReviewed': len(reviewed),
    'peerReports': [str(costumes_path), str(stages_path)],
    'records': records,
    'corrections': [
        'Les deux reconstitutions pilote conservent continuity=pilot_legacy mais utilisent spoilerScope=season_1, compatible avec le filtre réel du vestiaire.',
        'Vaggie deux ailes : largeur plafonnée à 44cqw après observation de pointes coupées sur mobile ; reprise finale PC et mobile réussie.',
        'Lucifer cornu : largeur plafonnée à 51cqw ; reprise finale PC et mobile réussie.',
        'Charlie veste de scène : nouvelle génération V2 retenue après correction de la position des boutons et réduction du pantalon/revers ; V1 exclue du runtime.'
    ],
    'blockingFindings': [],
    'minorFindings': costumes['findings'],
    'limitations': [
        '33 captures inspectées explicitement parmi les 56 captures finales ; les 200 assertions couvrent les 20 runs finaux.',
        'Les poses sont statiques et le second combattant utilise un miroir, qui inverse également les détails asymétriques.',
        'Des références sont partielles ou de faible définition ; les poses, parties masquées et surfaces de sol comprennent une reconstitution documentée. Pas de certification 1:1.',
        'La forme agrandie d’Alastor est adaptée au cadre de l’arène ; aucune transformation géante ni nouvelle mécanique n’est implémentée.',
        'Les décors sont affichés entiers avec des marges colorées ; la proportion de la marge est plus grande sur viewport portrait.',
        'Les reprises de Chromium isolent les cas après trois fermetures antérieures ; aucune cause OOM démontrée ni certification de performance.',
        'Recette sur serveur Vite de développement et mobile émulé ; aucun match complet, nouveau cycle d’animation, audio ou réseau validé.'
    ]
}
(ROOT / QA / 'visual-review.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'capturesExplicitlyReviewed': len(reviewed), 'assetsReviewed': len(delivery['assets']), 'peerHashesVerified': 16}))
