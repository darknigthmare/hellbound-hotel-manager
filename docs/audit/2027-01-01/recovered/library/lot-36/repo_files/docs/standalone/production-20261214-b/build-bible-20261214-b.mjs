import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

// New annexes are authored with Artifact Tool; the V17 package is preserved.
const args = process.argv.slice(2);
const opt = (flag, fallback) => args.includes(flag) ? args[args.indexOf(flag) + 1] : fallback;
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(opt('--repo', path.join(here, '../../..')));
const workDir = path.resolve(opt('--work-dir', '/tmp/iv-bible-8d8e1424'));
const baselinePath = path.resolve(opt('--baseline', path.join(repo, 'docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx')));
const outputDir = path.resolve(opt('--output-dir', path.join(repo, '..', 'outputs/infernal-bible-20261214-b')));
const baselineSha256 = 'd7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff';
const sha = data => createHash('sha256').update(data).digest('hex');
const json = data => JSON.stringify(data, null, 2) + '\n';
const sourceSnapshots = new Map();
const readJson = async file => {
  const resolved = path.resolve(file);
  const data = await fs.readFile(resolved);
  sourceSnapshots.set(resolved, data);
  return JSON.parse(data.toString('utf8'));
};
assert.equal(sha(await fs.readFile(baselinePath)), baselineSha256, 'Unexpected immutable V17 workbook.');
assert.equal(path.resolve(process.execPath), path.resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE), 'Use the primary Node runtime.');
assert(!workDir.startsWith(repo + path.sep), 'Keep authoring temporary files outside the repository.');
await fs.mkdir(workDir, { recursive: true });
await fs.mkdir(outputDir, { recursive: true });
try { await fs.lstat(path.join(workDir, 'node_modules')); }
catch { await fs.symlink(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, path.join(workDir, 'node_modules'), 'dir'); }
const require = createRequire(path.join(workDir, 'runtime-entry.mjs'));
const { FileBlob, SpreadsheetFile, Workbook } = await import(pathToFileURL(require.resolve('@oai/artifact-tool')).href);

if (args.includes('--inspect-baseline')) {
  const book = await SpreadsheetFile.importXlsx(await FileBlob.load(baselinePath));
  const inspected = await book.inspect({ kind: 'region', sheetId: 'Production V17', range: 'A1:E24', maxChars: 6500, tableMaxRows: 24, tableMaxCols: 5 });
  await fs.writeFile(path.join(workDir, 'baseline-inspection.ndjson'), inspected.ndjson);
  const rendered = await book.render({ sheetName: 'Production V17', range: 'A1:E24', scale: 1, format: 'png' });
  await fs.writeFile(path.join(workDir, 'baseline-production-v17.png'), new Uint8Array(await rendered.arrayBuffer()));
  console.log(json({ status: 'baseline_rendered', preview: path.join(workDir, 'baseline-production-v17.png') }));
  process.exit(0);
}

const modes = ['--prepare', '--final', '--render-final'].filter(mode => args.includes(mode));
assert.equal(modes.length, 1, 'Choose --inspect-baseline, --prepare, --final or --render-final.');
const mode = modes[0];
const names = ['Lots 2026-12-14', 'Livraisons 2026-12-14', 'Accès et sélection', 'Roster en combat'];
const filename = 'INFERNAL_VERSUS_BIBLE_2026-12-14.xlsx';
const output = path.join(outputDir, filename);
const delivered = path.join(here, filename);
let qaState;
try { qaState = await readJson(path.join(here, 'workbook-qa-state.json')); }
catch (error) {
  if (mode !== '--prepare' || error.code !== 'ENOENT') throw error;
  qaState = { status: 'awaiting_browser_review', integratedIds: [], inGameCheckedIds: [],
    runtimeSummary: 'Préparation de l’annexe ; le registre final d’intégration est attendu.',
    browserSummary: 'Aucun contrôle navigateur attribué à cette préparation du classeur.',
    technicalSummary: 'Empreintes et exports des handoffs disponibles vérifiés. QA du coordinateur attendue.',
    sourceReports: [] };
}
const integrated = new Set(qaState.integratedIds);
const checkedInGame = new Set(qaState.inGameCheckedIds);
const batches = ['continuation-20261214', 'continuation-20261214-b'];
const requestedHandoffs = batches.flatMap(batch => ['characters', 'costumes', 'stages'].map(type => `production/${batch}/${type}/handoff.json`));
const handoffPaths = [], assets = [];
for (const file of requestedHandoffs) {
  try {
    const handoff = await readJson(path.join(repo, file));
    handoffPaths.push(file);
    assets.push(...handoff.assets.map(asset => ({ ...asset, batchId: asset.batchId ?? handoff.batchId })));
  } catch (error) {
    if (mode !== '--prepare' || error.code !== 'ENOENT' || !file.includes('20261214-b/')) throw error;
  }
}
const oldAssets = assets.filter(asset => asset.batchId === batches[0]);
const newAssets = assets.filter(asset => asset.batchId === batches[1]);
assert.equal(oldAssets.length, 15, 'The first accepted lot contains fifteen drawings.');
assert.equal(new Set(assets.map(asset => asset.id)).size, assets.length);
assert.equal(new Set(assets.map(asset => asset.masterSha256)).size, assets.length, 'Do not count duplicate masters.');
if (mode !== '--prepare') assert.equal(handoffPaths.length, 6, 'Wait for all six completed handoffs.');
for (const id of [...integrated, ...checkedInGame]) assert(assets.some(asset => asset.id === id), `Unknown QA ID: ${id}`);
const sourceFiles = [];
const qaStatePath = 'docs/standalone/production-20261214-b/workbook-qa-state.json';
const planPath = 'docs/standalone/extension-plan.json';
const publicationPath = 'docs/standalone/production-20261214-b/publication-register.json';
const publication = await readJson(path.join(repo, publicationPath)).catch(error => {
  if (mode === '--prepare' && error.code === 'ENOENT') return null;
  throw error;
});
if (publication) assert.deepEqual(publication.assets.map(asset => asset.id).sort(), assets.map(asset => asset.id).sort(), 'Accepted drawings must match the publication register.');
const plan = await readJson(path.join(repo, planPath));
const current = plan.meta.currentRuntime;
const roster = plan.roster.filter(item => item.versus?.selectable);
assert.equal(roster.length, current.fighters);
assert.equal(new Set(roster.map(item => item.id)).size, roster.length);
assert.equal(new Set(roster.map(item => `${item.versus.sheet}:${item.versus.row}`)).size, roster.length);
assert.equal(roster.filter(item => item.versus.kit === 'dedicated').length, current.dedicatedKits);
assert.equal(roster.filter(item => item.versus.kit === 'exhibition').length, current.sharedExhibitionRows);
assert.equal(roster.filter(item => item.franchise === 'Hazbin Hotel').length, current.hazbinRows);
assert.equal(roster.filter(item => item.franchise === 'Helluva Boss').length, current.helluvaRows);
for (const atlas of new Set(roster.map(item => item.versus.sheet))) {
  assert(atlas.startsWith('/assets/sprites/') && !atlas.includes('..'), `Unexpected atlas path: ${atlas}`);
  assert((await fs.stat(path.join(repo, 'public', atlas.slice(1)))).isFile(), `Missing roster atlas: ${atlas}`);
}
const kitNames = { dedicated: 'Individuel', exhibition: 'Exhibition' };
const accessHeaders = ['Entrée ou règle', 'Valeur', 'Détail ou source'];
const accessRows = current.entryPoints.map(item => [item.area, item.destination, item.source]);
accessRows.push(
  ['Sélection libre', current.selection.freeMatch.join(' → '), 'Versus, duel local et entraînement'],
  ['Chroniques et parcours', current.selection.scenarios, 'src/standalone/InfernalVersus.tsx'],
  ['Menu animé', current.selection.art, 'src/standalone/marquee.css'],
  ['Progression', current.standaloneStorageKey, 'Sauvegarde locale liée à l’origine du site'],
  ['Profils individuels', current.dedicatedKits, current.rendering.kitKinds.dedicated],
  ['Kit commun', current.sharedExhibitionRows, current.rendering.kitKinds.exhibition],
  ['Arènes', current.stages, 'Nombre enregistré avant filtres et déblocages'],
  ['Chroniques individuelles', current.personalRoutes, 'Parcours écrits par personnage'],
  ['Apparences de réserve', current.additionalStaticWardrobeChoices, current.rendering.wardrobe],
  ['Travis', current.rendering.duplicatePerson, 'Deux entrées de sélection'],
  ['En attente', current.rendering.unavailable.id, current.rendering.unavailable.reason],
  ['Vérification visuelle', current.validation.visualReview, 'Comparaison aux références'],
);
const rosterHeaders = ['ID', 'Personnage', 'Univers', 'Kit', 'Atlas', 'Rangée (base 0)', 'Référence catalogue'];
const rosterRows = roster.map(item => [item.id, item.name, item.franchise, kitNames[item.versus.kit], item.versus.sheet, item.versus.row, item.reference]);
const sourcePaths = [...handoffPaths, planPath, ...(publication ? [publicationPath] : []), ...(await fs.stat(path.join(repo, qaStatePath)).catch(() => null) ? [qaStatePath] : []), ...(qaState.sourceReports ?? [])];
for (const file of [...new Set(sourcePaths)]) {
  const data = sourceSnapshots.get(path.resolve(repo, file)) ?? await fs.readFile(path.join(repo, file));
  sourceFiles.push({ path: file, sha256: sha(data), bytes: data.length });
}
const imageFiles = [];
for (const asset of assets) {
  assert.equal(asset.pixelExactExport, true, `Lossless evidence missing: ${asset.id}`);
  assert.equal(asset.fidelityOneToOneCertified, false, `Do not claim certified artistic fidelity: ${asset.id}`);
  for (const [file, expected] of [[asset.master, asset.masterSha256], [asset.export, asset.exportSha256]]) {
    assert(!path.isAbsolute(file) && !file.includes('..'), 'Repository-relative deliverable path required.');
    const data = await fs.readFile(path.join(repo, file));
    assert.equal(sha(data), expected, `Master or export changed: ${file}`);
    imageFiles.push({ path: file, sha256: expected, bytes: data.length });
  }
  if (asset.thumb) {
    const data = await fs.readFile(path.join(repo, asset.thumb));
    asset.thumbnailSha256 = sha(data);
    imageFiles.push({ path: asset.thumb, sha256: sha(data), bytes: data.length });
  }
}
const totalImages = assets.reduce((count, asset) => count + 2 + Number(Boolean(asset.thumb)), 0);
assert.equal(imageFiles.length, totalImages);
const category = asset => ({ character_base: 'Personnage', costume_base: 'Costume', stage_scenery: 'Décor' })[asset.kind];
for (const asset of assets) assert(category(asset), `Unknown asset kind: ${asset.id}`);
const continuity = asset => {
  if (!asset.continuity && asset.sourceWorkTitle === 'HELLUVA SHORTS 2: MISSION: ANTARCTICA (2024)') return 'Court Mission: Antarctica (2024)';
  assert.equal(typeof asset.continuity, 'string', `Continuity or identified short required: ${asset.id}`);
  return ({ season_1: 'Saison 1', season_2: 'Saison 2', pilot_legacy: 'Pilote historique', short: 'Court officiel', standalone_short: 'Court officiel', mission_antarctica_short: 'Court Mission: Antarctica' })[asset.continuity] ?? asset.continuity;
};
const references = asset => asset.references ?? [];
const sourceText = asset => [asset.reference, ...references(asset).map(ref => [
  ref.title ?? ref.episode ?? ref.kind,
  ref.visualUsed === false ? 'Identification de la source ; non utilisée visuellement.' : null,
  ref.kind === 'secondary_episode_frame' ? 'Cadre de l’épisode réhébergé par une source secondaire.' : null,
  ref.method,
  ref.url,
].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n');
const headers = ['ID du dessin', 'Livraison', 'Type', 'Série et continuité', 'Pixels natifs', 'Fichiers image', 'Nouvelle base', 'WebP exact', 'Intégré', 'Jeu contrôlé', '1:1 certifié', 'Sources et provenance', 'Limites relevées à la génération', 'Master PNG', 'Export WebP', 'Miniature', 'Empreintes SHA256', 'Lot de production'];
const rows = assets.map(asset => [
  asset.id, asset.name, category(asset), `${asset.franchise}\n${continuity(asset)}\nFiltre spoilers : ${asset.spoilerScope}`,
  asset.dimensions.join(' × '), 2 + Number(Boolean(asset.thumb)), Number(Boolean(asset.addsStandaloneBase)),
  'Oui', integrated.has(asset.id) ? 'Oui' : 'En attente', checkedInGame.has(asset.id) ? 'Oui' : 'En attente', 'Non',
  sourceText(asset), (asset.fidelityNotes ?? asset.limits ?? []).join('\n\n'), asset.master, asset.export, asset.thumb ?? 'Sans miniature',
  `PNG : ${asset.masterSha256}\nWebP : ${asset.exportSha256}${asset.thumb ? '\nMiniature : ' + asset.thumbnailSha256 : ''}`,
  asset.batchId === batches[0] ? 'Premier lot' : 'Continuation B',
]);
const first = 6, last = first + assets.length - 1;
const categoryCounts = ['character_base', 'costume_base', 'stage_scenery'].map(kind => assets.filter(asset => asset.kind === kind).length);
const baseCount = assets.filter(asset => asset.addsStandaloneBase).length;
if (publication) {
  assert.equal(assets.length, publication.counts.distinctDrawings);
  assert.equal(totalImages, publication.counts.deliveredImageFiles);
  assert.equal(baseCount, publication.counts.newStandaloneBases);
  assert.equal(categoryCounts[1], publication.counts.newStaticCostumes);
  assert.equal(categoryCounts[2], publication.counts.newStages);
  assert.equal(current.fighters, publication.cumulativeCounts.activeFighters);
  assert.equal(current.stages, publication.cumulativeCounts.activeStages);
  assert.equal(current.additionalStaticWardrobeChoices, publication.cumulativeCounts.additionalStaticWardrobeChoices);
}
const expected = [assets.length, ...categoryCounts, totalImages, baseCount, assets.length, integrated.size, checkedInGame.size, 0, oldAssets.length, newAssets.length];
const summaryScopes = [
  'Un master retenu par dessin. Les essais remplacés ne sont pas ajoutés au total.',
  'Silhouettes entières statiques des deux lots ; chaque identité figure dans le détail.',
  'Tenues et formes documentées des deux lots. Une variante ne crée pas une nouvelle identité.',
  'Fonds statiques des deux lots. Les adaptations de caméra et de sol restent explicites.',
  `${assets.length} PNG natifs, ${assets.length} exports WebP sans perte et ${totalImages - assets.length * 2} miniatures de décor.`,
  'Premières silhouettes complètes selon les handoffs. Les costumes ne sont pas des nouvelles bases.',
  'Égalité des pixels RGBA contrôlée dans les handoffs ; empreintes des fichiers revérifiées ici.',
  qaState.runtimeSummary,
  qaState.browserSummary,
  'Les dessins comprennent des adaptations de pose, de cadrage ou des zones reconstruites.',
  'Les quinze livraisons précédentes du 14 décembre sont reprises sans les compter deux fois.',
  'Nouvelles livraisons acceptées de la continuation B, distinctes du premier lot.',
];
const verifyCounts = book => assert.deepEqual(book.worksheets.getItem(names[0]).getRange('B6:B17').values.flat(), expected);
const verifyDetails = book => {
  const actual = book.worksheets.getItem(names[1]).getRange(`A5:R${last}`).values;
  for (const [row, values] of [headers, ...rows].entries()) for (const [column, value] of values.entries()) {
    assert.equal(actual[row][column], value, `${names[1]} row ${row + 5}, column ${column + 1}`);
  }
  for (const [sheet, columns, matrix] of [[names[2], 'C', [accessHeaders, ...accessRows]], [names[3], 'G', [rosterHeaders, ...rosterRows]]]) {
    assert.deepEqual(book.worksheets.getItem(sheet).getRange(`A5:${columns}${matrix.length + 4}`).values, matrix, `${sheet}: every exported row must match the runtime register.`);
  }
};
const views = [
  { label: 'summary', sheetName: names[0], range: 'A1:C20', final: true },
  { label: 'context', sheetName: names[0], range: 'A22:C33', final: true },
  { label: 'deliveries', sheetName: names[1], range: 'A1:E8', final: true },
  { label: 'sources-limits', sheetName: names[1], range: 'L5:M7', final: false },
  ...Array.from({ length: Math.ceil(assets.length / 4) }, (_, index) => ({ label: `identity-${index}`, sheetName: names[1], range: `A${6 + index * 4}:K${Math.min(last, 9 + index * 4)}`, final: false })),
  { label: 'new-stage-limits', sheetName: names[1], range: `L${Math.max(first, last - 2)}:M${last}`, final: true },
  { label: 'access-top', sheetName: names[2], range: 'A1:C12', final: true },
  { label: 'access-bottom', sheetName: names[2], range: `A13:C${accessRows.length + 5}`, final: false },
  { label: 'roster-top', sheetName: names[3], range: 'A1:G13', final: true },
  { label: 'roster-middle', sheetName: names[3], range: `A${5 + Math.floor(rosterRows.length / 2)}:G${15 + Math.floor(rosterRows.length / 2)}`, final: false },
  { label: 'roster-bottom', sheetName: names[3], range: `A${rosterRows.length - 4}:G${rosterRows.length + 5}`, final: false },
];
await fs.mkdir(path.join(outputDir, 'previews'), { recursive: true });
if (mode === '--render-final') {
  const book = await SpreadsheetFile.importXlsx(await FileBlob.load(delivered));
  verifyCounts(book); verifyDetails(book);
  const report = { status: 'passed_values_and_rendered', outputSha256: sha(await fs.readFile(delivered)),
    finalCellValuesMatch: true,
    visualReview: 'Required separately in workbook-visual-review.json.',
    renderComparison: 'The immutable V17 Normal style is Carlito 11; donor Normal is Arial 11. Explicit annex fonts remain Arial. The final package retains historical column metric calibration, so matching cell widths in Excel character units can produce different raster widths and wrapping.',
    nativeHyperlinkAppearance: 'Native fixed hyperlinks are packaged after the donor preview. The final import renders the corresponding source cells underlined.',
    historicalNormalStyleChanged: false, views: [] };
  const pngDimensions = data => { const buffer = Buffer.from(data); return [buffer.readUInt32BE(16), buffer.readUInt32BE(20)]; };
  for (const view of views) {
    const image = new Uint8Array(await (await book.render({ sheetName: view.sheetName, range: view.range, scale: 1, format: 'png' })).arrayBuffer());
    const previous = await fs.readFile(path.join(outputDir, 'previews', view.label + '.png'));
    await fs.writeFile(path.join(outputDir, 'previews', 'final-' + view.label + '.png'), image);
    await fs.writeFile(path.join(here, 'workbook-previews', 'final-' + view.label + '.png'), image);
    report.views.push({ ...view, final: true, pngByteIdentical: Buffer.from(image).equals(previous), donorDimensions: pngDimensions(previous), finalDimensions: pngDimensions(image), sha256: sha(image) });
  }
  await fs.writeFile(path.join(here, 'workbook-final-render-check.json'), json(report));
  console.log(json({ status: report.status, views: report.views.length }));
  process.exit(0);
}

const book = Workbook.create();
const palette = { ink: '#292332', burgundy: '#54233F', muted: '#665C68', gold: '#B38839', pale: '#F8F3F6', link: '#0563C1' };
const letter = index => String.fromCharCode(65 + index);
function makeSheet(name, title, subtitle, widths, height, headingColumns = widths.length) {
  const sheet = book.worksheets.add(name), endColumn = letter(widths.length - 1), heading = letter(headingColumns - 1);
  sheet.showGridLines = false;
  sheet.getRange(`A1:${endColumn}${height}`).format.font = { name: 'Arial', size: 11, color: palette.ink };
  widths.forEach((width, index) => { sheet.getRange(`${letter(index)}1:${letter(index)}${height}`).format.columnWidth = width; });
  sheet.getRange('A1').format.rowHeight = 12;
  sheet.getRange(`A2:${heading}2`).merge(); sheet.getRange('A2').values = [[title]];
  sheet.getRange(`A2:${heading}2`).format = { rowHeight: 31, font: { name: 'Arial', size: 16, bold: true, color: palette.burgundy } };
  sheet.getRange(`A3:${heading}3`).format = { rowHeight: 6, borders: { bottom: { style: 'thin', color: palette.gold } } };
  sheet.getRange(`A4:${heading}4`).merge(); sheet.getRange('A4').values = [[subtitle]];
  sheet.getRange(`A4:${heading}4`).format = { rowHeight: 36, wrapText: true, font: { name: 'Arial', size: 11, italic: true, color: palette.muted } };
  return sheet;
}
function table(sheet, start, columns, data, widths, name) {
  const end = start + data.length, right = letter(columns.length - 1);
  sheet.getRange(`A${start}:${right}${end}`).values = [columns, ...data];
  const native = sheet.tables.add(`A${start}:${right}${end}`, true, name);
  native.style = 'TableStyleLight1'; native.showFilterButton = true;
  sheet.getRange(`A${start}:${right}${start}`).format = { fill: palette.burgundy, font: { name: 'Arial', size: 11, bold: true, color: '#FFFFFF' }, horizontalAlignment: 'center', verticalAlignment: 'center', rowHeight: 34, wrapText: true };
  sheet.getRange(`A${start + 1}:${right}${end}`).format.wrapText = true;
  sheet.getRange(`A${start + 1}:${right}${end}`).format.verticalAlignment = 'center';
  data.forEach((row, index) => {
    const lines = Math.max(...row.map((value, col) => String(value ?? '').split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / widths[col])), 0)));
    const height = Math.max(39, 14 * lines + 12);
    assert(height <= 409, `${name}: row ${index + 1} needs ${height} pt; widen before export.`);
    const range = sheet.getRange(`A${start + index + 1}:${right}${start + index + 1}`);
    range.format.rowHeight = height;
    if (index % 2 === 0) range.format.fill = palette.pale;
  });
  return native;
}
const summaryWidths = [37, 17, 103];
const summary = makeSheet(names[0], 'Infernal Versus — productions du 14 décembre 2026', `Annexe à la bible V17. ${assets.length} dessins statiques : premier lot de 15 et continuation B de ${newAssets.length}.`, summaryWidths, 34);
const detailWidths = [38, 42, 18, 30, 18, 14, 14, 14, 16, 16, 16, 120, 120, 66, 66, 66, 79, 24];
const details = makeSheet(names[1], 'Livraisons — personnages, costumes et décors', 'Une ligne par dessin retenu. Sources et limites à droite ; colonnes d’identité figées.', detailWidths, last, 5);
table(details, 5, headers, rows, detailWidths, 'Livraisons20261214B');
details.freezePanes.freezeRows(5); details.freezePanes.freezeColumns(3);
details.getRange(`E6:K${last}`).format.horizontalAlignment = 'center';
details.getRange(`L6:L${last}`).format.font = { name: 'Arial', size: 11, color: palette.link };
details.getRange(`N6:P${last}`).format.font = { name: 'Arial', size: 11, color: palette.link };
details.getRange(`F6:G${last}`).setNumberFormat('0');
const accessWidths = [28, 70, 84];
const access = makeSheet(names[2], 'Accès et sélection dans le jeu', `État du plan au ${current.date}. Tables du générateur COMBAT reprises sans remplacer les 72 feuilles historiques.`, accessWidths, accessRows.length + 5);
table(access, 5, accessHeaders, accessRows, accessWidths, 'VersusEntryFlow');
access.freezePanes.freezeRows(5);
accessRows.forEach((row, index) => {
  if (typeof row[1] === 'number') access.getRange(`B${index + 6}`).format.horizontalAlignment = 'center';
});
const rosterWidths = [35, 34, 19, 24, 70, 18, 65];
const rosterSheet = makeSheet(names[3], 'Roster en combat', `${current.fighters} entrées sélectionnables : ${current.dedicatedKits} profils individuels et ${current.sharedExhibitionRows} profils d’exhibition. Source : extension-plan.json.`, rosterWidths, rosterRows.length + 5);
table(rosterSheet, 5, rosterHeaders, rosterRows, rosterWidths, 'VersusAtlasRows');
rosterSheet.freezePanes.freezeRows(5); rosterSheet.freezePanes.freezeColumns(2);
rosterSheet.getRange(`F6:F${rosterRows.length + 5}`).setNumberFormat('0');
rosterSheet.getRange(`F6:F${rosterRows.length + 5}`).format.horizontalAlignment = 'center';
const indicatorLabels = ['Dessins retenus', 'Personnages complets', 'Costumes', 'Décors', 'Fichiers image livrés', 'Premières bases complètes', 'Exports WebP exacts', 'Dessins intégrés', 'Dessins contrôlés en jeu', 'Fidélité 1:1 certifiée', 'Premier lot', 'Continuation B'];
table(summary, 5, ['Indicateur', 'Quantité', 'Portée et preuve'], indicatorLabels.map((label, index) => [label, null, summaryScopes[index]]), summaryWidths, 'Synthese20261214B');
const area = column => `'${names[1]}'!$${column}$${first}:$${column}$${last}`;
const formulas = [
  `=COUNTIF(${area('A')},"<>")`,
  ...['Personnage', 'Costume', 'Décor'].map(kind => `=COUNTIFS(${area('A')},"<>",${area('C')},"${kind}")`),
  `=SUM(${area('F')})`, `=SUM(${area('G')})`,
  ...['H', 'I', 'J', 'K'].map(column => `=COUNTIFS(${area('A')},"<>",${area(column)},"Oui")`),
  ...['Premier lot', 'Continuation B'].map(batch => `=COUNTIFS(${area('A')},"<>",${area('R')},"${batch}")`),
];
summary.getRange('B6:B17').formulas = formulas.map(formula => [formula]);
summary.getRange('B6:B17').setNumberFormat('0');
summary.getRange('B6:B17').format.font = { name: 'Arial', size: 11, bold: true, color: palette.ink };
summary.getRange('B6:B17').format.horizontalAlignment = 'center';
summary.getRange('A19:C19').merge(); summary.getRange('A19').values = [['Ces productions ajoutent des dessins statiques. Elles ne constituent pas de nouveaux cycles animés ou kits de combat.']];
summary.getRange('A19:C19').format = { rowHeight: 32, wrapText: true, font: { name: 'Arial', size: 11, bold: true, color: palette.burgundy } };
summary.getRange('A20:C20').merge(); summary.getRange('A20').values = [['Sources, limites, continuité et fichiers sont documentés pour chaque ligne dans la feuille Livraisons.']];
summary.getRange('A20:C20').format = { rowHeight: 34, wrapText: true, font: { name: 'Arial', size: 11, color: palette.muted } };
summary.getRange('A22:C22').merge(); summary.getRange('A22').values = [['État de validation et conservation de l’historique']];
summary.getRange('A22:C22').format = { rowHeight: 31, fill: palette.burgundy, font: { name: 'Arial', size: 12, bold: true, color: '#FFFFFF' } };
const context = [
  ['Référence historique', 'V17', '72 feuilles et 81 tableaux conservés. Quatre feuilles ajoutées : synthèse, livraisons, accès et roster.'],
  ['Date des lots', '2026-12-14', 'Premier lot et continuation B rapprochés sur des IDs et masters distincts. Les essais remplacés restent exclus.'],
  ['État de l’intégration', qaState.statusLabel ?? (qaState.status === 'awaiting_browser_review' ? 'En attente' : 'Documenté'), qaState.runtimeSummary],
  ['Contrôle navigateur', checkedInGame.size + ' / ' + assets.length, qaState.browserSummary],
  ['Validation technique', 'Voir preuve', qaState.technicalSummary],
  ['Fidélité artistique', 'Non certifiée', 'Les captures partielles, les aperçus officiels et les sources secondaires ne donnent pas un modèle complet de chaque élément.'],
  ['Continuité et spoilers', 'Par dessin', 'Le pilote reste pilot_legacy. Les courts sont nommés séparément ; le filtre de spoilers ne les attribue pas à une saison.'],
  ['Manquants restants', 'Périmètre', qaState.coverageSummary ?? 'Le bilan global reste celui du registre du coordinateur. Le fond intérieur du dirigeable ne clôt pas le boss de machine demandé.'],
  ['Base immuable', '77fc3a5', 'docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx ; SHA256 d7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff.'],
  ['Vérification du classeur', 'Artifact Tool', 'Formules recalculées, entrée modifiée puis restaurée, export réimporté et vues représentatives rendues. Aucun lancement natif de Microsoft Excel.'],
  ['Preuves détaillées', 'Registres du lot', handoffPaths.concat(qaState.sourceReports ?? []).join('\n')],
];
summary.getRange('A23:C33').values = context;
summary.getRange('A23:C33').format.wrapText = true;
summary.getRange('A23:C33').format.verticalAlignment = 'center';
context.forEach((row, index) => {
  const lines = Math.max(...row.map((value, column) => String(value).split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / summaryWidths[column])), 0)));
  assert(lines * 14 + 12 <= 409, `Context row ${index + 23} exceeds Excel row height.`);
  summary.getRange(`A${23 + index}:C${23 + index}`).format.rowHeight = Math.max(42, lines * 14 + 12);
  if (index % 2 === 0) summary.getRange(`A${23 + index}:C${23 + index}`).format.fill = palette.pale;
});
summary.freezePanes.freezeRows(5);
book.recalculate(); verifyCounts(book); verifyDetails(book);

// Test a missing record and an editable driver, then restore exact original values.
details.getRange('A6').values = [[null]]; book.recalculate();
assert.equal(summary.getRange('B6').values[0][0], assets.length - 1);
assert.equal(summary.getRange('B7').values[0][0], categoryCounts[0] - 1);
details.getRange('A6').values = [[rows[0][0]]];
details.getRange('G6').values = [[0]]; book.recalculate();
assert.equal(summary.getRange('B11').values[0][0], baseCount - Number(Boolean(assets[0].addsStandaloneBase)));
details.getRange('G6').values = [[rows[0][6]]];
const originalBrowserState = rows[0][9];
details.getRange('J6').values = [[originalBrowserState === 'Oui' ? 'En attente' : 'Oui']]; book.recalculate();
assert.equal(summary.getRange('B14').values[0][0], checkedInGame.size + (originalBrowserState === 'Oui' ? -1 : 1));
details.getRange('J6').values = [[originalBrowserState]]; book.recalculate(); verifyCounts(book); verifyDetails(book);
const inspection = await book.inspect({ kind: 'region', sheetId: names[0], range: 'A5:C17', maxChars: 5000, tableMaxRows: 13, tableMaxCols: 3 });
await fs.writeFile(path.join(workDir, 'annex-inspection.ndjson'), inspection.ndjson);
const errorScan = await book.inspect({ kind: 'match', searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!', options: { useRegex: true, maxResults: 300 }, summary: 'Final annex formula error scan' });
await fs.writeFile(path.join(workDir, 'annex-formula-error-scan.ndjson'), errorScan.ndjson);
const additions = path.join(workDir, 'additions-20261214-b.xlsx');
await (await SpreadsheetFile.exportXlsx(book)).save(additions);
const python = process.env.CODEX_PRIMARY_RUNTIME_PYTHON;
const fontScript = opt('--font-script', '/home/agent/.codex/skills/builtins/spreadsheets/container_tools/set_default_font.py');
// The role formatter normalizes the order of local print names on its second pass.
for (let pass = 0; pass < 2; pass++) {
  const fontResult = spawnSync(python, [fontScript, additions, '--font', 'Arial', '--middle', '--print-output', names[0], '--print-input', names[1], '--print-output', names[2], '--print-input', names[3]], { encoding: 'utf8' });
  assert.equal(fontResult.status, 0, fontResult.stderr || fontResult.stdout);
}
const imported = await SpreadsheetFile.importXlsx(await FileBlob.load(additions));
verifyCounts(imported); verifyDetails(imported);
for (const view of views) {
  const image = await imported.render({ sheetName: view.sheetName, range: view.range, scale: 1, format: 'png' });
  await fs.writeFile(path.join(outputDir, 'previews', view.label + '.png'), new Uint8Array(await image.arrayBuffer()));
}
const links = { 'xl/worksheets/sheet1.xml': [{ cell: 'B31', target: 'https://github.com/darknigthmare/hellbound-hotel-manager/blob/77fc3a5925511e3bfafe19cf61b7157ad94bce7c/docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx' }], 'xl/worksheets/sheet2.xml': [] };
assets.forEach((asset, index) => {
  const row = first + index;
  const primary = references(asset).find(ref => ref.url)?.url;
  if (primary) links['xl/worksheets/sheet2.xml'].push({ cell: `L${row}`, target: primary });
  for (const [column, file] of [['N', asset.master], ['O', asset.export], ['P', asset.thumb]]) {
    if (file) links['xl/worksheets/sheet2.xml'].push({ cell: `${column}${row}`, target: '../../../' + file });
  }
});
const linkFile = path.join(workDir, 'hyperlinks.json'); await fs.writeFile(linkFile, json(links));
for (const argv of [
  [path.join(here, 'add-fixed-hyperlinks.py'), additions, linkFile],
  [path.join(here, 'append-workbook.py'), baselinePath, additions, output, path.join(workDir, 'packaging-report.json'), '72', names[0], 'rContinuation20261214B'],
]) {
  const result = spawnSync(python, argv, { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}
const calculationResult = spawnSync(python, [fontScript, output, '--calculation-only'], { encoding: 'utf8' });
assert.equal(calculationResult.status, 0, calculationResult.stderr || calculationResult.stdout);
const packaging = await readJson(path.join(workDir, 'packaging-report.json'));
assert.equal(packaging.finalSheetCount, 76);
assert.equal(packaging.preservedWorksheetXmlParts, 72);
assert.equal(packaging.preservedTableXmlParts, 81);
assert.deepEqual(packaging.originalPartsChangedUnexpectedly, []);
const report = {
  date: '2026-12-14', status: 'passed', mode, baselineCommit: '77fc3a5925511e3bfafe19cf61b7157ad94bce7c',
  output: path.relative(repo, delivered), outputSha256: sha(await fs.readFile(output)), outputBytes: (await fs.stat(output)).size,
  baselineSha256, addedSheets: names, expectedCounts: expected, rows: assets.length, oldLotRows: oldAssets.length, newLotRows: newAssets.length, newTables: 4,
  runtimeTableRows: { access: accessRows.length, roster: rosterRows.length },
  rosterAtlasFilesExist: true,
  publicationReconciliation: publication ? 'passed_accepted_ids_image_counts_base_costume_stage_counts_and_runtime_totals' : 'awaiting_publication_register',
  cumulativeCounts: publication?.cumulativeCounts ?? null,
  fixedHyperlinkCount: Object.values(links).reduce((sum, records) => sum + records.length, 0),
  recalculation: 'Artifact Tool', inputChangeCheck: 'passed_missing_id_base_delta_browser_flag_restore',
  additionsExportReimportCheck: `passed_${(assets.length + 1) * headers.length + (accessRows.length + 1) * 3 + (rosterRows.length + 1) * 7}_cells_and_${expected.length}_formula_values`,
  nativeExcelRecalculation: 'not_run', qaState, sourceFiles, imageFiles, packaging, renderedViews: views,
};
await fs.writeFile(path.join(outputDir, 'workbook-qa.json'), json(report));
const skillTools = path.dirname(fontScript);
const savedChecks = {};
const checkCommands = [
  ['style', path.join(skillTools, 'check_style.py'), additions, '--font', 'Arial', '--middle', '--body-size', '11', '--decision-range', `${names[0]}!A6:B17`, '--print-output', names[0], '--print-input', names[1], '--print-output', names[2], '--print-input', names[3]],
  ['formulas', path.join(skillTools, 'check_formulas.py'), output, '--scope', `${names[0]}!A1:C34`, '--scope', `${names[1]}!A1:R${last}`, '--scope', `${names[2]}!A1:C${accessRows.length + 5}`, '--scope', `${names[3]}!A1:G${rosterRows.length + 5}`],
  ['worksheetOrder', path.join(skillTools, 'check_worksheet_order.py'), output],
  ['package', path.join(here, 'check-workbook.py'), baselinePath, output, path.join(outputDir, 'workbook-qa.json'), path.join(outputDir, 'workbook-ooxml-check.json')],
];
for (const [label, ...argv] of checkCommands) {
  const result = spawnSync(python, argv, { encoding: 'utf8' });
  assert.equal(result.status, 0, `${label}: ${result.stderr || result.stdout}`);
  savedChecks[label] = { status: 'passed', output: result.stdout.trim() };
}
report.savedChecks = savedChecks;
for (const source of sourceFiles) assert.equal(sha(await fs.readFile(path.join(repo, source.path))), source.sha256, `Source changed during construction: ${source.path}`);
await fs.writeFile(path.join(outputDir, 'workbook-qa.json'), json(report));
await fs.writeFile(path.join(outputDir, 'workbook-saved-checks.json'), json(savedChecks));
if (mode === '--final') {
  assert.notEqual(qaState.status, 'awaiting_browser_review', 'Wait for the coordinator final QA state before final delivery.');
  await fs.copyFile(output, delivered);
  await fs.writeFile(path.join(here, 'workbook-qa.json'), json(report));
  await fs.writeFile(path.join(here, 'workbook-input.json'), json({ date: '2026-12-14', sourceFiles, qaState, assets }));
  for (const file of ['workbook-ooxml-check.json', 'workbook-saved-checks.json']) await fs.copyFile(path.join(outputDir, file), path.join(here, file));
  for (const view of views) await fs.copyFile(path.join(outputDir, 'previews', view.label + '.png'), path.join(here, 'workbook-previews', view.label + '.png'));
}
console.log(json({ status: 'workbook_prepared', mode, path: mode === '--final' ? delivered : output, outputSha256: report.outputSha256, bytes: report.outputBytes, counts: expected }));
