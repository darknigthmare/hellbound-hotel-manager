#!/usr/bin/env python3
"""Assemble the reviewed V18 art and provisional integration evidence.

Run once before browser acceptance. Does not certify browser QA, publish, or
modify a generated PNG. Native candidates and primary source records stay intact.
"""
import copy
import hashlib
import json
from pathlib import Path
import shutil

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
DOC = ROOT / 'docs/standalone/production-v18'
BATCH = 'static-v18-2026-11-27'
BASE = '2e85507976a3448e0e881f6eaa7678f7015705f7'
TREE = '6830fb0c0fb164966d2f8e243c9c256893e4499b'
REGISTER = 'docs/standalone/production-v18/delivery-register.json'

def read(path):
    return json.loads((ROOT / path).read_text())

def write(path, data):
    (ROOT / path).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')

def evidence(path):
    data = (ROOT / path).read_bytes()
    return {'path': path, 'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)}

if (DOC / 'delivery-register.json').exists():
    raise SystemExit('Register already exists: do not overwrite subsequent acceptance evidence.')

previous = read('docs/standalone/production-v17/delivery-register.json')
handoffs = {group: read(f'docs/standalone/production-v18/{group}-handoff.json')
            for group in ('hazbin', 'helluva', 'environment')}
review_paths = {
    'hazbin': 'docs/standalone/production-v18/helluva-review-of-hazbin.json',
    'helluva': 'docs/standalone/production-v18/hazbin-review-of-helluva.json',
    'environment': 'docs/standalone/production-v18/environment-independent-review.json',
}
reviews = {group: {a['id']: a for a in read(path)['assets']}
           for group, path in review_paths.items()}

french_notes = {
    'hz_arackniss-creator-2025-seated': [
        'Concept assis publié par la créatrice le 22 mai 2025. Cette incarnation conserve sa pose et ne valide ni un modèle détaillé de la série, ni une base de combat debout.',
        'Les proportions de la tête, les contours et les ombres présentent encore de petits écarts avec le dessin source. Aucune anatomie cachée n’est reconstruite.',
        'Le filtre saisons 1 et 2 sert uniquement de seuil prudent pour cette archive sans saison attribuée.',
    ],
    'adam-maskless-pr07-portrait': [
        'Portrait de la tête et du col d’après la carte officielle Adam Maskless PR-07, illustration créditée à Onyx. Aucun corps, ailes complètes ou pieds ne sont reconstitués.',
        'La photographie du produit imprimé à effet métallisé ne certifie pas la palette originale de l’animation. Les proportions du visage, les cheveux et l’épaisseur de l’auréole restent approximatifs.',
        'Couverture statique partielle de VAR-012 : les animations faciales et l’atlas complet restent à produire.',
    ],
    'hb_striker-poncho-western-energy-s2': [
        'Tenue de Western Energy, saison 2 épisode 4, adaptée du porte-clés officiel illustré par Calis. Les proportions compactes suivent le merchandising ; elles ne constituent pas une fiche de modèle d’animation.',
        'Les bandes noires et les pointes rouges de la queue sont présentes. Les angles des cornes, les proportions du visage, les franges et les petites formes du poncho restent approximatifs ; les bruns sont plus chauds et clairs que sur la photo.',
        'Une seule illustration reste visible pendant toutes les actions. Les armes, munitions et mouvements distincts demandés par VAR-028 ne sont pas complétés par cette tenue.',
    ],
    'hb_moxxie-arranged-marriage-exes-and-oohs-s2': [
        'Robe du mariage arrangé dans Exes and Oohs, saison 2 épisode 3, d’après le pin officiel illustré par Calis. La pose liée et le ruban sur la bouche sont ceux de la source ; ce n’est pas la pose après le sauvetage.',
        'Le petit motif noir sous la taille est présent. Les mains cachées derrière le corps et les pieds sous la robe restent occultés. La géométrie fine des taches, du visage et des cornes demeure approximative.',
        'Les proportions compactes proviennent du merchandising. Le contour métallique, les reflets et les paillettes du produit sont exclus ; la palette photographiée ne certifie pas les couleurs d’animation.',
        'Une illustration statique accompagne les techniques existantes, sans nouvelle animation ni changement de kit.',
    ],
}
assets = []
discarded = []
source_files = {}
for group, handoff in handoffs.items():
    for raw in handoff['assets']:
        a = copy.deepcopy(raw)
        review = reviews[group][a['id']]
        decision = review.get('decision', review.get('status', ''))
        assert decision.startswith('accepted') or review.get('acceptedForIntegration') is True, a['id']
        native_export = a['export']
        runtime_export = f'public/assets/production/v18/{group}/{Path(native_export).name}'
        dest = ROOT / runtime_export
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / native_export, dest)
        png = Image.open(ROOT / a['master']).convert('RGBA')
        webp = Image.open(dest).convert('RGBA')
        assert png.size == webp.size and png.tobytes() == webp.tobytes(), a['id']
        master_info = evidence(a['master'])
        export_info = evidence(runtime_export)
        assert a['masterSha256'] == master_info['sha256']
        assert a['exportSha256'] == export_info['sha256']
        alpha = png.getchannel('A')
        edges = [alpha.crop(box).tobytes() for box in
                 [(0, 0, png.width, 1), (0, png.height-1, png.width, png.height),
                  (0, 0, 1, png.height), (png.width-1, 0, png.width, png.height)]]
        a.update({
            'export': runtime_export, 'productionExport': native_export,
            'masterBytes': master_info['bytes'], 'exportBytes': export_info['bytes'],
            'dimensions': list(png.size), 'mode': 'RGBA', 'pixelExactExport': True,
            'rgbaPixelSha256': hashlib.sha256(png.tobytes()).hexdigest(),
            'alphaExtrema': list(alpha.getextrema()),
            'alphaBounds16': list(alpha.point(lambda x: 255 if x >= 16 else 0).getbbox()),
            'edgeMaxAlpha': max(max(edge) for edge in edges),
            'addsStandaloneBase': False, 'addsReserveGalleryEntry': True,
            'newIdentity': False, 'productionIdentityId': None,
            'newlyCoveredCatalogueIds': [], 'newAnimationCycles': 0, 'newPlayableKits': 0,
            'accepted': True, 'status': 'accepted_with_documented_limits',
            'batchId': BATCH, 'inGameChecked': False, 'fidelityOneToOneCertified': False,
            'independentReview': review_paths[group],
            'visualReview': review_paths[group],
        })
        if group != 'environment':
            refs = []
            sources = []
            for ref in raw['references']:
                ref = copy.deepcopy(ref)
                ref['kind'] = ('official_creator_art' if ref['type'] == 'creator_original_art' else ref['type'])
                refs.append(ref)
                if ref.get('path'):
                    src = {**evidence(ref['path']), 'url': ref.get('imageUrl', ref['url']),
                           'primary': True, 'viewed': True, 'kind': ref['kind'],
                           'qualification': ref.get('qualification', ref.get('inspection', ''))}
                    if ref.get('sha256'):
                        assert src['sha256'] == ref['sha256']
                    sources.append(src)
                for path in ref.get('inspectedPaths', []):
                    sources.append({**evidence(path), 'url': ref['url'], 'primary': True,
                                    'viewed': True, 'kind': ref['kind']})
            a['references'] = refs
            a['sourceReferences'] = sources
            a['reference'] = ' ; '.join(ref['title'] for ref in refs)
            a['franchise'] = 'Hazbin Hotel' if group == 'hazbin' else 'Helluva Boss'
            a['fidelityNotes'] = french_notes[a['id']] + [
                'PNG natif conservé ; export WebP sans perte identique sur tous les pixels RGBA, y compris sous alpha nul. Ce contrôle technique ne certifie pas une fidélité artistique exacte 1:1.'
            ]
            a['independentArtLimits'] = review.get('limitations', review.get('limits', []))
            a['producerReview'] = raw.get('visualReview')
            for attempt in raw.get('attempts', []):
                if attempt['status'] != 'selected':
                    discarded.append({**copy.deepcopy(attempt), 'assetId': a['id'],
                                      'handoff': f'docs/standalone/production-v18/{group}-handoff.json'})
            if group == 'helluva':
                a.update({'kind': 'costume_base', 'category': 'costume_base',
                          'subtype': 'static_wearable_costume', 'frameCoverage': 'full_body',
                          'runtimeStatus': 'selectable_costume', 'staticReadyOnly': True,
                          'costumeOwnerName': 'Striker' if a['sourceIdentityId'] == 'hb_striker' else 'Moxxie',
                          'runtimeUsage': 'Tenue sélectionnable : une illustration statique accompagne toutes les actions du kit existant.'})
            else:
                a.update({'kind': 'narrative_archive', 'category': 'narrative_archive',
                          'runtimeStatus': 'reserve',
                          'runtimeUsage': 'Archive statique consultable en galerie ; aucune nouvelle base entière de combat.'})
                if a['sourceIdentityId'] == 'adam':
                    a.update({'frameCoverage': 'bust', 'subtype': 'character_portrait'})
                else:
                    a.update({'frameCoverage': 'full_visible_seated_concept',
                              'subtype': 'creator_concept_archive', 'spoilerScope': 'season_2',
                              'spoilerScopeBasis': 'Conservative gallery filter ceiling; the creator concept has no assigned series season.'})
        else:
            a['fidelityNotes'] += review.get('limitations', [])
        a['referenceUrls'] = list(dict.fromkeys(ref['url'] for ref in a['references']))
        for source in a['sourceReferences']:
            checked = evidence(source['path'])
            assert checked['sha256'] == source['sha256']
            source_files[source['path']] = {**source, **checked}
        assets.append(a)

for asset_id, path, reason in [
    ('crimson-three-lobed-dining-chair-s2', 'production/v18/environment/rejected/crimson-three-lobed-dining-chair-s2-v2-brighter.png', 'Variante V2 plus claire ; V1 retenue pour sa palette plus proche. Le halo supposé n’était pas visible après composition alpha correcte.'),
    ('crimson-winged-tail-wall-trophy-s2', 'production/v18/environment/rejected/crimson-winged-tail-wall-trophy-s2-v1-geometry.png', 'Plaque large et queue bordeaux inexactes ; remplacé par V2.'),
    ('crimson-tooth-ring-wall-trophy-s2', 'production/v18/environment/rejected/crimson-tooth-ring-wall-trophy-s2-v1-geometry.png', 'Treize pointes et médaillon en losange ; remplacé par V2 à douze pointes et médaillon rond.'),
]:
    discarded.append({'assetId': asset_id, **evidence(path), 'reason': reason,
                      'status': 'not_selected_preserved', 'generatorRefused': False})
assert len(assets) == 8 and len(discarded) == 6

gallery_path = 'art/infernal-versus/production/reserve-assets.json'
gallery = read(gallery_path)
assert len(gallery['assets']) == 149
assert not {a['id'] for a in assets} & {a['id'] for a in gallery['assets']}
gallery['assets'].extend(copy.deepcopy(assets))
gallery['sourceBatches'].append(BATCH)
gallery['date'] = '2026-11-27'
write(gallery_path, gallery)

counts = {key: 0 for key in previous['counts']}
counts.update({'distinctDrawings': 8, 'newDrawings': 8, 'newGenerationThisTask': 8,
               'generationAttemptsThisResume': 16, 'generatedCandidates': 14, 'generatorRefused': 2,
               'masterPng': 8, 'losslessWebp': 8, 'deliveredImageFiles': 16,
               'deliveredImageBytes': sum(a['masterBytes'] + a['exportBytes'] for a in assets),
               'newStaticCostumes': 2, 'newPortraits': 1, 'newNarrativeIncarnations': 1,
               'newReserveProps': 4, 'newReserveGalleryEntries': 8})
cumulative = copy.deepcopy(previous['cumulativeCounts'])
cumulative.update({'reserveGalleryEntries': 157, 'runtimeCostumeFamilies': 29})
remaining = copy.deepcopy(previous['remaining'])
remaining['inheritedFromV17'] = 'docs/standalone/production-v17/delivery-register.json'
refusals = copy.deepcopy(handoffs['hazbin']['refusals'])
remaining['refusedThisWave'] = refusals
remaining['noRetryTargetIdsV18'] = sorted(set(remaining['noRetryTargetIdsV16']) | {r['targetId'] for r in refusals})
remaining['noRetryVariantIdsV18'] = ['VAR-007', 'VAR-010', 'VAR-011']
remaining['resolvedFullBodyIdentitiesV18'] = []
remaining['v18PartialCharacterCoverage'] = [
    {'identityId': a['sourceIdentityId'], 'assetId': a['id'], 'addsStandaloneBase': False,
     'scope': a.get('planCoverageLimit'), 'register': REGISTER}
    for a in assets if a['sourceIdentityId'] is not None
]
remaining['runtimeValidationGaps'] = ['V18 gallery and the two static costumes await actual browser acceptance.']
remaining['v18SourceQualification'] = ['docs/standalone/production-v18/hazbin-source-qualification.json',
                                        'docs/standalone/production-v18/helluva-qualification.json']
variant_states = []
for a in assets:
    if a.get('variantId'):
        variant_states.append({'id': a['variantId'], 'variantId': a['variantId'], 'name': a['name'],
                               'assetId': a['id'], 'fighter': a['sourceIdentityId'],
                               'status': 'Partiel', 'state': 'static_art_accepted_runtime_pending',
                               'scope': a['planCoverageLimit'], 'addsStandaloneBase': False})
for refusal in refusals:
    variant_states.append({'id': refusal['variantId'], 'variantId': refusal['variantId'],
                           'targetId': refusal['targetId'], 'name': refusal['targetId'],
                           'status': 'À produire', 'state': 'generator_refused_no_retry',
                           'requestId': refusal['requestId'], 'imageProduced': False, 'retried': False})
qa = {'status': 'pending_runtime_acceptance', 'inGameChecked': False, 'galleryChecked': False,
      'runtimeReport': 'docs/standalone/production-v18/runtime-qa.json',
      'browserReport': 'docs/standalone/production-v18/browser-qa.json',
      'activeAssetCoverage': 'docs/standalone/production-v18/active-asset-coverage.json',
      'independentArtReview': list(review_paths.values()),
      'artAccepted': 8, 'rgbaExactExports': 8,
      'limitations': ['Fidélité artistique exacte 1:1 non certifiée.',
                      'Images statiques uniquement ; aucune nouvelle base entière, identité, animation, mécanique ou arène.']}
register = {'schemaVersion': 1, 'edition': 'V18', 'date': '2026-11-27',
            'status': 'provisional_production_register_pending_runtime_qa',
            'repository': 'darknigthmare/hellbound-hotel-manager',
            'branch': 'feat/infernal-versus-assets-20261124', 'prNumber': 8,
            'baselineCommit': BASE, 'baselineTree': TREE,
            'baseline': copy.deepcopy(previous['cumulativeCounts']),
            'counts': counts, 'cumulativeCounts': cumulative, 'assets': assets,
            'files': [evidence(a[key]) for a in assets for key in ('master', 'export')],
            'sourceFiles': list(source_files.values()), 'candidateStates': [],
            'variantStates': variant_states, 'remaining': remaining,
            'inheritedGapsBasis': 'V17 register preserved with V18 additions; overlapping gap families must not be summed.',
            'qa': qa, 'fidelityOneToOneCertified': False,
            'discardedCandidateCount': 6, 'discardedCandidates': discarded}
write(REGISTER, register)

plan = read('docs/standalone/extension-plan.json')
meta = plan['meta']
for latest_key, history_key in [('latestStaticDelivery', 'staticDeliveryHistory'),
                               ('currentRuntime', 'runtimeHistory')]:
    old = copy.deepcopy(meta[latest_key])
    if not any(h.get('batchId') == old.get('batchId') for h in meta[history_key]):
        meta[history_key].append(old)
meta['latestStaticDelivery'] = {
    'date': '2026-11-27', 'batchId': BATCH, 'baseCommit': BASE,
    'branch': register['branch'], 'prNumber': 8, 'register': REGISTER,
    'status': 'art_accepted_runtime_pending', 'counts': counts,
    'cumulativeCounts': cumulative, 'verification': qa,
}
old_runtime = meta['currentRuntime']
runtime = {k: copy.deepcopy(v) for k, v in old_runtime.items() if k in [
    'fighters', 'bossCandidates', 'runtimeKits', 'runtimeBaseAttacks', 'stages',
    'threePlaneStages', 'attackEffectImages', 'attackEffectAssignments', 'modes',
    'personalRouteVersion', 'personalRoutes', 'personalChapters', 'globalCampaigns',
    'globalChapters', 'stagePresentations', 'illustrationAssignmentsV3',
    'onePlaneStages', 'twoPlaneStages', 'globalIllustrationAssignments',
    'referencedAssetScope', 'standaloneBases', 'catalogueIdsWithoutStandaloneBase',
    'distinctProductionIdentitiesWithoutStandaloneBase']}
runtime.update({'date': '2026-11-27', 'batchId': BATCH, 'baseCommit': BASE,
                'reserveGalleryDrawings': 157, 'costumeFamilies': 29,
                'productionRegister': REGISTER, 'inGameChecked': False,
                'publicationStatus': 'art_accepted_runtime_pending',
                'referencedAssetsStatus': 'pending_current_build_audit',
                'assetCoverageReport': qa['activeAssetCoverage'],
                'browserReview': {'status': 'pending', 'report': qa['browserReport']},
                'technicalReview': {'status': 'pending', 'report': qa['runtimeReport']},
                'note': 'V18 : huit dessins statiques acceptés après revue de sources. Deux tenues, un portrait, un concept assis et quatre accessoires. La recette du nouveau runtime est encore en attente.'})
meta['currentRuntime'] = runtime
arack = next(r for r in plan['roster'] if r['id'] == 'hz_arackniss')
arack['qualificationV18'] = {'status': 'creator_concept_archive_only',
                             'assetId': assets[0]['id'], 'register': REGISTER,
                             'notes': french_notes[assets[0]['id']], 'addsStandaloneBase': False}
arack.setdefault('staticIncarnations', []).append({'assetId': assets[0]['id'],
                                                  'continuity': 'creator_concept_2025',
                                                  'coverage': 'full_visible_seated_concept',
                                                  'addsStandaloneBase': False, 'register': REGISTER})
arack['currentStaticCoverage'] = 'Concept assis de la créatrice (2025) en archive ; base entière de série/combat toujours manquante.'
for a in assets:
    if a.get('variantId') == 'VAR-012':
        v = next(v for v in plan['variants'] if v['id'] == 'VAR-012')
        v['status'] = 'Partiel'
        v['staticProductionV18'] = {'assetId': a['id'], 'register': REGISTER,
                                    'scope': a['planCoverageLimit'], 'inGameChecked': False}
    elif a['kind'] == 'costume_base':
        plan['variants'].append({'id': a['variantId'], 'fighter': a['sourceIdentityId'],
                                 'name': a['name'], 'type': 'Costume statique',
                                 'reference': a['reference'], 'requirements': 'Une illustration entière du contour visible ; aucun nouveau cycle.',
                                 'canonEvidence': 'Merchandising officiel inspecté, limites de proportions et palette documentées.',
                                 'status': 'Partiel', 'priority': 'P1', 'lot': 'V18',
                                 'source': 'SRC-STATIC-V18', 'acceptance': 'Revue graphique acquise ; recette réelle galerie, sélection et combat à terminer.',
                                 'relatedPlanVariantId': a.get('relatedPlanVariantId'),
                                 'staticProductionV18': {'assetId': a['id'], 'register': REGISTER,
                                                        'scope': a['planCoverageLimit'], 'inGameChecked': False}})
        if a.get('relatedPlanVariantId') == 'VAR-028':
            v = next(v for v in plan['variants'] if v['id'] == 'VAR-028')
            v['status'] = 'Partiel'
            v['staticProductionV18'] = {'assetId': a['id'], 'register': REGISTER,
                                        'scope': a['planCoverageLimit'], 'inGameChecked': False,
                                        'equipmentRequirementsCompleted': False}
for refusal in refusals:
    v = next(v for v in plan['variants'] if v['id'] == refusal['variantId'])
    v['qualificationV18'] = {'status': 'generator_refused_no_retry',
                             'targetId': refusal['targetId'], 'requestId': refusal['requestId'],
                             'register': REGISTER, 'imageProduced': False, 'retried': False,
                             'note': 'Source sous licence qualifiée, génération refusée ; aucun asset ni couverture ajouté.'}
plan['sources'].append(['SRC-STATIC-V18', 'Dépôt / production', 'Production statique V18',
                        '2026-11-27', 'Huit dessins acceptés ; deux tenues, un portrait, un concept assis et quatre accessoires. Seize appels imagegen, six candidats non sélectionnés conservés et deux refus sans relance. Parité RGBA vérifiée. Recette runtime en attente.',
                        'docs/standalone/production-v18/README.md'])
write('docs/standalone/extension-plan.json', plan)
write('docs/standalone/production-v18/assembly-qa.json', {
    'status': 'art_and_data_assembly_passed_runtime_pending', 'assets': len(assets),
    'galleryEntries': len(gallery['assets']), 'rgbaExactExports': 8,
    'deliveryFiles': 16, 'deliveryBytes': counts['deliveredImageBytes'],
    'discardedCandidates': len(discarded), 'generatorRefused': len(refusals),
    'inGameChecked': False, 'fidelityOneToOneCertified': False,
    'register': evidence(REGISTER), 'catalogue': evidence(gallery_path),
})
print(json.dumps({'assets': len(assets), 'gallery': len(gallery['assets']),
                  'files': 16, 'bytes': counts['deliveredImageBytes'],
                  'rgbaExact': 8, 'status': register['status']}, ensure_ascii=False))
