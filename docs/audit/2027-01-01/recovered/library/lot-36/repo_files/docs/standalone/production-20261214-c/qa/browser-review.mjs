import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

// Reproducible evidence capture through the public UI; does not inject game state.
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES ?? '/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules', 'playwright'));
const output = path.resolve('docs/standalone/production-20261214-c/qa');
const registerPath = process.env.INFERNAL_QA_REGISTER ?? 'docs/standalone/production-20261214-c/delivery-register.json';
const register = JSON.parse(fs.readFileSync(registerPath, 'utf8'));
const start = Number(process.env.INFERNAL_QA_START ?? 0);
const appearances = register.assets.filter(asset => ['character_base', 'support_base', 'enemy_base', 'costume_base'].includes(asset.kind));
const limit = Number(process.env.INFERNAL_QA_LIMIT ?? appearances.length);
const runName = process.env.INFERNAL_QA_RUN ?? 'desktop';
const viewport = runName.startsWith('mobile') ? { width: 390, height: 844 } : { width: 1440, height: 1000 };
const report = {
  runName, startedAt: new Date().toISOString(), target: 'http://127.0.0.1:5193/combat.html', viewport,
  method: 'Local Chromium, Vite development server, real Dojo UI, no injected game state. J1 and mannequin equip the same new static illustration. Light/dark refer to the actual Lilith beach and Alastor room stages. Reduced motion and static scenery selected through Options.',
  sourceHashes: {}, checks: [], captures: [], pageErrors: [], consoleErrors: [], failedResponses: [], requestFailures: [],
  limitations: ['This is a rendering check, not a 1:1 canon fidelity certification.', 'No animation cycles, complete matches, finishers, sound, multiplayer, or physical-device performance are certified. The delivered appearances intentionally keep the same static drawing during actions.'],
};
for (const file of ['src/standalone/InfernalVersus.tsx', 'src/standalone/infernal-versus.css', 'src/components/PentagramLiveFight.tsx', 'src/lib/infernal-appearances.ts', 'src/lib/infernal-reserve.ts', 'src/lib/pentagram-stages.ts', 'src/lib/infernal-pose-anchors.ts', 'src/styles/pentagram-arena.css', 'src/styles/infernal-authored-poses.css', 'art/infernal-versus/production/reserve-assets.json']) {
  if (fs.existsSync(file)) report.sourceHashes[file] = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}
fs.mkdirSync(output, { recursive: true });
const save = () => fs.writeFileSync(path.join(output, `${runName}-browser-report.json`), JSON.stringify(report, null, 2) + '\n');
const check = (name, ok, details) => { report.checks.push({ name, ok, details }); save(); if (!ok) throw new Error(name); };
let server, browser, page;
try {
  server = await createServer({ server: { host: '127.0.0.1', port: 5193, strictPort: true }, logLevel: 'error' });
  await server.listen();
  const executablePath = process.env.INFERNAL_QA_BROWSER ?? (fs.existsSync('/usr/lib/chromium/chromium') ? '/usr/bin/chromium' : '/tmp/chromium');
  report.browserExecutable = executablePath;
  browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  report.browserVersion = browser.version();
  const context = await browser.newContext({ viewport, isMobile: runName.startsWith('mobile'), hasTouch: runName.startsWith('mobile') });
  page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', error => report.pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') report.consoleErrors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) report.failedResponses.push({ status: response.status(), url: response.url() }); });
  page.on('requestfailed', request => report.requestFailures.push({ url: request.url(), error: request.failure()?.errorText }));
  const capture = async (locator, name) => {
    const file = `${runName}-${name}.png`;
    await locator.screenshot({ path: path.join(output, file), animations: 'disabled' });
    return file;
  };
  await page.goto(report.target, { waitUntil: 'networkidle', timeout: 60000 });
  await page.getByRole('button', { name: 'Options', exact: true }).click();
  await page.getByLabel('Musique originale des arènes').uncheck();
  await page.getByLabel('Parcours de déblocage', { exact: true }).uncheck();
  await page.getByLabel('Réduire mouvements et flashes', { exact: true }).check();
  await page.getByLabel('Présentation des décors').selectOption('static');
  await page.getByRole('button', { name: 'Jouer', exact: true }).click();

  const openAppearance = async (asset, scope = 'all') => {
    await page.getByRole('button', { name: /DOJO/ }).click();
    await page.getByLabel('Contenu').selectOption(scope);
    await page.getByLabel('Univers').selectOption('all');
    for (const side of ['J1', 'Mannequin']) {
      await page.getByRole('group', { name: 'Côté à sélectionner' }).getByRole('button', { name: new RegExp(`^${side} ·`) }).click();
      const tile = page.locator(`[data-fighter-id="${asset.sourceIdentityId}"]`);
      const name = await tile.locator('strong').innerText();
      await page.getByLabel('Rechercher', { exact: true }).fill(name);
      await tile.click();
      const choices = page.getByRole('combobox', { name: /^Tenue de / });
      check(`${asset.id}: ${side} wardrobe choice visible (${scope})`, await choices.locator(`option[value="${asset.id}"]`).count() === 1);
      await choices.selectOption(asset.id);
      await page.locator('.iv-selected-portrait').evaluate(async image => { if (!image.complete) await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; }); });
    }
  };
  const launch = async (asset, stageId, label, setupCapture = false) => {
    if (setupCapture) report.captures.push({ assetId: asset.id, kind: 'wardrobe-selection', screenshot: await capture(page.locator('.iv-match-card'), `${asset.id}-wardrobe`) });
    await page.locator('[data-iv-action="confirm-fighters"]').click();
    await page.locator(`[data-stage-id="${stageId}"]`).click();
    await page.locator('[data-iv-action="start-fight"]').click();
    const stage = page.locator('.arena-combat-stage');
    await stage.waitFor({ state: 'visible' });
    await page.waitForFunction(() => document.querySelector('.arena-combat-stage')?.dataset.phase === 'running');
    await page.waitForFunction(() => [...document.querySelectorAll('.arena-combatant img.infernal-individual-pose')].length === 2 && [...document.querySelectorAll('.arena-combatant img.infernal-individual-pose')].every(image => image.complete && image.naturalWidth > 0));
    const runtime = await stage.evaluate((element, source) => {
      const rectangle = rect => ({ x: rect.x, y: rect.y, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom });
      const stageBox = element.getBoundingClientRect();
      const fighters = [...element.querySelectorAll('.arena-combatant')].map(fighter => {
        const image = fighter.querySelector('img.infernal-individual-pose');
        const style = getComputedStyle(image);
        const box = image.getBoundingClientRect();
        const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight);
        const contentWidth = image.naturalWidth * scale, contentHeight = image.naturalHeight * scale;
        const originX = box.x + (box.width - contentWidth) / 2, originY = box.bottom - contentHeight;
        const [left, top, right, bottom] = source.alphaBounds16;
        const mirrored = new DOMMatrixReadOnly(style.transform).a < 0;
        const visible = {
          x: originX + (mirrored ? image.naturalWidth - right : left) * scale,
          right: originX + (mirrored ? image.naturalWidth - left : right) * scale,
          y: originY + top * scale, bottom: originY + bottom * scale,
        };
        return { side: fighter.classList.contains('is-one') ? 'one' : 'two', facing: fighter.dataset.facing, nativeFacing: image.dataset.nativeFacing ?? 'right', mirrored, action: fighter.dataset.action, position: fighter.dataset.position, src: new URL(image.currentSrc).pathname, naturalSize: [image.naturalWidth, image.naturalHeight], imageBox: rectangle(box), fighterBox: rectangle(fighter.getBoundingClientRect()), objectFit: style.objectFit, objectPosition: style.objectPosition, transform: style.transform, groundAnchor: image.dataset.groundAnchor ?? null, visibleAlphaBounds16: visible, clippedAtStage: visible.x < stageBox.x - 1 || visible.right > stageBox.right + 1 || visible.y < stageBox.y - 1 || visible.bottom > stageBox.bottom + 1 };
      });
      return { stageId: element.dataset.stage, phase: element.dataset.phase, stagePresentation: element.dataset.stagePresentation, stageBox: rectangle(stageBox), overflowX: getComputedStyle(element).overflowX, background: getComputedStyle(element.querySelector('.infernal-room-plane') ?? element).backgroundImage, fighters };
    }, asset);
    check(`${asset.id}: requested stage ${stageId} is active`, runtime.stageId === stageId, runtime.stageId);
    const stageAsset = register.assets.find(candidate => candidate.kind === 'stage_scenery' && (candidate.stageId ?? candidate.id) === stageId);
    if (stageAsset) check(`${stageId}: selected scenery path used`, runtime.background.includes('/' + stageAsset.export.replace(/^public\//, '')), runtime.background);
    const expectedPath = '/' + asset.export.replace(/^public\//, '');
    check(`${asset.id}: ${stageId} loads both selected images`, runtime.fighters.every(fighter => fighter.src === expectedPath), runtime.fighters.map(fighter => fighter.src));
    check(`${asset.id}: ${stageId} contains both visible alpha silhouettes`, runtime.fighters.every(fighter => !fighter.clippedAtStage), runtime.fighters.map(fighter => fighter.visibleAlphaBounds16));
    const nativeLeft = asset.facing === 'left';
    check(`${asset.id}: ${stageId} faces J1 right / mannequin left`, runtime.fighters[0].facing === 'right' && runtime.fighters[1].facing === 'left' && runtime.fighters[0].mirrored === nativeLeft && runtime.fighters[1].mirrored !== nativeLeft);
    const screenshot = await capture(stage, `${asset.id}-${label}`);
    report.captures.push({ assetId: asset.id, stageId, kind: 'combat', screenshot, ...runtime });
    if (asset.id === appearances[0].id) report.captures.push({ assetId: asset.id, stageId, kind: 'full-combat-interface', screenshot: await capture(page.locator('.iv-live-wrap'), `stage-${stageId}-interface`) });
    save();
    console.log(`Captured ${asset.id} / ${stageId}`);
    await page.getByRole('button', { name: 'Quit', exact: true }).click();
  };
  const selected = appearances.slice(start, start + limit);
  for (const asset of selected) {
    for (const [stageId, label] of [['lilith-heaven-beach-s1', 'light'], ['alastor-room-s1', 'dark']]) {
      const scope = asset.spoilerScope === 'season_1' ? 'season_1' : 'all';
      await openAppearance(asset, scope);
      await launch(asset, stageId, label, label === 'light');
    }
  }
  if (process.env.INFERNAL_QA_EXTRA_STAGES === '1') {
    const stageStart = Number(process.env.INFERNAL_QA_STAGE_START ?? 0);
    const stageLimit = Number(process.env.INFERNAL_QA_STAGE_LIMIT ?? register.assets.length);
    const stages = register.assets.filter(asset => asset.kind === 'stage_scenery').slice(stageStart, stageStart + stageLimit);
    for (const stageId of stages.map(asset => asset.stageId ?? asset.id)) {
      await openAppearance(appearances[0]);
      await launch(appearances[0], stageId, `stage-${stageId}`);
    }
  }
  report.completedAt = new Date().toISOString();
  report.status = 'capture_complete_pending_visual_review';
} catch (error) {
  report.status = 'failed'; report.failure = String(error.stack ?? error);
  if (page) { try { await page.screenshot({ path: path.join(output, `${runName}-failure.png`), fullPage: true }); } catch (captureError) { report.failureCaptureError = String(captureError); } }
  console.error(error);
  process.exitCode = 1;
} finally {
  save();
  await browser?.close();
  await server?.close();
}
