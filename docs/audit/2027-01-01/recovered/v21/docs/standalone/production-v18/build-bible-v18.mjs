import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Author only the two V18 production sheets. The existing OOXML packer retains
// all 72 V17 worksheets, including the six guide extensions, byte for byte.
const args = process.argv.slice(2);
const option = (name, fallback) => {
  if (!args.includes(name)) return fallback;
  const value = args[args.indexOf(name) + 1];
  assert(value && !value.startsWith('--'), `Missing value for ${name}`);
  return value;
};
const modes = ['--inspect-baseline', '--validate', '--prepare', '--final', '--render-final'].filter(flag => args.includes(flag));
assert.equal(modes.length, 1, 'Choose --inspect-baseline, --validate, --prepare, --final or --render-final.');
const mode = modes[0], final = mode === '--final';
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(option('--repo', path.join(here, '../../..')));
const workDir = path.resolve(option('--work-dir', path.join(repo, '..', 'workbook-work-v18')));
const outputDir = path.resolve(option('--output-dir', path.join(repo, '..', 'outputs', 'infernal-v18')));
const registerPath = path.resolve(option('--register', path.join(here, 'delivery-register.json')));
const baselinePath = path.join(repo, 'docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx');
const sourcePath = file => {
  assert(typeof file === 'string' && !path.isAbsolute(file), `Expected a repository-relative file: ${file}`);
  const resolved = path.resolve(repo, file);
  assert(resolved.startsWith(repo + path.sep), `File is outside repository: ${file}`);
  return resolved;
};
const hash = data => createHash('sha256').update(data).digest('hex');
const json = data => JSON.stringify(data, null, 2) + '\n';
const plain = value => value == null ? '' : Array.isArray(value) ? value.map(plain).filter(Boolean).join('\n') : typeof value === 'object' ? Object.entries(value).map(([key, item]) => `${key}: ${plain(item)}`).join('\n') : String(value);
const distinct = values => [...new Set(values.map(plain).filter(Boolean))];
const referenceUrlsOf = item => distinct([
  ...(Array.isArray(item?.referenceUrls) ? item.referenceUrls : []),
  ...(Array.isArray(item?.sourceUrls) ? item.sourceUrls : []),
  ...(item?.references ?? item?.sourceReferences ?? []).flatMap(reference => typeof reference === 'string' ? [reference] : [reference.url, reference.productUrl, ...(reference.images ?? []).map(image => image.url)]),
]);
const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'));
const verifyTableValues = (book, sheetName, firstRow, headers, rows, stage) => {
  const last = String.fromCharCode(64 + headers.length);
  const values = book.worksheets.getItem(sheetName).getRange(`A${firstRow}:${last}${rows.length + firstRow}`).values;
  for (const [row, expected] of [headers, ...rows].entries()) for (const [column, value] of expected.entries()) {
    assert.equal(values[row][column] === '' ? null : values[row][column], value === '' ? null : value,
      `${stage}: ${sheetName}!${String.fromCharCode(65 + column)}${row + firstRow}`);
  }
};
const checkpoint = phase => {
  const memory = process.memoryUsage();
  console.log(JSON.stringify({ phase, rssMiB: Math.round(memory.rss / 1048576), heapUsedMiB: Math.round(memory.heapUsed / 1048576) }));
};
const baseKinds = new Set(['character_base', 'support_base', 'enemy_base']);
const publishedBaselineCommit = '2e85507976a3448e0e881f6eaa7678f7015705f7';
let baselineCommit = option('--baseline-commit', publishedBaselineCommit);
assert.equal(baselineCommit, publishedBaselineCommit, 'This V18 builder is pinned to the published V17 baseline.');
let equivalentLocalBaselineCommit = null;
const baselineWorkbookSha256 = 'd7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff';
assert.equal(hash(await fs.readFile(baselinePath)), baselineWorkbookSha256, 'The historical V17 workbook changed. Reconcile the baseline before authoring.');

let register, registerSourceBytes, registerSourceSha256, assets, checks, newBases, newlyCoveredCatalogueIds, newDrawings, revisions;
if (mode !== '--inspect-baseline') {
  registerSourceBytes = await fs.readFile(registerPath);
  registerSourceSha256 = hash(registerSourceBytes);
  register = JSON.parse(registerSourceBytes.toString('utf8'));
  assert.equal(register.edition, 'V18');
  assert(/^[a-f\d]{40}$/.test(register.baselineCommit), 'V18 needs the exact published V17 commit SHA.');
  if (baselineCommit !== null) assert.equal(register.baselineCommit, baselineCommit, 'The register must match --baseline-commit.');
  baselineCommit = register.baselineCommit;
  equivalentLocalBaselineCommit = register.equivalentLocalBaselineCommit ?? baselineCommit;
  assert(/^[a-f\d]{40}$/.test(equivalentLocalBaselineCommit), 'Invalid equivalent local baseline SHA.');
  assert.equal(register.fidelityOneToOneCertified, false, 'Do not certify visual fidelity through workbook generation.');
  if (final || mode === '--render-final') assert.equal(register.status, 'final_production_register');
  assets = register.assets;
  assert(Array.isArray(assets) && assets.length, 'At least one accepted real asset is required.');
  for (const asset of assets) {
    for (const field of ['id', 'name', 'category', 'kind', 'frameCoverage']) {
      assert(typeof asset[field] === 'string' && asset[field].trim(), `Missing ${field}: ${asset.id ?? 'unknown asset'}`);
    }
    assert.equal(typeof asset.addsReserveGalleryEntry, 'boolean', `Declare the actual gallery delta for each static delivery: ${asset.id}`);
  }
  assert.equal(new Set(assets.map(asset => asset.id)).size, assets.length, 'Duplicate delivery ID.');
  assert.equal(new Set(assets.map(asset => asset.masterSha256)).size, assets.length, 'Duplicate master pixels counted as drawings.');
  const previous = await readJson(path.join(repo, 'docs/standalone/production-v17/delivery-register.json'));
  for (const [key, value] of Object.entries(previous.cumulativeCounts)) {
    assert.equal(register.baseline[key], value, `V18 baseline differs from V17: ${key}`);
  }
  const noRetryIds = remaining => new Set(Object.entries(remaining ?? {})
    .filter(([field, value]) => /^noRetryTargetIds(?:V\d+)?$/.test(field) && Array.isArray(value))
    .flatMap(([, value]) => value.map(item => typeof item === 'string' ? item : item.id ?? item.targetId)));
  const inheritedNoRetry = noRetryIds(previous.remaining), retainedNoRetry = noRetryIds(register.remaining);
  for (const id of inheritedNoRetry) assert(retainedNoRetry.has(id), `Historical no-retry constraint omitted from the V18 register: ${id}`);
  for (const asset of assets) {
    assert.equal(typeof asset.addsStandaloneBase, 'boolean', `Explicit full-base delta is required: ${asset.id}`);
    if (asset.addsStandaloneBase) {
      assert(baseKinds.has(asset.category), `Only a new autonomous character/support/enemy base may increase the base total: ${asset.id}`);
      assert.equal(asset.frameCoverage, 'full_body', `A bust or crop cannot close a full-base gap: ${asset.id}`);
    }
  }
  const newBaseAssets = assets.filter(asset => asset.addsStandaloneBase);
  for (const asset of newBaseAssets) {
    assert(typeof asset.sourceIdentityId === 'string' && asset.sourceIdentityId.trim(), `A new base needs its catalogue identity: ${asset.id}`);
    assert(typeof asset.productionIdentityId === 'string' && asset.productionIdentityId.trim(), `A new base needs its canonical production identity: ${asset.id}`);
    assert(Array.isArray(asset.newlyCoveredCatalogueIds) && asset.newlyCoveredCatalogueIds.includes(asset.sourceIdentityId), `A new base must enumerate the catalogue IDs actually covered: ${asset.id}`);
  }
  assert.equal(new Set(newBaseAssets.map(asset => asset.productionIdentityId)).size, newBaseAssets.length, 'Several drawings or aliases of the same identity cannot be counted as several new bases.');
  newlyCoveredCatalogueIds = newBaseAssets.flatMap(asset => asset.newlyCoveredCatalogueIds);
  assert.equal(new Set(newlyCoveredCatalogueIds).size, newlyCoveredCatalogueIds.length, 'A catalogue gap cannot be closed twice.');
  newBases = newBaseAssets.length;
  revisions = assets.filter(asset => asset.category === 'revision').length;
  newDrawings = assets.length - revisions;
  for (const asset of assets.filter(asset => asset.category === 'revision')) {
    assert(asset.replacesAssetId && asset.id !== asset.replacesAssetId, `Revision predecessor is required: ${asset.id}`);
  }
  const counts = register.counts, current = register.cumulativeCounts;
  assert.equal(counts.distinctDrawings, assets.length);
  assert.equal(counts.newDrawings ?? newDrawings, newDrawings);
  assert.equal(counts.revisedDrawings ?? revisions, revisions);
  assert.equal(counts.newStandaloneBases ?? newBases, newBases);
  assert.equal(counts.newlyCoveredCatalogueIds, newlyCoveredCatalogueIds.length);
  assert.equal(counts.masterPng, assets.length);
  assert.equal(counts.losslessWebp, assets.length);
  assert.equal(counts.thumbnails, assets.filter(asset => asset.thumbnail).length);
  assert.equal(counts.deliveredImageFiles, assets.reduce((sum, asset) => sum + 2 + Number(Boolean(asset.thumbnail)), 0));
  assert.equal(counts.newAnimationCycles, 0, 'This continuation covers static art.');
  assert.equal(counts.newPlayableKits, 0, 'A reserve base or costume does not create a playable kit.');
  assert.equal(current.activeFighters, register.baseline.activeFighters);
  assert.equal(register.baseline.reserveGalleryEntries, 149, 'V18 starts from the frozen 149-entry V17 gallery.');
  const galleryDelta = assets.filter(asset => asset.addsReserveGalleryEntry).length;
  assert.equal(counts.newReserveGalleryEntries, galleryDelta, 'Gallery additions must reflect the actual per-delivery flags, not all drawings indiscriminately.');
  assert.equal(current.reserveGalleryEntries, register.baseline.reserveGalleryEntries + galleryDelta, 'A costume, active stage or replacement need not add a reserve-gallery entry.');
  assert.equal(current.standaloneBases, register.baseline.standaloneBases + newBases);
  const identityDelta = current.distinctProductionIdentitiesAfterKnownAlias - register.baseline.distinctProductionIdentitiesAfterKnownAlias;
  assert(Number.isInteger(identityDelta), 'Distinct-identity delta must be an integer.');
  assert.equal(current.distinctProductionIdentitiesWithoutStandaloneBase, register.baseline.distinctProductionIdentitiesWithoutStandaloneBase + identityDelta - newBases);
  assert.equal(current.catalogueIdsWithoutStandaloneBase, register.baseline.catalogueIdsWithoutStandaloneBase + current.catalogueIds - register.baseline.catalogueIds - newlyCoveredCatalogueIds.length, 'Catalogue gaps must account for aliases independently of distinct identities.');
  assert.equal(current.activeStandaloneBases + current.reserveStandaloneBases, current.standaloneBases, 'Active and reserve base totals do not reconcile.');
  assert(current.distinctProductionIdentitiesWithoutStandaloneBase >= 0, 'Missing-base count cannot be negative.');
  checks = [];
  for (const asset of assets) {
    assert(asset.accepted, `Unaccepted asset: ${asset.id}`);
    assert.notEqual(asset.fidelityOneToOneCertified, true, `Workbook generation does not certify fidelity: ${asset.id}`);
    assert.equal(asset.newAnimationCycles ?? asset.animationCycles ?? 0, 0, `Animation cannot be counted in this static continuation: ${asset.id}`);
    assert.equal(asset.pixelExactExport, true, `Missing lossless export evidence: ${asset.id}`);
    assert(asset.visualReview || asset.fidelityNotes?.length, `Missing review: ${asset.id}`);
    assert(Array.isArray(asset.referenceUrls) && asset.referenceUrls.length, `Missing source list: ${asset.id}`);
    for (const [file, expected] of [[asset.master, asset.masterSha256], [asset.export, asset.exportSha256], ...(asset.thumbnail ? [[asset.thumbnail.path, asset.thumbnail.sha256]] : [])]) {
      assert(file && /^[a-f\d]{64}$/.test(expected), `Missing file/hash: ${asset.id}`);
      const bytes = await fs.readFile(sourcePath(file));
      assert.equal(hash(bytes), expected, `File changed: ${file}`);
      checks.push({ path: file, sha256: expected, bytes: bytes.length });
    }
  }
  if (counts.deliveredImageBytes !== undefined) assert.equal(counts.deliveredImageBytes, checks.reduce((sum, item) => sum + item.bytes, 0));
  if (final || mode === '--render-final') {
    assert.equal(register.qa?.status, 'passed');
    assert.equal(register.qa?.inGameChecked, true);
    assert(assets.every(asset => asset.inGameChecked), 'Every delivered asset needs explicit current browser coverage.');
  }
  for (const source of register.sourceFiles ?? []) {
    assert.equal(hash(await fs.readFile(sourcePath(source.path))), source.sha256, `Source changed: ${source.path}`);
  }
  if (mode === '--validate') {
    console.log(json({ status: 'register_files_verified', drawings: assets.length, imageFiles: checks.length, newBases, register: registerPath }));
    process.exit(0);
  }
}

assert(process.env.CODEX_PRIMARY_RUNTIME_NODE && path.resolve(process.execPath) === path.resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE), 'Use CODEX_PRIMARY_RUNTIME_NODE.');
assert(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, 'CODEX_PRIMARY_RUNTIME_NODE_MODULES is required.');
assert(!workDir.startsWith(repo + path.sep), 'Authoring work directory must be outside the repository.');
assert(!outputDir.startsWith(repo + path.sep), 'Intermediate workbook output must be outside the repository.');
await fs.mkdir(workDir, { recursive: true });
if (registerSourceBytes) await fs.writeFile(path.join(workDir, 'input-production-register.json'), registerSourceBytes);
try { await fs.lstat(path.join(workDir, 'node_modules')); }
catch { await fs.symlink(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, path.join(workDir, 'node_modules'), 'dir'); }
const require = createRequire(path.join(workDir, 'runtime-entry.mjs'));
const { FileBlob, SpreadsheetFile, Workbook } = await import(pathToFileURL(require.resolve('@oai/artifact-tool')).href);
if (mode === '--inspect-baseline') {
  const book = await SpreadsheetFile.importXlsx(await FileBlob.load(baselinePath));
  const inspected = await book.inspect({ kind: 'region', sheetId: 'Production V17', range: 'A1:E26', maxChars: 9000, tableMaxRows: 26, tableMaxCols: 5 });
  await fs.writeFile(path.join(workDir, 'baseline-inspection.ndjson'), inspected.ndjson);
  const preview = await book.render({ sheetName: 'Production V17', range: 'A1:E26', scale: 1, format: 'png' });
  await fs.writeFile(path.join(workDir, 'baseline-production-v17.png'), new Uint8Array(await preview.arrayBuffer()));
  console.log(json({ status: 'baseline_rendered', source: baselinePath, preview: path.join(workDir, 'baseline-production-v17.png') }));
  process.exit(0);
}
if (mode === '--render-final') {
  // Run in a fresh process after export so the full workbook renderer does not
  // retain the authoring and additions-only workbook instances in memory.
  const output = path.join(repo, 'docs/standalone/INFERNAL_VERSUS_BIBLE_V18.xlsx');
  const report = await readJson(path.join(here, 'workbook-qa.json'));
  assert.equal(report.registerSha256, registerSourceSha256);
  const outputSha256 = hash(await fs.readFile(output));
  assert.equal(report.packaging.outputSha256, outputSha256);
  const book = await SpreadsheetFile.importXlsx(await FileBlob.load(output));
  assert.deepEqual(book.worksheets.getItem('Production V18').getRange('B6:B12').values.flat(), [assets.length, newDrawings, revisions, register.counts.deliveredImageFiles, newBases, register.baseline.standaloneBases, register.cumulativeCounts.standaloneBases]);
  const selected = report.renderedViews.filter(view => view.representativeFinal === true);
  assert.equal(selected.length, 2);
  const views = [];
  for (const view of selected) {
    checkpoint(`rendering_final_${view.label}`);
    const preview = await book.render({ sheetName: view.sheetName, range: view.range, scale: 1, format: 'png' });
    const bytes = new Uint8Array(await preview.arrayBuffer());
    const previousBytes = await fs.readFile(path.join(workDir, view.authoringPreviewRelativePath));
    const destination = path.join(workDir, 'previews', `final-${view.label}.png`);
    await fs.writeFile(destination, bytes);
    assert(Buffer.from(bytes).equals(previousBytes), `Full-workbook render differs from reviewed additions view: ${view.label}`);
    views.push({ sheetName: view.sheetName, range: view.range, finalPreview: destination, finalPreviewSha256: hash(bytes), additionsPreviewSha256: hash(previousBytes), pngByteIdentical: true });
  }
  const verification = { edition: 'V18', status: 'passed', scope: 'Representative range from each appended worksheet rendered after importing the complete final workbook; compared byte for byte with additions renders. Visual acceptance is recorded separately.', workbookSha256: outputSha256, views };
  await fs.writeFile(path.join(here, 'workbook-final-render-check.json'), json(verification));
  console.log(json({ status: verification.status, representativeFinalViews: views.length, workbookSha256: outputSha256 }));
  process.exit(0);
}

const palette = { ink: '#292332', burgundy: '#54233F', muted: '#665C68', gold: '#B38839', pale: '#F8F3F6' };
const names = ['Production V18', 'Cibles V18'];
assert.equal(new Set(names).size, names.length);
const workbook = Workbook.create();
for (const name of names) workbook.worksheets.add(name);
const letter = index => String.fromCharCode(65 + index);
function sheet(name, title, subtitle, widths, end, headingColumns = widths.length) {
  const result = workbook.worksheets.getItem(name), last = letter(widths.length - 1), headingLast = letter(headingColumns - 1);
  result.showGridLines = false;
  result.getRange(`A1:${last}${end}`).format.font = { name: 'Arial', size: 11, color: palette.ink };
  widths.forEach((width, index) => { result.getRange(`${letter(index)}1:${letter(index)}${end}`).format.columnWidth = width; });
  result.getRange('A1').format.rowHeight = 12;
  result.getRange(`A2:${headingLast}2`).merge(); result.getRange('A2').values = [[title]];
  result.getRange(`A2:${headingLast}2`).format = { rowHeight: 31, font: { name: 'Arial', size: 16, bold: true, color: palette.burgundy } };
  result.getRange(`A3:${headingLast}3`).format = { rowHeight: 6, borders: { bottom: { style: 'thin', color: palette.gold } } };
  result.getRange(`A4:${headingLast}4`).merge(); result.getRange('A4').values = [[subtitle]];
  result.getRange(`A4:${headingLast}4`).format = { rowHeight: 33, wrapText: true, font: { name: 'Arial', size: 11, italic: true, color: palette.muted } };
  return result;
}
function table(target, start, headers, rows, widths, name) {
  assert(rows.length, `Empty table: ${name}`);
  const end = start + rows.length, last = letter(headers.length - 1);
  // Audit timestamps keep their original timezone and microsecond precision.
  // Excel Date values would round these metadata strings to milliseconds.
  for (const [row, values] of rows.entries()) for (const [column, value] of values.entries()) {
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:/.test(value)) target.getRange(`${letter(column)}${start + row + 1}`).setNumberFormat('@');
  }
  target.getRange(`A${start}:${last}${end}`).values = [headers, ...rows];
  const result = target.tables.add(`A${start}:${last}${end}`, true, name);
  result.style = 'TableStyleLight1'; result.showFilterButton = true;
  target.getRange(`A${start}:${last}${start}`).format = { fill: palette.burgundy, font: { name: 'Arial', size: 11, bold: true, color: '#FFFFFF' }, horizontalAlignment: 'center', verticalAlignment: 'center', rowHeight: 34, wrapText: true };
  target.getRange(`A${start + 1}:${last}${end}`).format.wrapText = true;
  target.getRange(`A${start + 1}:${last}${end}`).format.verticalAlignment = 'top';
  for (const [index, row] of rows.entries()) {
    const lines = Math.max(...row.map((value, col) => plain(value).split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / (widths[col] * 1.25))), 0)));
    const height = Math.max(31, 14 * lines + 10);
    assert(height <= 409, `${name}: split long row ${index + 1} before export (${height}pt).`);
    const range = target.getRange(`A${start + index + 1}:${last}${start + index + 1}`);
    range.format.rowHeight = height;
    if (index % 2 === 0) range.format.fill = palette.pale;
  }
  return end;
}
const limits = asset => distinct([...(asset.visualReview?.limits ?? []), ...(asset.visualReview?.limitations ?? []), ...(asset.fidelityNotes ?? []), typeof asset.visualReview === 'string' ? asset.visualReview : '']).join('\n');
const deliveries = assets.map(asset => [
  `${asset.name}\n${asset.id}`, asset.category, 2 + Number(Boolean(asset.thumbnail)), Number(asset.addsStandaloneBase),
  distinct([asset.frameCoverage ? `Cadrage : ${asset.frameCoverage}` : '', asset.runtimeUsage, asset.continuity, asset.incarnation, asset.master, asset.export, asset.thumbnail?.path]).join('\n'),
  distinct([asset.referenceUrls.join('\n'), ...(asset.sourceReferences ?? asset.references ?? []).map(source => distinct([source.kind, source.publisher ?? source.title, source.role, source.nativeFrameDimensions ? `Source native : ${source.nativeFrameDimensions.join(' × ')}` : '']).join(' · '))]).join('\n'), limits(asset), `${asset.masterSha256}\n${asset.exportSha256}${asset.thumbnail ? '\n' + asset.thumbnail.sha256 : ''}`,
]);
const current = register.cumulativeCounts, previous = register.baseline, count = register.counts;
const qa = register.qa ?? {};
const technicalSummary = qa.summary ?? distinct([
  Number.isFinite(qa.testsPassed) ? `${qa.testsPassed} tests réussis${Number.isFinite(qa.testSuites) ? ` dans ${qa.testSuites} suites` : ''}.` : '',
  qa.managerBuild ? `Build manager : ${qa.managerBuild}.` : '',
  qa.standaloneBuild ? `Build standalone : ${qa.standaloneBuild}.` : '',
  Number.isFinite(qa.referencedAssets) ? `${qa.referencedAssets} assets référencés.` : '',
  qa.runtimeReport ?? qa.command,
]).join('\n');
const browserSummary = distinct([
  Number.isFinite(qa.browserChecks) ? `${qa.browserChecks} contrôles navigateur documentés.` : '',
  qa.browserScope ?? qa.browserStatus ?? (qa.inGameChecked === true ? 'Contrôle exécuté ; portée détaillée dans le rapport associé.' : 'Aucune nouvelle validation navigateur documentée.'),
  qa.browserReport,
  ...(qa.browserLimits ?? qa.limitations ?? []),
]).join('\n');
const summaryRows = [
  ['Dessins livrés', null, 'Nouveaux dessins et révisions, un master retenu par dessin.'],
  ['Nouveaux dessins', null, 'Les révisions restent comptées séparément.'],
  ['Révisions', null, 'Le fichier historique reste conservé.'],
  ['Fichiers image livrés', null, count.thumbnails ? 'Masters PNG, exports WebP sans perte et miniatures.' : 'Masters PNG et exports WebP sans perte.'],
  ['Nouvelles bases autonomes', null, 'Première silhouette complète d’une identité de production. Un buste ou une incarnation supplémentaire ne comble pas une base manquante.'],
  ['Bases au terme de V17', previous.standaloneBases, 'Point de départ vérifié dans le registre V17.'],
  ['Bases autonomes disponibles', null, 'Cumul des bases actives et en réserve.'],
  ['IDs du catalogue', current.catalogueIds, 'Individus, groupes, pilote, AU et entrées futures.'],
  ['IDs sans base autonome', current.catalogueIdsWithoutStandaloneBase, 'État courant issu du registre de production.'],
  ['Identités sans base après alias', current.distinctProductionIdentitiesWithoutStandaloneBase, 'Les alias connus ne deviennent pas de nouvelles identités.'],
  ['Galerie de réserve', current.reserveGalleryEntries, 'Éléments effectivement enregistrés, distincts des kits jouables.'],
  ['Arènes enregistrées', current.activeStages, 'Catalogue actif du standalone.'],
  ['Combattants actifs', current.activeFighters, 'Kits réellement jouables.'],
  ['Familles de costumes actives', current.runtimeCostumeFamilies, 'Familles sélectionnables en jeu.'],
  ['Scènes personnelles illustrées', current.illustratedPersonalScenes, `Sur ${current.personalScenes} scènes personnelles.`],
  ['Scènes globales illustrées', current.illustratedGlobalScenes, `Sur ${current.globalScenesIncludingBookends}, ouverture et fin comprises.`],
  ['Nouveaux cycles animés', count.newAnimationCycles, 'Lot de production statique.'],
  ['Refus de génération V18', count.generatorRefused ?? 0, 'Aucun fichier fictif n’est compté.'],
  ['Validation technique', qa.status ?? 'Non exécutée', plain(technicalSummary || 'Résultats détaillés dans le registre V18.')],
  ['Contrôle visuel en jeu', qa.inGameChecked === true ? 'Exécuté, voir la portée' : 'Non confirmé', browserSummary],
  ['Fidélité 1:1', 'Non certifiée', 'La provenance des références et les écarts de chaque dessin restent explicites.'],
];
const deliveryStart = 29, deliveryEnd = deliveryStart + deliveries.length;
const deliveryWidths = [39, 23, 14, 12, 78, 78, 100, 68];
const production = sheet(names[0], 'Infernal Versus — production statique V18', `${register.date}. ${final ? 'Registre final' : 'Préparation'}. Les 72 feuilles historiques V17 sont conservées.`, deliveryWidths, deliveryEnd, 5);
// Presentation cells, not a native table: the description spans C:E while
// the source delivery table below keeps its independent column headings.
production.getRange('A5:C26').values = [['Indicateur', 'Quantité / état', 'Portée'], ...summaryRows];
for (let row = 5; row <= 26; row++) {
  production.getRange(`C${row}:E${row}`).merge();
  const summary = summaryRows[row - 6];
  const summaryWidths = [deliveryWidths[0], deliveryWidths[1], deliveryWidths.slice(2, 5).reduce((sum, width) => sum + width, 0)];
  const summaryLines = summary ? Math.max(...summary.map((value, col) => plain(value).split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / (summaryWidths[col] * 1.25))), 0))) : 1;
  production.getRange(`A${row}:E${row}`).format = { wrapText: true, verticalAlignment: 'center', rowHeight: row === 5 ? 34 : Math.max(40, 14 * summaryLines + 10) };
  if (row > 5 && row % 2 === 0) production.getRange(`A${row}:E${row}`).format.fill = palette.pale;
}
production.getRange('A5:E5').format = { fill: palette.burgundy, font: { name: 'Arial', size: 11, bold: true, color: '#FFFFFF' }, horizontalAlignment: 'center' };
production.getRange('A28:H28').merge(); production.getRange('A28').values = [['Livraisons V18 et références']];
production.getRange('A28').format = { font: { name: 'Arial', size: 13, bold: true, color: palette.burgundy }, rowHeight: 29 };
const deliveryHeaders = ['Dessin', 'Nature', 'Fichiers', 'Bases +', 'Usage et chemins', 'Références qualifiées', 'Limites de la revue', 'SHA-256'];
table(production, deliveryStart, deliveryHeaders, deliveries, deliveryWidths, 'StaticV18Deliveries');
production.tabColor = palette.burgundy;
const first = deliveryStart + 1;
const formulas = {
  B6: `=COUNTA(A${first}:A${deliveryEnd})`,
  B7: '=B6-B8',
  B8: `=COUNTIFS(B${first}:B${deliveryEnd},"revision")`,
  B9: `=SUM(C${first}:C${deliveryEnd})`,
  B10: `=SUM(D${first}:D${deliveryEnd})`,
  B12: '=SUM(B10:B11)',
};
for (const [cell, formula] of Object.entries(formulas)) production.getRange(cell).formulas = [[formula]];
production.getRange('B6:B23').setNumberFormat('0');
production.getRange('B6:B23').format.horizontalAlignment = 'center';
production.getRange(`C${first}:D${deliveryEnd}`).setNumberFormat('0');
production.getRange(`C${first}:D${deliveryEnd}`).format.horizontalAlignment = 'center';

const targetRows = [];
const remaining = register.remaining ?? {};
for (const candidate of register.candidateStates ?? []) targetRows.push([
  candidate.sourceIdentityId ?? candidate.id,
  candidate.name ?? candidate.franchise ?? candidate.category ?? 'Cible',
  distinct([candidate.status, candidate.state]).join(' · '),
  distinct([candidate.notes, candidate.scope, candidate.reason, candidate.nextEvidence]).join('\n'),
  referenceUrlsOf(candidate).join('\n'),
]);
for (const variant of register.variantStates ?? []) {
  const linkedAsset = assets.find(asset => asset.id === variant.assetId);
  const refusal = (remaining.refusedThisWave ?? []).find(item => typeof item !== 'string' && (item.variantId === variant.id || item.targetId === variant.targetId));
  targetRows.push([
    variant.id,
    variant.name ?? 'Variante',
    distinct([variant.status, variant.state]).join(' · '),
    distinct([variant.notes, variant.scope, variant.reason, variant.nextEvidence, refusal?.planCoverageLimit, variant.requestId ? `Requête : ${variant.requestId}` : '']).join('\n'),
    distinct([...referenceUrlsOf(variant), ...referenceUrlsOf(linkedAsset), ...referenceUrlsOf(refusal)]).join('\n'),
  ]);
}
for (const stage of register.stageReconciliation ?? []) targetRows.push([
  stage.planId, 'Arène documentée', 'Partiel · décor statique',
  `${stage.currentStaticCoverage}\nRuntime : ${(stage.runtimeStageIds ?? []).join(', ')}.`,
  (stage.referenceUrls ?? []).join('\n'),
]);
for (const item of remaining.environmentQualification ?? []) targetRows.push([item.id, item.category ?? 'Environnement', item.status, distinct([item.notes, item.nextEvidence]).join('\n'), plain(item.referenceUrls)]);
const known = new Set(targetRows.map(row => row[0]));
// Preserve reference and refusal states alongside the accepted static drawings.
// Only the explicit full-body base ledger may close a character identity gap.
const coveredThisWave = new Set(newlyCoveredCatalogueIds);
for (const item of remaining.characterReferenceGaps ?? []) {
  const id = typeof item === 'string' ? item : item.id;
  if (!id || known.has(id) || coveredThisWave.has(id)) continue;
  targetRows.push([
    id,
    typeof item === 'string' ? 'Référence personnage' : item.name ?? 'Référence personnage',
    typeof item === 'string' ? 'À compléter' : item.status ?? 'À compléter',
    typeof item === 'string' ? 'Référence visuelle encore à qualifier.' : distinct([item.notes, item.nextEvidence, item.reason]).join('\n'),
    typeof item === 'string' ? path.relative(repo, registerPath) : plain(item.referenceUrls ?? item.sourceUrls),
  ]);
  known.add(id);
}
for (const item of remaining.refusedThisWave ?? []) {
  const id = typeof item === 'string' ? item : item.id ?? item.targetId;
  if (!id || known.has(id)) continue;
  targetRows.push([
    id, typeof item === 'string' ? 'Personnage' : item.name ?? 'Personnage',
    'Refus du générateur — aucune relance',
    typeof item === 'string' ? 'Aucun fichier livré pour cette cible.' : distinct([item.reason, item.notes, item.planCoverageLimit, item.sourceQualification, item.requestId ? `Requête : ${item.requestId}` : '']).join('\n'),
    typeof item === 'string' ? path.relative(repo, registerPath) : referenceUrlsOf(item).join('\n'),
  ]);
  known.add(id);
}
for (const [field, category] of [['costumeReferenceGaps', 'Costume'], ['technicalReferenceGaps', 'Objet technique'], ['stageReferenceGaps', 'Décor'], ['personalIllustrations', 'Illustration'], ['runtimeValidationGaps', 'Vérification']]) {
  for (const item of remaining[field] ?? []) {
    const id = typeof item === 'string' ? item : item.id ?? item.sourceIdentityId ?? item.targetId;
    if (!id || known.has(id)) continue;
    targetRows.push([
      id,
      typeof item === 'string' ? category : item.name ?? item.category ?? category,
      typeof item === 'string' ? (field === 'personalIllustrations' ? remaining.personalIllustrationsStatus ?? 'Non livré' : 'À compléter') : item.status ?? 'À compléter',
      typeof item === 'string' ? 'État transmis par le registre V18 ; aucune nouvelle validation implicite.' : distinct([item.notes, item.reason, item.nextEvidence]).join('\n'),
      typeof item === 'string' ? path.relative(repo, registerPath) : plain(item.referenceUrls ?? item.sourceUrls ?? path.relative(repo, registerPath)),
    ]);
    known.add(id);
  }
}
for (const item of remaining.partiallyCoveredPlannedStageDetails ?? []) {
  const id = item.id ?? item.planId;
  if (!id || known.has(id)) continue;
  targetRows.push([id, 'Ensemble de décors planifié', item.visualStatus ?? 'Couverture statique partielle', distinct([item.notes, item.nextEvidence]).join('\n'), plain(item.referenceUrls ?? path.relative(repo, registerPath))]);
  known.add(id);
}
// These constraints are retained even when the historical target is outside
// the character-base gap list (for example a prop, costume or illustration).
for (const [field, list] of Object.entries(remaining).filter(([field, value]) => /^noRetryTargetIds(?:V\d+)?$/.test(field) && Array.isArray(value))) {
  for (const item of list) {
    const id = typeof item === 'string' ? item : item.id ?? item.targetId;
    if (!id || known.has(id)) continue;
    targetRows.push([id, 'Contrainte de production héritée', 'Refus antérieur — aucune relance', `Cible conservée dans ${field}. Aucun nouveau dessin ni nouvelle validation n’en découle.`, path.relative(repo, registerPath)]);
    known.add(id);
  }
}
if (!targetRows.length) targetRows.push(['Aucune cible renseignée', '', 'Non évalué', 'Le registre ne fournit pas de liste de cibles. Ce n’est pas une preuve de complétude du catalogue.', path.relative(repo, registerPath)]);
const targetWidths = [36, 28, 44, 110, 90], targetEnd = targetRows.length + 5;
const targets = sheet(names[1], 'Cibles V18 — état et prochaines preuves', 'Les états et références viennent du registre V18. Une fiche ou une référence ne signifie pas qu’un dessin est livré ou qu’une mécanique est jouable.', targetWidths, targetEnd);
const targetHeaders = ['ID', 'Identité / catégorie', 'État du registre', 'Résultat ou action précise', 'Références'];
table(targets, 5, targetHeaders, targetRows, targetWidths, 'StaticV18Targets');
targets.freezePanes.freezeRows(5); targets.freezePanes.freezeColumns(1);

workbook.recalculate();
const expected = [assets.length, newDrawings, revisions, count.deliveredImageFiles, newBases, previous.standaloneBases, current.standaloneBases];
assert.deepEqual(production.getRange('B6:B12').values.flat(), expected);
const originalCategory = production.getRange(`B${first}`).values[0][0];
const originalFiles = production.getRange(`C${first}`).values[0][0];
const originalBaseDelta = production.getRange(`D${first}`).values[0][0];
production.getRange(`C${first}`).values = [[originalFiles + 1]]; workbook.recalculate();
assert.equal(production.getRange('B9').values[0][0], count.deliveredImageFiles + 1);
production.getRange(`C${first}`).values = [[originalFiles]];
production.getRange(`B${first}`).values = [['revision']]; workbook.recalculate();
assert.equal(production.getRange('B8').values[0][0], revisions + Number(originalCategory !== 'revision'));
production.getRange(`B${first}`).values = [[originalCategory]]; workbook.recalculate();
production.getRange(`D${first}`).values = [[originalBaseDelta + 1]]; workbook.recalculate();
assert.equal(production.getRange('B10').values[0][0], newBases + 1);
assert.equal(production.getRange('B12').values[0][0], current.standaloneBases + 1);
production.getRange(`D${first}`).values = [[originalBaseDelta]]; workbook.recalculate();
assert.deepEqual(production.getRange('B6:B12').values.flat(), expected);
const finalInspection = await workbook.inspect({ kind: 'region', sheetId: names[0], range: 'A5:C26', maxChars: 9000, tableMaxRows: 22, tableMaxCols: 3 });
await fs.writeFile(path.join(workDir, 'production-v18-inspection.ndjson'), finalInspection.ndjson);
const errors = await workbook.inspect({ kind: 'match', searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!', options: { useRegex: true, maxResults: 100 }, maxChars: 5000 });
await fs.writeFile(path.join(workDir, 'formula-errors.ndjson'), errors.ndjson);
for (const [name, range] of [[names[0], `A1:H${deliveryEnd}`], [names[1], `A1:E${targetEnd}`]]) {
  assert(!workbook.worksheets.getItem(name).getRange(range).values.flat().some(value => typeof value === 'string' && /^#(?:REF!|DIV\/0!|VALUE!|NAME\?|N\/A|NUM!|NULL!|SPILL!|CALC!)/.test(value)), `Formula error in ${name}`);
}
const additions = path.join(workDir, 'infernal-v18-additions.xlsx');
checkpoint('exporting_v18_additions');
await (await SpreadsheetFile.exportXlsx(workbook)).save(additions);
checkpoint('reimporting_v18_additions');
const reimported = await SpreadsheetFile.importXlsx(await FileBlob.load(additions));
assert.deepEqual(reimported.worksheets.getItem(names[0]).getRange('B6:B12').values.flat(), expected);
verifyTableValues(reimported, names[0], deliveryStart, deliveryHeaders, deliveries, 'Additions export');
verifyTableValues(reimported, names[1], 5, targetHeaders, targetRows, 'Additions export');
const previews = path.join(workDir, 'previews'); await fs.mkdir(previews, { recursive: true });
const views = [{ sheetName: names[0], range: 'A1:E26', label: 'production', representativeFinal: true }];
for (let row = deliveryStart, part = 0; row <= deliveryEnd; row += 6, part++) {
  views.push({ sheetName: names[0], range: `A${row}:E${Math.min(row + 5, deliveryEnd)}`, label: `livraisons-usage-${part}` });
  views.push({ sheetName: names[0], range: `F${row}:H${Math.min(row + 5, deliveryEnd)}`, label: `livraisons-preuves-${part}` });
}
for (let row = 5, part = 0; row <= targetEnd; row += 6, part++) views.push({ sheetName: names[1], range: `A${part === 0 ? 1 : row}:E${Math.min(row + 5, targetEnd)}`, label: `cibles-${part}`, representativeFinal: part === 0 });
for (const view of views) {
  checkpoint(`rendering_${view.label}`);
  const image = await reimported.render({ sheetName: view.sheetName, range: view.range, scale: 1, format: 'png' });
  view.file = path.join(previews, view.label + '.png');
  await fs.writeFile(view.file, new Uint8Array(await image.arrayBuffer()));
}
let output = additions, packaging = null;
if (final) {
  assert.equal(hash(await fs.readFile(registerPath)), registerSourceSha256, 'The register changed during authoring. Rebuild from the current finalized input.');
  await fs.mkdir(outputDir, { recursive: true });
  output = path.join(outputDir, 'INFERNAL_VERSUS_BIBLE_V18.xlsx');
  const packageReport = path.join(here, 'workbook-package-report.json');
  const packaged = spawnSync(process.env.CODEX_PRIMARY_RUNTIME_PYTHON ?? 'python3', [path.join(repo, 'docs/standalone/append-production-workbook.py'), baselinePath, additions, output, packageReport, '72', names[0], 'rProductionV18'], { encoding: 'utf8' });
  assert.equal(packaged.status, 0, packaged.stderr || packaged.stdout);
  packaging = await readJson(packageReport);
  assert.equal(packaging.finalSheetCount, 74);
  assert.equal(packaging.preservedWorksheetXmlParts, 72);
  assert.equal(packaging.preservedTableXmlParts, 81);
  assert.deepEqual(packaging.originalPartsChangedUnexpectedly, []);
  assert.deepEqual(packaging.addedSheets, names);
  packaging.baseline = path.relative(repo, baselinePath);
  packaging.output = 'docs/standalone/INFERNAL_VERSUS_BIBLE_V18.xlsx';
  await fs.writeFile(packageReport, json(packaging));
  checkpoint('reimporting_final_v18_workbook');
  const finalBook = await SpreadsheetFile.importXlsx(await FileBlob.load(output));
  assert.deepEqual(finalBook.worksheets.getItem(names[0]).getRange('B6:B12').values.flat(), expected);
  verifyTableValues(finalBook, names[0], deliveryStart, deliveryHeaders, deliveries, 'Final export');
  verifyTableValues(finalBook, names[1], 5, targetHeaders, targetRows, 'Final export');
  assert.equal(hash(await fs.readFile(registerPath)), registerSourceSha256, 'The register changed before final delivery. Rebuild from the current finalized input.');
  await fs.copyFile(output, path.join(repo, 'docs/standalone/INFERNAL_VERSUS_BIBLE_V18.xlsx'));
}
const report = {
  schemaVersion: 1, edition: 'V18', date: register.date,
  builderSha256: hash(await fs.readFile(fileURLToPath(import.meta.url))),
  status: final ? 'final_workbook_exported_pending_visual_review' : 'draft_prepared_not_published',
  registerPath: path.relative(repo, registerPath), registerSha256: registerSourceSha256,
  inputRegisterSnapshotRelativePath: 'input-production-register.json',
  registerChangedAfterLoad: hash(await fs.readFile(registerPath)) !== registerSourceSha256,
  inputRegisterStatus: register.status, deliveredImageFilesChecked: checks.length,
  deliveredImageSha256: checks, recalculation: 'Artifact Tool', inputChangeCheck: 'passed_change_recalculate_restore',
  formulaErrorCells: 0, formulaErrorScope: names, exportedAdditionsReimport: 'passed',
  newTableValuePreservation: final ? 'all_headers_and_rows_equal_after_additions_and_final_reimport' : 'all_headers_and_rows_equal_after_additions_reimport_only',
  historicalGuideExtensions: final ? 'Six sheets inherited unchanged from V17; no duplicate extension sheets appended.' : 'Six guide-extension sheets exist in the V17 baseline. Preparation authors only the two V18 addition sheets; historical packaging has not run.',
  nativeExcelRecalculation: 'not_run', historicalWorkbookAuthoring: 'none', packaging,
  outputSha256: final ? hash(await fs.readFile(output)) : null,
  outputBytes: final ? (await fs.stat(output)).size : null,
  renderedViews: views.map(({ file, ...view }) => ({ ...view, authoringPreviewRelativePath: path.relative(workDir, file) })),
  baseCounting: { source: 'Explicit addsStandaloneBase flags; full_body, unique canonical productionIdentityId and newlyCoveredCatalogueIds required for every true flag.', newStandaloneBases: newBases, newlyCoveredCatalogueIds, bustsNeverCloseFullBaseGaps: true, distinctIdentityDelta: current.distinctProductionIdentitiesAfterKnownAlias - previous.distinctProductionIdentitiesAfterKnownAlias },
  baselineCommit, equivalentLocalBaselineCommit, baselineWorkbookSha256,
  visualReview: 'pending_inspection_of_rendered_views',
  fidelityOneToOneCertified: false,
  output: final ? 'docs/standalone/INFERNAL_VERSUS_BIBLE_V18.xlsx' : path.relative(workDir, output),
};
await fs.writeFile(path.join(final ? here : workDir, 'workbook-qa.json'), json(report));
console.log(json({ status: report.status, output, drawings: assets.length, files: checks.length, renderedViews: views.length, preservedSheets: packaging?.preservedWorksheetXmlParts ?? null }));
