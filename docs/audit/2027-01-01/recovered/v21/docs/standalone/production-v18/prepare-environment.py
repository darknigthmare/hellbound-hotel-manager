"""Copy native imagegen masters and export lossless WebP, preserving all RGBA samples."""
from pathlib import Path
from PIL import Image
import hashlib
import json
import shutil

ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
GENERATED = ROOT.parent / 'generated_images'
BASE = ROOT / 'production/v18/environment'

def digest(data):
    return hashlib.sha256(data).hexdigest()

def ref(name, url, note, **extra):
    p = BASE / 'references' / name
    im = Image.open(p)
    return {'path': p.relative_to(ROOT).as_posix(), 'url': url, 'sha256': digest(p.read_bytes()),
            'bytes': p.stat().st_size, 'dimensions': list(im.size), 'mode': im.mode,
            'primary': True, 'viewed': True, 'author': 'Jasper Luu',
            'kind': 'official_production_artist_portfolio_image', 'qualification': note, **extra}

portfolio = 'https://jasperluu.com/helluvaboss'
crimson_url = 'https://images.squarespace-cdn.com/content/v1/600b2d56a47f4b27bcd130c7/8dd69a38-39dc-4547-8c61-3957e17aaaa4/210_214_216.jpg'
sloth = ref('jasper-sloth-2.jpeg', 'https://images.squarespace-cdn.com/content/v1/600b2d56a47f4b27bcd130c7/d1d034c9-1ea1-44b3-99f1-46bfcdfcc9a6/2.jpeg', 'Distributeur de gants entier sur le mur droit, deux empreintes au-dessus de la fenêtre ; gant et contour du boîtier visibles.')
chair = ref('jasper-crimson-206.jpg', 'https://images.squarespace-cdn.com/content/v1/600b2d56a47f4b27bcd130c7/405e706b-13b9-47d4-8afe-069cca111af0/206.jpg', 'Silhouettes entières et pieds des chaises ordinaires à trois lobes ; distinctes du fauteuil à dossier fourchu.')
crimson = ref('jasper-crimson-210-214-216.jpg', crimson_url, 'Trophées décoratifs du mur du fond, comparés aux crops natifs sans amélioration ni recoloriage.')
source204 = ROOT / 'production/v17/props/references/jasper-crimson-204.jpg'
chair_detail = {'path': source204.relative_to(ROOT).as_posix(), 'url': 'https://images.squarespace-cdn.com/content/v1/600b2d56a47f4b27bcd130c7/52d86334-637e-4d47-9e4a-5e1128f674c0/204.jpg',
               'sha256': digest(source204.read_bytes()), 'bytes': source204.stat().st_size, 'dimensions': list(Image.open(source204).size),
               'mode': 'RGB', 'primary': True, 'viewed': True, 'author': 'Jasper Luu', 'kind': 'official_production_artist_portfolio_image',
               'qualification': 'Vue rapprochée des dossiers, garniture bordeaux, bandes du cadre et assises ; proportions des pieds corroborées par 206.jpg.'}
wing_crop = ref('crimson-winged-tail-source-native.png', crimson_url, 'Crop natif de la plaque haute et étroite, ailes et queue fine.', sourcePixelBox=[850,795,1150,1045], transform='Native pixel crop only, no resizing or creative edits.')
ring_crop = ref('crimson-tooth-ring-source-native.png', crimson_url, 'Crop natif : douze pointes en six paires, médaillon rond à étoile, épaules de plaque arrondies.', sourcePixelBox=[1560,1100,1795,1420], transform='Native pixel crop only, no resizing or creative edits.')
prompts = json.loads((HERE / 'environment-generation-prompts.json').read_text())['items']
corrections = json.loads((HERE / 'environment-correction-prompts.json').read_text())
wing_prompt = json.loads((HERE / 'environment-prompt-winged-tail.json').read_text())['prompt']
ring_prompt = json.loads((HERE / 'environment-prompt-tooth-ring.json').read_text())['prompt']
specs = [
    ('sloth-paw-glove-dispenser-s2', 'Sloth · Distributeur de gants à empreintes', 'exec-7dd12af6-b8e8-478b-ab40-20797875ec9c.png',
     'sloth-paw-glove-dispenser-s2.png', [sloth], 1, [prompts[0]['prompt']],
     'Western Energy S2E4 · salle de consultation de Sloth ; peinture de production de Jasper Luu',
     ['Le boîtier et le gant sont redessinés depuis un détail de décor ; les plis, doigts et reflets ne sont pas une copie pixel pour pixel.']),
    ('crimson-three-lobed-dining-chair-s2', 'Crimson · Chaise à dossier trilobé', 'exec-933dfa41-6a75-4122-9aac-e2cce3662fda.png',
     'crimson-three-lobed-dining-chair-s2.png', [chair, chair_detail], 2, [prompts[1]['prompt'], corrections['chair']],
     'Exes and Oohs S2E3 · salle à manger de Crimson ; peintures de production de Jasper Luu',
     ['Les deux vues corroborent les détails de la même chaise ; raccords sous l’assise, perspective des pieds et bandes de lumière restent un redessin.',
      'La première version est retenue pour sa palette plus sourde. Le halo apparent du PNG brut est du RGB sous alpha nul ; il disparaît sur composition RGBA correcte. La seconde version, plus vive, est conservée comme variante non sélectionnée.']),
    ('crimson-winged-tail-wall-trophy-s2', 'Crimson · Trophée mural ailes et queue', 'exec-f1dbdd11-c79a-4c07-8082-51ad3d04c7a2.png',
     'crimson-winged-tail-wall-trophy-s2-v2.png', [crimson, wing_crop], 2, [wing_prompt, corrections['wingedTail']],
     'Exes and Oohs S2E3 · trophée décoratif du mur de la salle à manger',
     ['La correction rétablit une plaque haute et étroite et une tige sombre plus fine. Courbes des ailes, largeur de plaque, anneau et petits marquages restent approximatifs.']),
    ('crimson-tooth-ring-wall-trophy-s2', 'Crimson · Trophée mural anneau denté', 'exec-77dc8788-9ba6-4acc-a6be-ffdb1ce94a13.png',
     'crimson-tooth-ring-wall-trophy-s2-v2.png', [crimson, ring_crop], 2, [ring_prompt, corrections['toothRing']],
     'Exes and Oohs S2E3 · trophée à anneau et médaillon rond',
     ['La correction reprend douze pointes appariées et un médaillon rond à étoile. Les courbes, positions fines des dents, bordures et palette restent des adaptations du détail de fond.']),
]
assets = []
for identifier, name, generated, master_name, references, calls, used_prompts, basis, limits in specs:
    master = BASE / 'masters' / master_name
    master.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(GENERATED / generated, master)
    export = BASE / 'exports' / (master.stem + '.webp')
    export.parent.mkdir(parents=True, exist_ok=True)
    native = Image.open(master).convert('RGBA')
    native.save(export, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    decoded = Image.open(export).convert('RGBA')
    assert decoded.size == native.size and decoded.tobytes() == native.tobytes(), identifier
    alpha = native.getchannel('A')
    edges = list(alpha.crop((0,0,native.width,1)).getdata()) + list(alpha.crop((0,native.height-1,native.width,native.height)).getdata()) + list(alpha.crop((0,0,1,native.height)).getdata()) + list(alpha.crop((native.width-1,0,native.width,native.height)).getdata())
    references_links = [{'url': portfolio, 'kind': 'official_production_artist_portfolio', 'title': 'Jasper Luu · décors de production de Helluva Boss'}]
    seen = {portfolio}
    for source in references:
        if source['url'] not in seen:
            references_links.append({'url': source['url'], 'kind': source['kind'], 'title': Path(source['path']).name + ' · peinture de production'})
            seen.add(source['url'])
    assets.append({'id': identifier, 'name': name, 'kind': 'prop', 'category': 'prop', 'subtype': 'static_scenery_prop', 'franchise': 'Helluva Boss',
      'continuity': 'season_2', 'spoilerScope': 'season_2', 'frameCoverage': 'full_object', 'reference': basis,
      'sourceReferences': references, 'references': references_links,
      'fidelityNotes': limits + ['Un objet par image. PNG natif conservé et WebP sans perte avec comparaison de tous les pixels RGBA, y compris les couleurs sous alpha nul. Aucune certification de fidélité exacte 1:1.'],
      'master': master.relative_to(ROOT).as_posix(), 'export': export.relative_to(ROOT).as_posix(),
      'masterSha256': digest(master.read_bytes()), 'exportSha256': digest(export.read_bytes()), 'masterBytes': master.stat().st_size, 'exportBytes': export.stat().st_size,
      'dimensions': list(native.size), 'mode': 'RGBA', 'rgbaPixelSha256': digest(native.tobytes()), 'pixelExactExport': True,
      'alphaExtrema': list(alpha.getextrema()), 'alphaBounds16': list(alpha.point(lambda x: 255 if x >= 16 else 0).getbbox()), 'edgeMaxAlpha': max(edges),
      'addsStandaloneBase': False, 'addsReserveGalleryEntry': True, 'newIdentity': False, 'newlyCoveredCatalogueIds': [],
      'sourceIdentityId': None, 'productionIdentityId': None, 'newAnimationCycles': 0, 'newPlayableKits': 0,
      'runtimeStatus': 'reserve', 'runtimeUsage': 'Consultation statique dans la galerie ; aucun nouvel objet interactif ni cycle animé.',
      'generation': {'tool': 'image_gen.imagegen', 'attempts': calls, 'prompts': used_prompts, 'transparentBackground': True, 'selectedNative': generated},
      'visualReview': 'docs/standalone/production-v18/environment-independent-review.json', 'inGameChecked': False, 'fidelityOneToOneCertified': False})
(HERE / 'environment-handoff.json').write_text(json.dumps({'schemaVersion':1, 'edition':'V18', 'assets':assets,
    'counts':{'selectedDrawings':4, 'generationCalls':7, 'generatorRefused':0, 'rejectedGeneratedCandidates':3},
    'note':'Selection must be reconciled with final independent review before publishing the runtime register.'}, ensure_ascii=False, indent=2)+'\n')
print(json.dumps([{'id':a['id'], 'dimensions':a['dimensions'], 'rgbaExact':a['pixelExactExport']} for a in assets]))
