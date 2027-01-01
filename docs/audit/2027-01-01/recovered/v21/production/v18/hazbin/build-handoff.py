from pathlib import Path
import json, hashlib
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
BASE = ROOT / 'production/v18/hazbin'
DOCS = ROOT / 'docs/standalone/production-v18'
DOCS.mkdir(parents=True, exist_ok=True)

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def source_file(name):
    p = BASE / 'references' / name
    im = Image.open(p)
    return {'path': str(p.relative_to(ROOT)), 'sha256': sha(p), 'bytes': p.stat().st_size, 'dimensions': list(im.size)}

def image_details(master, export):
    p, e = BASE / 'masters' / master, BASE / 'exports' / export
    im = Image.open(p).convert('RGBA')
    other = Image.open(e).convert('RGBA')
    a = im.getchannel('A')
    hist = a.histogram()
    edges = list(a.crop((0, 0, im.width, 1)).getdata()) + list(a.crop((0, im.height-1, im.width, im.height)).getdata()) + list(a.crop((0, 0, 1, im.height)).getdata()) + list(a.crop((im.width-1, 0, im.width, im.height)).getdata())
    return {
        'master': str(p.relative_to(ROOT)), 'export': str(e.relative_to(ROOT)),
        'width': im.width, 'height': im.height, 'masterBytes': p.stat().st_size, 'exportBytes': e.stat().st_size,
        'masterSha256': sha(p), 'exportSha256': sha(e),
        'technicalReview': {
            'nativePngPreserved': True, 'creativePixelProcessingOutsideImagegen': False,
            'webpLossless': True, 'webpExactOption': True, 'rgbaExact': im.tobytes() == other.tobytes(),
            'rgbaComparison': 'All decoded RGBA bytes compared, including RGB values under alpha zero.',
            'nativeAlphaExtrema': list(a.getextrema()), 'alphaZeroPixels': hist[0],
            'alphaPartialPixels': sum(hist[1:255]), 'alphaOpaquePixels': hist[255],
            'nativeAlphaAtCanvasEdgeMax': max(edges),
            'alphaBboxAbove16': list(a.point(lambda v: 255 if v > 16 else 0).getbbox()),
            'alphaNormalization': False, 'reviewCompositesOnly': True
        }
    }

def prompt(name):
    return (BASE / name).read_text().strip()

creator_post = json.loads((BASE / 'references/3lpqsod6yi224.json').read_text())
official = json.loads((BASE / 'references/official-store-selected.json').read_text())
adam_product = next(x for x in official if 'adam-maskless' in x['url'])
bbm = json.loads((BASE / 'references/blackballoon-selected.json').read_text())

arack_reference = {
    'type': 'creator_original_art', 'url': 'https://bsky.app/profile/vivziepop.bsky.social/post/3lpqsod6yi224',
    'title': 'Arackniss seated concept, creator post dated 2025-05-22',
    'publisher': 'Vivienne Medrano / vivziepop.bsky.social',
    'authorDid': creator_post['author']['did'], 'publishedAt': creator_post['record']['createdAt'],
    'imageUrl': creator_post['embed']['images'][0]['fullsize'],
    'postSnapshot': 'production/v18/hazbin/references/3lpqsod6yi224.json',
    **source_file('3lpqsod6yi224.jpg'),
    'retrieval': 'Public unauthenticated Bluesky author-feed API returned the post and its image URL before the browser post was opened. The later browser page displayed an author sign-in visibility wall; no further API requests were made after that observation. The browser page is not asserted to have displayed the image.',
    'inspection': 'Original image actually opened. Entire seated visible silhouette, hat, hair tips, braced hand, folded limbs, coat tails and both long black tips remain within the source image. Background bubbles and signature are presentation, not anatomy.',
    'qualification': 'Creator concept from 2025. This source does not establish a series production model or a standing combat pose.'
}
adam_reference = {
    'type': 'official_merchandise', 'url': adam_product['url'], 'title': adam_product['title'],
    'publisher': 'Official Hazbin Hotel store', 'creditedArtist': 'Onyx',
    'imageUrl': adam_product['imageUrl'], **source_file('hazbin-hotel-trading-cards-adam-maskless-promo.jpg'),
    'productSnapshot': 'production/v18/hazbin/references/official-store-selected.json',
    'generationReferenceCrop': {'path': 'production/v18/hazbin/references/adam-pr07-art-crop.png', 'sourcePixelBox': [642, 726, 1480, 1755], 'processing': 'Exact rectangular crop only; no upscaling, recoloring or reconstruction.'},
    'retrieval': 'Public official Shopify products endpoint and its listed public CDN image URL; no authentication or proxy bypass.',
    'inspection': 'Product photo and native art crop actually opened. Complete unmasked head, hair, halo, beard and high collar are visible. Full wings, legs and footwear are not shown and were not generated.',
    'qualification': 'Useful distinct unmasked head portrait. Foil printing and product photography limit claims about exact original palette. No exact episode frame match asserted.'
}

common = {
    'addsStandaloneBase': False, 'newIdentity': False, 'runtimeStatus': 'pending_integration',
    'gameplayEligibility': 'gallery_only', 'staticReadyOnly': True, 'animationCycles': 0,
    'newCombatKit': False, 'fidelityOneToOneCertified': False, 'inGameChecked': False,
    'recommendedRendering': 'object-fit: contain; preserve all visible tips and transparent margins; no cover crop'
}

arack = {
    **common, 'id': 'hz_arackniss-creator-2025-seated', 'sourceIdentityId': 'hz_arackniss',
    'name': 'Arackniss · concept assis de la créatrice, 2025',
    'kind': 'narrative_archive', 'category': 'narrative_archive', 'frameCoverage': 'full_visible_seated_concept',
    'continuity': 'creator_concept_2025', 'spoilerScope': 'creator_concept_2025',
    'costumeOwnerId': None, 'variantId': None,
    'recommendedLayout': 'landscape_contain',
    'planCoverageLimit': 'Entire visible seated creator concept only. Does not close hz_arackniss missing series/combat full-base gap; no standing anatomy or new identity.',
    'galleryDisclosure': 'Concept de la créatrice publié en 2025, pose assise entièrement visible. Archive statique ; aucune base de combat de la série ni animation ajoutée.',
    **image_details('hz_arackniss-creator-2025-seated-v2.png', 'hz_arackniss-creator-2025-seated-v2.webp'),
    'references': [arack_reference],
    'duplicateCheck': {'catalogue': 'art/infernal-versus/production/reserve-assets.json', 'ledger': 'docs/standalone/production-v17/delivery-register.json', 'finding': 'hz_arackniss remains a missing whole-base identity. No existing seated creator-concept archive entry found; this delivery does not alter that missing-base classification.'},
    'visualReview': {
        'status': 'passed_asset_review',
        'inspected': ['production/v18/hazbin/references/3lpqsod6yi224.jpg', 'production/v18/hazbin/qa/hz_arackniss-creator-2025-seated-v2-light-review.jpg', 'production/v18/hazbin/qa/hz_arackniss-creator-2025-seated-v2-dark-review.jpg'],
        'findings': ['Seated pose, folded limb connections, braced hand and full coat/leg tips retained.', 'V2 restores clear margin around every strong-alpha contour; no visible clipping or halo on light/dark composites.', 'Original speech bubbles, background and signature excluded from the character asset.'],
        'limitations': ['Minor head/body proportion, line placement and shading differences remain.', 'Creator concept is not a canonical series production model or usable standing combat base.', 'No 1:1 certification; browser/runtime acceptance pending root integration.']
    },
    'attempts': [
        {'version': 1, 'status': 'rejected_framing_candidate', 'nativePath': '/workspace/scratch/3ca8c3f75b61/generated_images/exec-f562e92b-a037-467f-8cc3-c60f00576c5f.png', 'master': 'production/v18/hazbin/masters/hz_arackniss-creator-2025-seated.png', 'promptFile': 'production/v18/hazbin/arackniss-prompt.txt', 'prompt': prompt('arackniss-prompt.txt'), 'reason': 'Hair tip approximately 1 px from the upper edge and folded lower tip touches bottom canvas; 8 bottom-edge pixels exceed alpha 8. Candidate not delivered.', 'generatorRefused': False},
        {'version': 2, 'status': 'selected', 'nativePath': '/workspace/scratch/3ca8c3f75b61/generated_images/exec-ae721188-cec0-4f47-8ae3-c2b79c3f64ae.png', 'master': 'production/v18/hazbin/masters/hz_arackniss-creator-2025-seated-v2.png', 'promptFile': 'production/v18/hazbin/arackniss-margin-prompt.txt', 'prompt': prompt('arackniss-margin-prompt.txt'), 'change': 'Imagegen correction of framing only, using candidate V1 and original creator reference.', 'generatorRefused': False}
    ]
}
adam = {
    **common, 'id': 'adam-maskless-pr07-portrait', 'sourceIdentityId': 'adam',
    'name': 'Adam · visage sans masque, portrait PR-07',
    'kind': 'narrative_archive', 'category': 'portrait', 'frameCoverage': 'head_and_collar_portrait',
    'continuity': 'official_merchandise_undated', 'spoilerScope': 'season_1',
    'costumeOwnerId': None, 'variantId': 'VAR-012', 'relatedPlanVariantId': 'VAR-012',
    'recommendedLayout': 'portrait_contain',
    'planCoverageLimit': 'Adds the unmasked static face counterpart only. VAR-012 remains partially covered: no facial animations, full costume body or animation atlas.',
    'galleryDisclosure': 'Portrait sans masque d’après la carte officielle PR-07, illustration créditée à Onyx. Tête et col seulement ; pas de nouvelle base entière ni d’animation faciale.',
    **image_details('adam-maskless-pr07-portrait.png', 'adam-maskless-pr07-portrait.webp'),
    'references': [adam_reference],
    'duplicateCheck': {'catalogue': 'art/infernal-versus/production/reserve-assets.json', 'plan': 'docs/standalone/extension-plan.json', 'existingBaseInspected': ['/workspace/scratch/3ca8c3f75b61/verified-build-v17/dist-combat/assets/sprites/portraits/adam.png'], 'finding': 'Existing portrait depicts masked Adam. No unmasked PR-07 portrait in the gallery catalogue; the new face is a useful distinct variant, not a new identity.'},
    'visualReview': {
        'status': 'passed_asset_review',
        'inspected': ['production/v18/hazbin/references/hazbin-hotel-trading-cards-adam-maskless-promo.jpg', 'production/v18/hazbin/references/adam-pr07-art-crop.png', 'production/v18/hazbin/qa/adam-maskless-pr07-portrait-light-review.jpg', 'production/v18/hazbin/qa/adam-maskless-pr07-portrait-dark-review.jpg'],
        'findings': ['Unmasked three-quarter expression, swept hair, halo with projecting segment, cheek scratches, beard and double-edged collar are present.', 'Only the documented head/collar were redrawn; wings, instrument and cropped body omitted.', 'No solid unwanted background, halo around the cutout or clipped visible contour on either composite.', 'Top/bottom transparent margins are narrower than the requested 10 percent, but the strong-alpha contour is intact.'],
        'limitations': ['Foil photograph does not certify exact animation palette; redrawn coloring and halo thickness differ slightly.', 'Facial proportions, line placement and hair shapes remain approximate.', 'Intentional head/collar portrait crop, not a complete body or costume.', 'No 1:1 certification; browser/runtime acceptance pending root integration.']
    },
    'attempts': [{'version': 1, 'status': 'selected', 'nativePath': '/workspace/scratch/3ca8c3f75b61/generated_images/exec-db694bb1-a525-4916-87fc-b018fd0103dc.png', 'master': 'production/v18/hazbin/masters/adam-maskless-pr07-portrait.png', 'promptFile': 'production/v18/hazbin/adam-maskless-prompt.txt', 'prompt': prompt('adam-maskless-prompt.txt'), 'generatorRefused': False}]
}

refusals=[]
for target, owner, variant, handle, request_id, description in [
    ('alastor-radio-demon-merch-undated', 'alastor', 'VAR-007', 'z8555ht55', '02b5b3d6-77ce-47fd-b8be-424f6f4950e6', 'Full visible folded Radio Demon form: antlers, hands, staff, crossed legs/feet and tentacles established by official product images.'),
    ('lucifer-demon-six-wings-merch-undated', 'lucifer', 'VAR-011', 'z863dhtg', '4c104c3f-fdca-4d2d-a645-4a5ab1d894a3', 'Full visible Demon Lucifer form: three pairs of wings, horns, hands, boots and tail established by official product image.')
]:
    product=next(x for x in bbm if x['handle']==handle)
    refusals.append({
        'targetId': target, 'sourceIdentityId': owner, 'costumeOwnerId': owner, 'variantId': variant,
        'continuity': 'official_merchandise_undated', 'status': 'generator_refused_no_retry',
        'requestId': request_id, 'errorType': 'image_generation_user_error', 'errorCode': 'moderation_blocked',
        'moderationStage': 'output', 'moderationCategories': ['other'],
        'toolMessage': 'Your request was rejected by the safety system. If you believe this is an error, contact us at help.openai.com and include the request ID ' + request_id + '.',
        'generationCalls': 1, 'imageProduced': False, 'retried': False,
        'promptFile': f'production/v18/hazbin/{owner}-merch-prompt.txt', 'prompt': prompt(f'{owner}-merch-prompt.txt'),
        'references': [product], 'sourceQualification': description,
        'inspection': 'Official product pages opened and native photographs viewed before generation; episode-specific incarnation was not asserted.',
        'planCoverageLimit': 'No output and no delivered coverage. This form remains missing; no alternate pose, prompt or model retry.',
        'recommendedLayoutIfFutureExistingAssetRecovered': 'full_visible_figure_contain'
    })

ledger=json.loads((ROOT/'docs/standalone/production-v17/delivery-register.json').read_text())
handoff={
    'schemaVersion':1, 'batchId':'static-v18-hazbin-2026-11-27',
    'baselineCommit':'2e85507976a3448e0e881f6eaa7678f7015705f7', 'status':'asset_review_complete_pending_root_integration',
    'counts':{'selectedDrawings':2,'generationCalls':5,'generatedCandidates':3,'rejectedGeneratedCandidates':1,'generatorRefused':2,'newIdentities':0,'newStandaloneBases':0,'newStaticWearableCostumes':0,'newNarrativeArchives':1,'newPortraits':1,'newAnimationCycles':0,'newCombatKits':0},
    'assets':[arack,adam], 'refusals':refusals,
    'historicalExclusionCheck':{'ledger':'docs/standalone/production-v17/delivery-register.json','field':'remaining.noRetryTargetIdsV16','excludedTargetCount':30,'variantLedger':'docs/standalone/extension-plan.json','additionalHistoricalVariantRefusalsPreserved':['VAR-010 redeemed Sir Pentious','Lute prosthetic incarnation','Carmilla loose-hair crouching candidate'],'noHistoricalRefusedRequestRetried':True},
    'newNoRetryTargetIds':[r['targetId'] for r in refusals], 'newNoRetryVariantIds':['VAR-007','VAR-011'],
    'notes':[
        'Root owns global catalogue/register, runtime integration and browser validation; this handoff asserts asset review only.',
        'Arackniss is a full visible seated creator concept, not a new full series/combat base; the prior missing-base gap remains open.',
        'Adam provides a separate unmasked static portrait; the facial-animation requirement of VAR-012 remains open.',
        'Alastor/Lucifer sources were sufficient for these visible poses but generation was refused; no outputs, coverage or costumes are claimed.',
        'No master, rejected candidate, reference, composite or export duplication is counted as an additional drawing.',
        'Only integrated imagegen created/edited visible artwork. PIL used only for exact crops, review composites, metadata and lossless RGBA-preserving export.'
    ]
}

qualifications={
    'schemaVersion':1,'batchId':handoff['batchId'],'baselineCommit':handoff['baselineCommit'],
    'acceptedScope':[{'id':a['id'],'frameCoverage':a['frameCoverage'],'continuity':a['continuity'],'closesWholeBaseGap':False} for a in handoff['assets']],
    'deferredEvidence':[
        {'id':'vaggie-wings','variantIds':['VAR-004','VAR-005'],'sources':['https://hazbinhotel.com/products/vaggie-pin','https://www.youtube.com/watch?v=7OIa6bri7aE&t=100s','https://www.youtube.com/watch?v=7OIa6bri7aE&t=150s'],'files':['production/v18/hazbin/references/vaggie-pin.jpg','production/v18/hazbin/references/v10-vaggie-battle-s1-100s.png','production/v18/hazbin/references/v10-vaggie-battle-s1-150s.png'],'finding':'Pin depicts cropped upper body within decorative feather/weapon border; that border is not proof of anatomical wings. Archived 320x180 clip cells are tiny/occluded/cropped and do not jointly establish all clothing, footwear and wing contours. No generation.'},
        {'id':'alastor-pr01-fullbody','sources':['https://hazbinhotel.com/products/hazbin-hotel-trading-cards-demon-alastor-promo'],'files':['production/v18/hazbin/references/hazbin-hotel-trading-cards-demon-alastor-promo.jpg'],'finding':'Card crop does not show complete legs/footwear and cuts upper antler contours. Not sufficient alone for a full-body candidate. Later distinct official full-figure product qualified, but the generation was refused and will not be retried.'},
        {'id':'lucifer-six-wings-archived-clip','sources':['https://www.youtube.com/watch?v=7OIa6bri7aE&t=260s','https://www.youtube.com/watch?v=7OIa6bri7aE&t=265s','https://www.youtube.com/watch?v=7OIa6bri7aE&t=295s'],'files':['production/v18/hazbin/references/v10-lucifer-six-wings-s1-260s.png','production/v18/hazbin/references/v10-lucifer-six-wings-flight-s1-265s.png','production/v18/hazbin/references/v10-charlie-lucifer-six-wings-s1-295s.png'],'finding':'Native 320x180 cells are cropped or foreshortened, with body/feet occlusion. No reconstruction from these alone. Later official full-figure product qualified, but generation refused and will not be retried.'}
    ],
    'qualifiedButRefused':[{'targetId':r['targetId'],'variantId':r['variantId'],'requestId':r['requestId'],'sourceQualification':r['sourceQualification'],'status':r['status']} for r in refusals],
    'sourceReconciliation':'The archived V10 storyboard cells were retrieved unchanged from the baseline Git tree, not regenerated/upscaled. Newly downloaded official merchandise photos and creator image are primary references. Secondary marketplaces were only leads to official product pages, never generation references.',
    'limits':'This research does not prove that uninspected episodes or later official sources contain no useful views. It records exactly the inspected sources and the coverage they support.'
}
(DOCS/'hazbin-handoff.json').write_text(json.dumps(handoff,ensure_ascii=False,indent=2)+'\n')
(DOCS/'hazbin-source-qualification.json').write_text(json.dumps(qualifications,ensure_ascii=False,indent=2)+'\n')
(DOCS/'hazbin-refused-attempts.json').write_text(json.dumps({'schemaVersion':1,'batchId':handoff['batchId'],'refusals':refusals},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'handoff':str(DOCS/'hazbin-handoff.json'),'counts':handoff['counts'],'acceptedExports':[a['export'] for a in handoff['assets']]},ensure_ascii=False,indent=2))
