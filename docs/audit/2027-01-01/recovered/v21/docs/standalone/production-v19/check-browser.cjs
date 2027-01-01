#!/usr/bin/env node
'use strict';

// Executes the actual, newly compiled standalone bundle. DOM reads only in evaluate;
// all state changes use normal controls. No state, image, CSS or request substitution.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '../../..');
const bundle = path.join(root, 'dist-combat');
const output = path.join(__dirname, 'browser');
let assets, galleryAssets, costumeAssets;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const fileSha = file => sha(fs.readFileSync(file));
const relative = file => path.relative(root, file).split(path.sep).join('/');
const reportPath = path.join(__dirname, 'browser-qa.json');
const report = {
  schemaVersion: 1, edition: 'V19', status: 'running', startedAt: new Date().toISOString(),
  scope: 'Fresh local production dist-combat: all recovered V18 and new pilot/S1 V19 gallery drawings, source links, season/origin filters, focus return, selectable costumes and pilot bar in real training, desktop and mobile emulation.',
  build: { source: 'Fresh production build in this execution; source-file SHA256 recorded below. No prior-wave bundle or substituted assets.' },
  execution: { node: process.version, stateInjection: false, requestInterception: false, cssOverride: false, imageSubstitution: false,
    realStaticBundle: true, location: process.env.GITHUB_ACTIONS === 'true' ? 'github-actions-runner' : 'local-linux-chromium' },
  checks: [], screenshots: [], pageErrors: [], consoleErrors: [], requestFailures: [], failedLocalResponses: [],
  visualReview: { status: 'pending-independent-screenshot-inspection' },
};
const save = () => fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
const passed = data => { report.checks.push({ ...data, passed: true }); save(); };
fs.mkdirSync(output, { recursive: true });
const manifestPath = path.join(bundle, 'standalone-manifest.json');
const allowed = new Set();
function bundleFile(name) {
  assert(name && !path.isAbsolute(name) && !name.split('/').includes('..') && !name.includes('\\'));
  const file = path.resolve(bundle, name);
  assert(file.startsWith(bundle + path.sep));
  assert(!fs.lstatSync(file).isSymbolicLink() && fs.statSync(file).isFile());
  return file;
}
function verifyInputsAndBundle() {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  report.build.baseCommit = git('rev-parse', 'HEAD');
  report.build.workingTreeChangesIncluded = process.env.GITHUB_ACTIONS !== 'true';
  if (process.env.GITHUB_ACTIONS === 'true') {
    assert.equal(report.build.baseCommit, process.env.IV_V19_HEAD_COMMIT);
    report.build.prHeadCommit = process.env.IV_V19_HEAD_COMMIT;
    report.build.ciRunId = process.env.GITHUB_RUN_ID;
    report.build.ciRunUrl = `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`;
  }
  const register = JSON.parse(fs.readFileSync(path.join(__dirname, 'delivery-register.json'), 'utf8'));
  const recovered = JSON.parse(fs.readFileSync(path.join(root, 'docs/standalone/production-v18/delivery-register.json'), 'utf8'));
  assets = [...recovered.assets, ...register.assets];
  assert(assets.length === 15 && assets.every(a => a.accepted === true), 'Eight recovered and seven new accepted drawings are required.');
  assert.equal(new Set(assets.map(a => a.id)).size, assets.length);
  galleryAssets = assets.filter(a => a.addsReserveGalleryEntry === true);
  costumeAssets = assets.filter(a => a.runtimeStatus === 'selectable_costume');
  assert.equal(galleryAssets.length, 15); assert.equal(costumeAssets.length, 6);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.entry, 'index.html');
  assert(Array.isArray(manifest.files) && manifest.files.length > 0, 'A complete generated bundle manifest is required.');
  let manifestBytes = 0;
  for (const item of manifest.files) {
    assert(!allowed.has(item.path)); allowed.add(item.path);
    const file = bundleFile(item.path);
    assert.equal(fs.statSync(file).size, item.bytes, item.path);
    assert.equal(fileSha(file), item.sha256, item.path);
    manifestBytes += item.bytes;
  }
  for (const asset of assets) {
    assert(/^public\/assets\/production\/v(?:18|19)\//.test(asset.export), asset.id + ': expected a current production export');
    assert(Array.isArray(asset.dimensions) && asset.dimensions.length === 2 && asset.dimensions.every(Number.isInteger), asset.id + ': dimensions required');
    assert(Array.isArray(asset.references) && asset.references.length > 0 && Array.isArray(asset.fidelityNotes), asset.id + ': provenance required');
    const name = asset.export.replace(/^public\//, '');
    assert(allowed.has(name), asset.id);
    assert.equal(fileSha(bundleFile(name)), asset.exportSha256, asset.id);
  }
  const html = fs.readFileSync(bundleFile('index.html'), 'utf8');
  assert(!/\/src\/standalone\/|@vite\/client/.test(html));
  assert(/<script\b[^>]*type=["']module["'][^>]*src=["'][^"']+["']/i.test(html));
  report.build.standaloneManifestSha256 = fileSha(manifestPath);
  report.build.manifestVerifiedFiles = allowed.size;
  report.build.manifestVerifiedBytes = manifestBytes;
  report.build.entrySha256 = fileSha(bundleFile('index.html'));
  report.build.allManifestBytesVerified = true;
  report.inputFiles = Object.fromEntries(['src/standalone/ReserveGallery.tsx', 'src/lib/infernal-appearances.ts',
    'src/standalone/InfernalVersus.tsx', 'src/components/PentagramLiveFight.tsx',
    'src/lib/infernal-pose-anchors.ts', 'src/styles/infernal-authored-poses.css',
    'src/lib/pentagram-stages.ts', 'src/styles/pentagram-arena.css',
    'art/infernal-versus/production/reserve-assets.json', 'docs/standalone/production-v18/delivery-register.json',
    'docs/standalone/production-v19/check-browser.cjs', 'docs/standalone/production-v19/delivery-register.json'].map(name => [name, fileSha(path.join(root, name))]));
  save();
}

async function shot(page, viewport, name, extra = {}) {
  const file = path.join(output, `${viewport.name}-${name}.png`);
  await page.screenshot({ path: file, timeout: 20000 });
  report.screenshots.push({ path: relative(file), sha256: fileSha(file), viewport: viewport.name, ...extra }); save();
}
async function noOverflow(page) {
  const value = await page.evaluate(() => {
    const main = document.querySelector('.iv-main');
    return { viewport: innerWidth, document: document.documentElement.scrollWidth, main: main.clientWidth, mainScroll: main.scrollWidth };
  });
  assert(value.document <= value.viewport + 1 && value.mainScroll <= value.main + 1, JSON.stringify(value));
  return value;
}
async function facts(image) {
  await image.evaluate(img => img.decode());
  return image.evaluate(img => {
    const r = img.getBoundingClientRect(); const style = getComputedStyle(img);
    return { src: img.getAttribute('src'), width: img.naturalWidth, height: img.naturalHeight, objectFit: style.objectFit,
      rect: { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height },
      complete: img.complete, viewport: { width: innerWidth, height: innerHeight } };
  });
}
const statusFor = asset => asset.runtimeStatus === 'selectable_costume' ? 'Tenue statique disponible dans le vestiaire'
  : asset.runtimeStatus === 'playable_stage' ? 'Décor disponible dans la sélection des arènes'
  : asset.kind === 'prop' ? 'Accessoire statique en réserve' : asset.kind === 'narrative_archive' ? 'Archive narrative statique'
    : asset.kind === 'costume_base' ? 'Tenue statique en réserve' : 'Base de personnage en réserve';
const referenceKinds = new Set(['project_design', 'secondary_reproduction_of_attributed_creator_art', 'historical_repository_cutout', 'creator_primary_source_unavailable']);

(async () => {
  let server, browser, page, viewport;
  try {
    save();
    verifyInputsAndBundle();
    const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
    server = http.createServer((request, response) => {
      try {
        if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405); response.end(); return; }
        const name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace(/^\/+/, '') || 'index.html';
        if (!allowed.has(name) && name !== 'standalone-manifest.json') { response.writeHead(404); response.end(); return; }
        const file = bundleFile(name);
        response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Length': fs.statSync(file).size });
        if (request.method === 'HEAD') response.end(); else fs.createReadStream(file).pipe(response);
      } catch { response.writeHead(400); response.end(); }
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;
    const modules = process.env.IV_V19_PLAYWRIGHT_MODULES || process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES;
    assert(modules && path.isAbsolute(modules), 'The primary runtime module directory must be supplied.');
    const playwrightPath = require.resolve('playwright', { paths: [modules] });
    const { chromium } = require(playwrightPath);
    report.execution.playwrightVersion = require(path.join(path.dirname(playwrightPath), 'package.json')).version;
    browser = await chromium.launch({ headless: true,
      ...(process.env.IV_CHROMIUM_PATH ? { executablePath: process.env.IV_CHROMIUM_PATH } : {}),
      args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    report.execution.chromiumVersion = browser.version();
    for (viewport of [{ name: 'desktop', width: 1440, height: 1000 }, { name: 'mobile', width: 390, height: 844 }]) {
      const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height },
        screen: { width: viewport.width, height: viewport.height }, isMobile: viewport.name === 'mobile', hasTouch: viewport.name === 'mobile', deviceScaleFactor: 1, locale: 'fr-FR' });
      page = await context.newPage(); page.setDefaultTimeout(15000);
      page.on('pageerror', error => report.pageErrors.push({ viewport: viewport.name, error: error.message }));
      page.on('console', message => { if (message.type() === 'error') report.consoleErrors.push({ viewport: viewport.name, text: message.text() }); });
      page.on('requestfailed', request => report.requestFailures.push({ viewport: viewport.name, url: request.url(), error: request.failure()?.errorText }));
      page.on('response', response => { if (response.url().startsWith(origin) && response.status() >= 400) report.failedLocalResponses.push({ viewport: viewport.name, url: response.url(), status: response.status() }); });
      const activate = async locator => { await locator.scrollIntoViewIfNeeded(); if (viewport.name === 'mobile') await locator.tap(); else await locator.click(); };
      const response = await page.goto(origin + '/index.html', { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200); assert.equal(sha(await response.body()), report.build.entrySha256);
      await activate(page.getByRole('button', { name: 'Galerie', exact: true }));
      await page.getByRole('heading', { name: 'La galerie des créations', exact: true }).waitFor();
      const category = page.getByLabel('Catégorie'); const scope = page.getByLabel('Contenu de la galerie');
      const search = page.getByLabel('Rechercher une création', { exact: true });
      const findCard = a => page.locator('.iv-reserve-card').filter({ has: page.getByText(a.name, { exact: true }) });
      await scope.selectOption('season_3');
      for (const asset of galleryAssets) {
        await category.selectOption(asset.kind); await search.fill(asset.name);
        const card = findCard(asset); await card.waitFor(); assert.equal(await page.locator('.iv-reserve-card').count(), 1);
        await activate(card);
        const detail = page.getByRole('article', { name: 'Détail de ' + asset.name, exact: true }); await detail.waitFor();
        const picture = detail.getByRole('img', { name: asset.name, exact: true });
        await picture.evaluate(img => img.decode());
        await page.waitForFunction(() => { const img = document.querySelector('.iv-reserve-detail > img'); if (!img?.complete) return false;
          const r = img.getBoundingClientRect(), m = document.querySelector('.iv-main').getBoundingClientRect();
          return r.top >= Math.max(0, m.top) - 1 && r.bottom <= Math.min(innerHeight, m.bottom) + 1 && r.left >= -1 && r.right <= innerWidth + 1; });
        const image = await facts(picture); assert.deepEqual([image.width, image.height], asset.dimensions); assert.equal(image.objectFit, 'contain');
        const expected = '/' + asset.export.replace(/^public\//, ''); assert.equal(image.src, expected);
        const bytes = await page.request.get(origin + expected); assert.equal(bytes.status(), 200); assert.equal(sha(await bytes.body()), asset.exportSha256);
        const text = await detail.innerText(); assert(text.includes(statusFor(asset))); assert(text.includes(asset.dimensions.join(' × ') + ' pixels.'));
        if (asset.continuity === 'creator_concept_2025') { assert(text.includes('CONCEPT DE LA CRÉATRICE · 2025')); assert(text.includes('pose assise')); }
        const overflow = await noOverflow(page);
        await shot(page, viewport, asset.id + '-image', { assetId: asset.id, scope: 'Whole native image in the actual gallery frame' });
        await activate(detail.getByText('Références et détails du dessin', { exact: true }));
        const visibleReferences = asset.references.filter(r => r.kind.startsWith('official_') || referenceKinds.has(r.kind));
        assert(visibleReferences.length > 0, asset.id + ': at least one source link must actually be exposed by the gallery');
        const links = detail.getByRole('link'); assert.equal(await links.count(), visibleReferences.length);
        const sourceLinks = [];
        for (let i = 0; i < visibleReferences.length; i++) {
          const link = links.nth(i); await link.scrollIntoViewIfNeeded(); assert(await link.isVisible());
          assert.equal(await link.getAttribute('href'), visibleReferences[i].url); assert.equal(await link.getAttribute('target'), '_blank');
          sourceLinks.push({ href: await link.getAttribute('href'), label: await link.innerText() });
        }
        for (const note of asset.fidelityNotes) assert((await detail.innerText()).includes(note));
        await links.first().scrollIntoViewIfNeeded();
        if (asset === galleryAssets[0] || asset.id === 'charlie-pilot-shirt-2019') await shot(page, viewport, asset.id + '-references', { assetId: asset.id, scope: 'Expanded provenance and source links' });
        await activate(detail.getByRole('button', { name: 'Refermer l’aperçu', exact: true }));
        await detail.waitFor({ state: 'detached' }); assert.equal(await card.getAttribute('aria-pressed'), 'false');
        assert(await card.evaluate(e => document.activeElement === e));
        passed({ viewport: viewport.name, assetId: asset.id, check: 'gallery_search_category_image_provenance_close_focus', image, sourceLinks, overflow });
      }
      await category.selectOption('all'); await scope.selectOption('season_1');
      const filtered = [];
      for (const asset of galleryAssets) {
        await search.fill(asset.name); const expected = asset.spoilerScope === 'season_1';
        if (expected) await findCard(asset).waitFor(); else await page.getByText('Aucune création ne correspond à ces filtres.', { exact: true }).waitFor();
        assert.equal(await findCard(asset).count(), Number(expected)); filtered.push({ id: asset.id, visible: expected });
      }
      await search.scrollIntoViewIfNeeded(); await shot(page, viewport, 'season-one-filter', { scope: 'Strict season-one disclosure filter' });
      passed({ viewport: viewport.name, check: 'all_new_gallery_items_respect_season_filter', results: filtered });

      await category.selectOption('all'); await scope.selectOption('season_3');
      const originFilter = page.getByLabel('Univers et époque');
      const originResults = [];
      for (const value of ['hazbin_pilot_s1', 'hazbin_pilot', 'hazbin_s1']) {
        await originFilter.selectOption(value);
        for (const asset of galleryAssets) {
          await search.fill(asset.name);
          const pilot = asset.continuity === 'pilot_legacy';
          const s1 = asset.continuity === 'season_1';
          const expected = value === 'hazbin_pilot' ? pilot : value === 'hazbin_s1' ? s1 : pilot || s1;
          if (expected) await findCard(asset).waitFor();
          else await page.getByText('Aucune création ne correspond à ces filtres.', { exact: true }).waitFor();
          assert.equal(await findCard(asset).count(), Number(expected));
          originResults.push({ origin: value, assetId: asset.id, visible: expected });
        }
      }
      await search.fill(''); await originFilter.selectOption('hazbin_pilot_s1');
      await originFilter.scrollIntoViewIfNeeded(); await noOverflow(page);
      await shot(page, viewport, 'pilot-s1-origin-filter', { scope: 'Explicit pilot and season-one incarnation filter' });
      passed({ viewport: viewport.name, check: 'pilot_season_one_and_other_incarnations_stay_separate', results: originResults });
      await originFilter.selectOption('all');

      for (const asset of costumeAssets) {
        await activate(page.getByRole('button', { name: 'Jouer', exact: true }));
        await activate(page.locator('.iv-mode').filter({ has: page.getByText('Salle d’entraînement', { exact: true }) }));
        await page.getByRole('heading', { name: 'Salle d’entraînement', exact: true }).waitFor();
        const content = page.getByLabel('Contenu'); await content.selectOption('all');
        const fighterSearch = page.getByLabel('Rechercher', { exact: true }); await fighterSearch.fill(asset.costumeOwnerName);
        const tile = page.locator('.iv-fighter-tile').filter({ has: page.getByText(asset.costumeOwnerName, { exact: true }) });
        await tile.waitFor({ state: 'visible' });
        assert.equal(await tile.count(), 1); await activate(tile);
        const wardrobe = page.getByLabel('Tenue de ' + asset.costumeOwnerName); await wardrobe.selectOption(asset.id);
        assert.equal(await wardrobe.inputValue(), asset.id);
        const preview = page.locator('.iv-match-card > img.iv-selected-portrait');
        const expected = '/' + asset.export.replace(/^public\//, '');
        await page.waitForFunction(src => document.querySelector('.iv-match-card > img.iv-selected-portrait')?.getAttribute('src') === src, expected);
        const previewFacts = await facts(preview); assert.equal(previewFacts.src, expected);
        assert.deepEqual([previewFacts.width, previewFacts.height], asset.dimensions);
        await preview.scrollIntoViewIfNeeded(); await shot(page, viewport, asset.id + '-wardrobe', { assetId: asset.id, scope: 'Normal costume selection, no save injection' });
        const barTile = page.locator('.iv-stage-grid button').filter({ has: page.getByText('Husk · Bar du pilote', { exact: true }) });
        await activate(barTile); assert.equal(await barTile.getAttribute('aria-pressed'), 'true');
        const thumbnail = await facts(barTile.locator('img'));
        assert.equal(thumbnail.src, '/assets/production/v19/environment/husk-bar-pilot-thumb.webp');
        await activate(page.getByRole('button', { name: 'Lancer le combat', exact: true }));
        const stage = page.locator('.arena-combat-stage');
        await page.locator('.arena-combat-stage[data-phase="running"]').waitFor({ state: 'visible', timeout: 30000 });
        assert((await page.locator('.arena-live-kicker').innerText()).includes('Entraînement · mannequin'));
        const pose = page.locator('.arena-combatant.is-one img.infernal-individual-pose'); await pose.waitFor({ state: 'visible' });
        await stage.scrollIntoViewIfNeeded();
        await page.waitForFunction(() => { const r = document.querySelector('.arena-combat-stage').getBoundingClientRect();
          const m = document.querySelector('.iv-main').getBoundingClientRect();
          return r.top >= Math.max(0, m.top) - 1 && r.bottom <= Math.min(innerHeight, m.bottom) + 1; });
        const arenaFacts = await facts(pose); assert.equal(arenaFacts.src, expected); assert.deepEqual([arenaFacts.width, arenaFacts.height], asset.dimensions);
        const arenaStage = await stage.evaluate(element => { const r = element.getBoundingClientRect(); return {
          phase: element.getAttribute('data-phase'), stageId: element.getAttribute('data-stage'),
          rect: { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height } }; });
        assert.equal(arenaStage.stageId, 'husk-bar-pilot');
        const plane = await stage.locator('.infernal-room-plane').evaluate(el => {
          const style = getComputedStyle(el); return { backgroundImage: style.backgroundImage, backgroundSize: style.backgroundSize, backgroundRepeat: style.backgroundRepeat };
        });
        assert(plane.backgroundImage.includes('/assets/production/v19/environment/husk-bar-pilot-room.webp'));
        assert.equal(plane.backgroundSize, 'contain');
        assert.equal(await stage.locator('.infernal-desk-plane,.infernal-near-plane').count(), 0);
        assert(arenaFacts.rect.left >= arenaStage.rect.left - 1 && arenaFacts.rect.right <= arenaStage.rect.right + 1);
        assert(arenaFacts.rect.top >= arenaStage.rect.top - 1 && arenaFacts.rect.bottom <= arenaStage.rect.bottom + 1);
        if (asset === costumeAssets[0]) passed({ viewport: viewport.name, check: 'pilot_bar_selection_contained_single_plane_and_fighter_bounds', thumbnail, plane, arenaStage });
        const overflow = await noOverflow(page);
        await shot(page, viewport, asset.id + '-training', { assetId: asset.id, scope: 'Same static artwork in actual running training combat, after the introduction', arenaStage });
        assert.equal(await pose.getAttribute('src'), expected);
        await activate(page.getByRole('button', { name: 'Quit', exact: true }));
        passed({ viewport: viewport.name, assetId: asset.id, check: 'selectable_static_costume_in_wardrobe_and_training', preview: previewFacts, arena: arenaFacts, arenaStage, overflow });
      }
      await context.close();
    }
    assert.equal(report.pageErrors.length, 0); assert.equal(report.consoleErrors.length, 0);
    assert.equal(report.failedLocalResponses.length, 0); assert.equal(report.requestFailures.length, 0);
    assert.equal(report.checks.length, 2 * (galleryAssets.length + 3 + costumeAssets.length));
    assert.equal(report.screenshots.length, 2 * (galleryAssets.length + 4 + costumeAssets.length * 2));
    report.status = 'passed'; report.completedAt = new Date().toISOString();
    report.summary = { galleryDrawings: galleryAssets.length, recoveredV18: 8, newV19: 7, costumes: costumeAssets.length, stages: 1, checks: report.checks.length, screenshots: report.screenshots.length,
      pageErrors: 0, consoleErrors: 0, failedLocalResponses: 0, requestFailures: 0 };
    save(); console.log(JSON.stringify(report.summary));
  } catch (error) {
    report.status = 'failed'; report.completedAt = new Date().toISOString(); report.error = error.stack || String(error);
    if (page && !page.isClosed() && viewport) { try { await shot(page, viewport, 'failure', { scope: 'Actual failure state' }); } catch { /* preserve original error */ } }
    save(); console.error(report.error); process.exitCode = 1;
  } finally { if (browser) await browser.close(); if (server) await new Promise(resolve => server.close(resolve)); }
})();
