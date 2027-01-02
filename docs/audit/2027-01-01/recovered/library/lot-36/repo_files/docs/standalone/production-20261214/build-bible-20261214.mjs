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
const workDir = path.resolve(opt('--work-dir', '/tmp/iv-bible-9f9df52fc08f'));
const baselinePath = path.resolve(opt('--baseline', path.join(workDir, 'INFERNAL_VERSUS_BIBLE_V17.xlsx')));
const outputDir = path.resolve(opt('--output-dir', path.join(repo, '..', 'outputs/infernal-bible-20261214')));
const baselineSha256 = 'd7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff';
const sha = data => createHash('sha256').update(data).digest('hex');
const json = data => JSON.stringify(data, null, 2) + '\n';
const readJson = async file => JSON.parse(await fs.readFile(file, 'utf8'));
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
const names = ['Lot 2026-12-14', 'Livraisons 2026-12-14'];
const filename = 'INFERNAL_VERSUS_BIBLE_2026-12-14.xlsx';
const output = path.join(outputDir, filename);
const delivered = path.join(here, filename);
const qaState = await readJson(path.join(here, 'workbook-qa-state.json'));
const integrated = new Set(qaState.integratedIds);
const checkedInGame = new Set(qaState.inGameCheckedIds);
const handoffPaths = ['characters', 'costumes', 'stages'].map(type => `production/continuation-20261214/${type}/handoff.json`);
const handoffs = await Promise.all(handoffPaths.map(file => readJson(path.join(repo, file))));
const assets = handoffs.flatMap(handoff => handoff.assets);
assert.equal(assets.length, 15, 'This dated edition covers exactly the fifteen accepted drawings.');
assert.equal(new Set(assets.map(asset => asset.id)).size, 15);
assert.equal(new Set(assets.map(asset => asset.masterSha256)).size, 15, 'Do not count duplicate masters.');
const sourceFiles = [];
for (const file of [...handoffPaths, 'docs/standalone/production-20261214/workbook-qa-state.json', ...(qaState.sourceReports ?? [])]) {
  const data = await fs.readFile(path.join(repo, file));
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
assert.equal(imageFiles.length, 34);
const category = asset => ({ character_base: 'Personnage', costume_base: 'Costume', stage_scenery: 'Décor' })[asset.kind];
const continuity = asset => asset.continuity === 'season_1' ? 'Saison 1' : asset.continuity === 'season_2' ? 'Saison 2' : 'Court Mission: Antarctica';
const references = asset => asset.references ?? [];
const sourceText = asset => [asset.reference, ...references(asset).map(ref => [
  ref.title ?? ref.episode ?? ref.kind,
  ref.visualUsed === false ? 'Identification de la source ; non utilisée visuellement.' : null,
  ref.kind === 'secondary_episode_frame' ? 'Cadre de l’épisode réhébergé par une source secondaire.' : null,
  ref.method,
  ref.url,
].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n');
const headers = ['ID du dessin', 'Livraison', 'Type', 'Série et continuité', 'Pixels natifs', 'Fichiers image', 'Nouvelle base', 'WebP exact', 'Intégré', 'Jeu contrôlé', '1:1 certifié', 'Sources et provenance', 'Limites relevées à la génération', 'Master PNG', 'Export WebP', 'Miniature', 'Empreintes SHA256'];
const rows = assets.map(asset => [
  asset.id, asset.name, category(asset), `${asset.franchise}\n${continuity(asset)}\nFiltre spoilers : ${asset.spoilerScope}`,
  asset.dimensions.join(' × '), 2 + Number(Boolean(asset.thumb)), Number(Boolean(asset.addsStandaloneBase)),
  'Oui', integrated.has(asset.id) ? 'Oui' : 'En attente', checkedInGame.has(asset.id) ? 'Oui' : 'En attente', 'Non',
  sourceText(asset), asset.fidelityNotes.join('\n\n'), asset.master, asset.export, asset.thumb ?? 'Sans miniature',
  `PNG : ${asset.masterSha256}\nWebP : ${asset.exportSha256}${asset.thumb ? '\nMiniature : ' + asset.thumbnailSha256 : ''}`,
]);
const first = 6, last = first + assets.length - 1;
const expected = [15, 6, 5, 4, 34, 6, 15, integrated.size, checkedInGame.size, 0];
const summaryScopes = [
  'Un master retenu par dessin. Les essais remplacés ne sont pas ajoutés au total.',
  'Kitty, Ethan, assistant de Velvette, Vikki, Better Than Blitzo Guy et guide touristique.',
  'Moxxie et Millie en Antarctique, Stolas chez Ozzie, Moxxie Karen et Blitzø chat.',
  'Chambre d’Alastor, salon de Valentino, plage de Lilith et toit de l’extermination.',
  'Quinze PNG natifs, quinze exports WebP sans perte et quatre miniatures de décor.',
  'Six premières silhouettes complètes. Les costumes ne créent pas de nouvelles identités.',
  'Égalité des pixels RGBA contrôlée dans les handoffs ; empreintes des fichiers revérifiées ici.',
  qaState.runtimeSummary,
  qaState.browserSummary,
  'Les quinze dessins comprennent des adaptations de pose, de cadrage ou des zones reconstruites.',
];
const verifyCounts = book => assert.deepEqual(book.worksheets.getItem(names[0]).getRange('B6:B15').values.flat(), expected);
const verifyDetails = book => {
  const actual = book.worksheets.getItem(names[1]).getRange(`A5:Q${last}`).values;
  for (const [row, values] of [headers, ...rows].entries()) for (const [column, value] of values.entries()) {
    assert.equal(actual[row][column], value, `${names[1]} row ${row + 5}, column ${column + 1}`);
  }
};
const views = [
  { label: 'summary', sheetName: names[0], range: 'A1:C18', final: true },
  { label: 'context', sheetName: names[0], range: 'A20:C31', final: false },
  { label: 'deliveries', sheetName: names[1], range: 'A1:E8', final: true },
  { label: 'sources-limits', sheetName: names[1], range: 'L5:M7', final: false },
];
await fs.mkdir(path.join(outputDir, 'previews'), { recursive: true });
if (mode === '--render-final') {
  const book = await SpreadsheetFile.importXlsx(await FileBlob.load(delivered));
  verifyCounts(book); verifyDetails(book);
  const report = { status: 'passed', outputSha256: sha(await fs.readFile(delivered)), views: [] };
  for (const view of views.filter(view => view.final)) {
    const image = new Uint8Array(await (await book.render({ sheetName: view.sheetName, range: view.range, scale: 1, format: 'png' })).arrayBuffer());
    const previous = await fs.readFile(path.join(outputDir, 'previews', view.label + '.png'));
    assert(Buffer.from(image).equals(previous), `Final package render changed: ${view.label}`);
    await fs.writeFile(path.join(outputDir, 'previews', 'final-' + view.label + '.png'), image);
    report.views.push({ ...view, pngByteIdentical: true, sha256: sha(image) });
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
const summary = makeSheet(names[0], 'Infernal Versus — lot du 14 décembre 2026', 'Annexe à la bible V17. Quinze dessins statiques documentés ; historique intégral conservé.', summaryWidths, 32);
const detailWidths = [34, 35, 18, 30, 18, 14, 14, 14, 16, 16, 16, 100, 110, 66, 66, 66, 79];
const details = makeSheet(names[1], 'Livraisons — personnages, costumes et décors', 'Une ligne par dessin retenu. Sources et limites à droite ; colonnes d’identité figées.', detailWidths, last, 5);
table(details, 5, headers, rows, detailWidths, 'Livraisons20261214');
details.freezePanes.freezeRows(5); details.freezePanes.freezeColumns(3);
details.getRange(`E6:K${last}`).format.horizontalAlignment = 'center';
details.getRange(`L6:L${last}`).format.font = { name: 'Arial', size: 11, color: palette.link };
details.getRange(`N6:P${last}`).format.font = { name: 'Arial', size: 11, color: palette.link };
details.getRange(`F6:G${last}`).setNumberFormat('0');
const indicatorLabels = ['Dessins retenus', 'Personnages complets', 'Costumes', 'Décors', 'Fichiers image livrés', 'Premières bases complètes', 'Exports WebP exacts', 'Dessins intégrés', 'Dessins contrôlés en jeu', 'Fidélité 1:1 certifiée'];
table(summary, 5, ['Indicateur', 'Quantité', 'Portée et preuve'], indicatorLabels.map((label, index) => [label, null, summaryScopes[index]]), summaryWidths, 'Synthese20261214');
const area = column => `'${names[1]}'!$${column}$${first}:$${column}$${last}`;
const formulas = [
  `=COUNTIF(${area('A')},"<>")`,
  ...['Personnage', 'Costume', 'Décor'].map(kind => `=COUNTIFS(${area('A')},"<>",${area('C')},"${kind}")`),
  `=SUM(${area('F')})`, `=SUM(${area('G')})`,
  ...['H', 'I', 'J', 'K'].map(column => `=COUNTIFS(${area('A')},"<>",${area(column)},"Oui")`),
];
summary.getRange('B6:B15').formulas = formulas.map(formula => [formula]);
summary.getRange('B6:B15').setNumberFormat('0');
summary.getRange('B6:B15').format.font = { name: 'Arial', size: 12, bold: true, color: palette.ink };
summary.getRange('B6:B15').format.horizontalAlignment = 'center';
summary.getRange('A17:C17').merge(); summary.getRange('A17').values = [['0 nouveau cycle animé · 0 nouveau kit de combat · 0 nouvelle identité inventée']];
summary.getRange('A17:C17').format = { rowHeight: 32, wrapText: true, font: { name: 'Arial', size: 11, bold: true, color: palette.burgundy } };
summary.getRange('A18:C18').merge(); summary.getRange('A18').values = [['Les images s’appuient sur les références consultées. La liste de droite détaille ce qui a été reconstruit.']];
summary.getRange('A18:C18').format = { rowHeight: 34, wrapText: true, font: { name: 'Arial', size: 11, color: palette.muted } };
summary.getRange('A20:C20').merge(); summary.getRange('A20').values = [['État de validation et conservation de l’historique']];
summary.getRange('A20:C20').format = { rowHeight: 31, fill: palette.burgundy, font: { name: 'Arial', size: 12, bold: true, color: '#FFFFFF' } };
const context = [
  ['Référence historique', 'V17', '72 feuilles et 81 tableaux conservés dans leur ordre et sans réécriture de leurs contenus XML.'],
  ['Date du lot', '2026-12-14', 'Nouveaux dessins créés pendant cette continuation. Les essais remplacés restent exclus des comptes.'],
  ['État de l’intégration', qaState.statusLabel ?? (qaState.status === 'awaiting_browser_review' ? 'En attente' : 'Documenté'), qaState.runtimeSummary],
  ['Contrôle navigateur', checkedInGame.size + ' / 15', qaState.browserSummary],
  ['Validation technique', 'Voir preuve', qaState.technicalSummary],
  ['Fidélité artistique', 'Non certifiée', 'Les captures partielles, les aperçus officiels et les sources secondaires ne donnent pas un modèle complet de chaque élément.'],
  ['Continuité et spoilers', 'Par dessin', 'Deux costumes proviennent d’un court : le filtre season_2 protège l’accès, sans attribuer ce court à une saison numérotée.'],
  ['Manquants restants', 'Périmètre', qaState.coverageSummary ?? 'La livraison de six premières bases réduit le déficit historique. Le bilan global est tenu dans le registre du coordinateur.'],
  ['Base immuable', '77fc3a5', 'docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx ; SHA256 d7e00ef9529d28e8df61ee78a043809418074f4478275c1a60069a5e91295bff.'],
  ['Vérification du classeur', 'Artifact Tool', 'Formules recalculées, entrée modifiée puis restaurée, export réimporté et vues représentatives rendues. Aucun lancement natif de Microsoft Excel.'],
  ['Preuves détaillées', 'Registres du lot', handoffPaths.concat(qaState.sourceReports ?? []).join('\n')],
];
summary.getRange('A21:C31').values = context;
summary.getRange('A21:C31').format.wrapText = true;
summary.getRange('A21:C31').format.verticalAlignment = 'center';
context.forEach((row, index) => {
  const lines = Math.max(...row.map((value, column) => String(value).split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / summaryWidths[column])), 0)));
  summary.getRange(`A${21 + index}:C${21 + index}`).format.rowHeight = Math.max(42, lines * 14 + 12);
  if (index % 2 === 0) summary.getRange(`A${21 + index}:C${21 + index}`).format.fill = palette.pale;
});
summary.freezePanes.freezeRows(5);
book.recalculate(); verifyCounts(book); verifyDetails(book);

// Test a missing record and an editable driver, then restore exact original values.
details.getRange('A6').values = [[null]]; book.recalculate();
assert.equal(summary.getRange('B6').values[0][0], 14);
assert.equal(summary.getRange('B7').values[0][0], 5);
details.getRange('A6').values = [[rows[0][0]]];
details.getRange('G6').values = [[0]]; book.recalculate();
assert.equal(summary.getRange('B11').values[0][0], 5);
details.getRange('G6').values = [[1]];
const originalBrowserState = rows[0][9];
details.getRange('J6').values = [[originalBrowserState === 'Oui' ? 'En attente' : 'Oui']]; book.recalculate();
assert.equal(summary.getRange('B14').values[0][0], checkedInGame.size + (originalBrowserState === 'Oui' ? -1 : 1));
details.getRange('J6').values = [[originalBrowserState]]; book.recalculate(); verifyCounts(book); verifyDetails(book);
for (const view of views) {
  const image = await book.render({ sheetName: view.sheetName, range: view.range, scale: 1, format: 'png' });
  await fs.writeFile(path.join(outputDir, 'previews', view.label + '.png'), new Uint8Array(await image.arrayBuffer()));
}
const additions = path.join(workDir, 'additions-20261214.xlsx');
await (await SpreadsheetFile.exportXlsx(book)).save(additions);
const python = process.env.CODEX_PRIMARY_RUNTIME_PYTHON;
const fontScript = opt('--font-script', '/home/agent/.codex/skills/builtins/spreadsheets/container_tools/set_default_font.py');
const fontResult = spawnSync(python, [fontScript, additions, '--font', 'Arial'], { encoding: 'utf8' });
assert.equal(fontResult.status, 0, fontResult.stderr || fontResult.stdout);
const imported = await SpreadsheetFile.importXlsx(await FileBlob.load(additions));
verifyCounts(imported); verifyDetails(imported);
const links = { 'xl/worksheets/sheet1.xml': [{ cell: 'B29', target: 'https://github.com/darknigthmare/hellbound-hotel-manager/blob/77fc3a5925511e3bfafe19cf61b7157ad94bce7c/docs/standalone/INFERNAL_VERSUS_BIBLE_V17.xlsx' }], 'xl/worksheets/sheet2.xml': [] };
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
  [path.join(here, 'append-workbook.py'), baselinePath, additions, output, path.join(workDir, 'packaging-report.json'), '72', names[0], 'rContinuation20261214'],
]) {
  const result = spawnSync(python, argv, { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
}
const packaging = await readJson(path.join(workDir, 'packaging-report.json'));
assert.equal(packaging.finalSheetCount, 74);
assert.equal(packaging.preservedWorksheetXmlParts, 72);
assert.equal(packaging.preservedTableXmlParts, 81);
assert.deepEqual(packaging.originalPartsChangedUnexpectedly, []);
const report = {
  date: '2026-12-14', status: 'passed', mode, baselineCommit: '77fc3a5925511e3bfafe19cf61b7157ad94bce7c',
  output: path.relative(repo, delivered), outputSha256: sha(await fs.readFile(output)), outputBytes: (await fs.stat(output)).size,
  baselineSha256, addedSheets: names, expectedCounts: expected, rows: 15, newTables: 2,
  recalculation: 'Artifact Tool', inputChangeCheck: 'passed_missing_id_base_delta_browser_flag_restore',
  additionsExportReimportCheck: 'passed_272_cells_and_10_formula_values',
  nativeExcelRecalculation: 'not_run', qaState, sourceFiles, imageFiles, packaging, renderedViews: views,
};
await fs.writeFile(path.join(outputDir, 'workbook-qa.json'), json(report));
if (mode === '--final') {
  assert.notEqual(qaState.status, 'awaiting_browser_review', 'Wait for the coordinator final QA state before final delivery.');
  await fs.copyFile(output, delivered);
  await fs.writeFile(path.join(here, 'workbook-qa.json'), json(report));
  await fs.writeFile(path.join(here, 'workbook-input.json'), json({ date: '2026-12-14', sourceFiles, qaState, assets }));
}
console.log(json({ status: 'workbook_prepared', mode, path: mode === '--final' ? delivered : output, outputSha256: report.outputSha256, bytes: report.outputBytes, counts: expected }));
