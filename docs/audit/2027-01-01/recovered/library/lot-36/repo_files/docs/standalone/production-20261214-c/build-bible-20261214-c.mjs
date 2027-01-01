import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Artifact Tool authors every new cell, formula, style and table. The packer
// appends its four sheets while retaining the complete 76-sheet Bible B.
const args = process.argv.slice(2);
const opt = (flag, fallback) => args.includes(flag) ? args[args.indexOf(flag) + 1] : fallback;
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(opt('--repo', path.join(here, '../../..')));
const helperDir = path.resolve(here, '../production-20261214-b');
const workDir = path.resolve(opt('--work-dir', '/tmp/iv-bible-c-8d8e1424'));
const baselinePath = path.resolve(opt('--baseline', path.join(helperDir, 'INFERNAL_VERSUS_BIBLE_2026-12-14.xlsx')));
const outputDir = path.resolve(opt('--output-dir', path.join(repo, '..', 'outputs/infernal-bible-20261214-c')));
const baselineSha256 = 'd64f8a60e231c85bab1413975df3173314455261662b944abf731113d1e9eba0';
const batchId = 'continuation-20261214-c';
const docPath = 'docs/standalone/production-20261214-c';
const filename = 'INFERNAL_VERSUS_BIBLE_2026-12-14_C.xlsx';
const output = path.join(outputDir, filename);
const delivered = path.join(here, filename);
const names = ['Vague C 2026-12-14', 'Assets vague C', 'Sélection vague C', 'Manquants vague C'];
const sha = data => createHash('sha256').update(data).digest('hex');
const json = data => JSON.stringify(data, null, 2) + '\n';
const sourceSnapshots = new Map();
const readJson = async file => {
  const resolved = path.resolve(file), bytes = await fs.readFile(resolved);
  sourceSnapshots.set(resolved, bytes);
  return JSON.parse(bytes.toString('utf8'));
};
const readRepo = file => readJson(path.join(repo, file));
const modes = ['--prepare', '--final', '--render-final'].filter(mode => args.includes(mode));
assert.equal(modes.length, 1, 'Choose --prepare, --final or --render-final.');
const mode = modes[0];
assert.equal(sha(await fs.readFile(baselinePath)), baselineSha256, 'Unexpected immutable Bible B.');
assert.equal(path.resolve(process.execPath), path.resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE), 'Use the primary Node runtime.');
assert(!workDir.startsWith(repo + path.sep), 'Keep authoring temporary files outside the repository.');
await fs.mkdir(workDir, { recursive: true });
await fs.mkdir(path.join(outputDir, 'previews'), { recursive: true });
await fs.mkdir(path.join(here, 'workbook-previews'), { recursive: true });
try { await fs.lstat(path.join(workDir, 'node_modules')); }
catch { await fs.symlink(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES, path.join(workDir, 'node_modules'), 'dir'); }
const require = createRequire(path.join(workDir, 'runtime-entry.mjs'));
const { FileBlob, SpreadsheetFile, Workbook } = await import(pathToFileURL(require.resolve('@oai/artifact-tool')).href);

const deliveryPath = `${docPath}/delivery-register.json`;
const qaStatePath = `${docPath}/workbook-qa-state.json`;
const planPath = 'docs/standalone/extension-plan.json';
const coveragePath = 'docs/standalone/ASSET_COVERAGE.json';
const recoveryPath = `${docPath}/historical-recovery-audit.json`;
const sourceAuditPath = `production/${batchId}/characters/source-audit.json`;
const checkpointPath = 'docs/standalone/production-v21/RECOVERY_CHECKPOINT_2026-11-27.json';
const [delivery, plan, coverage, recovery, sourceAudit, checkpoint] = await Promise.all([
  deliveryPath, planPath, coveragePath, recoveryPath, sourceAuditPath, checkpointPath,
].map(readRepo));
let qaState;
try { qaState = await readRepo(qaStatePath); }
catch (error) {
  if (mode !== '--prepare' || error.code !== 'ENOENT') throw error;
  qaState = { status: 'awaiting_browser_review', integratedIds: [], inGameCheckedIds: [],
    runtimeSummary: 'Préparation seulement ; rapprochement final avec le coordinateur attendu.',
    browserSummary: 'Le classeur préparatoire n’attribue aucun contrôle en jeu.',
    technicalSummary: 'Empreintes des fichiers vérifiées ; recette finale du coordinateur attendue.',
    sourceReports: [] };
}
if (mode !== '--prepare') assert(!['awaiting_browser_review', 'in_progress', 'pending'].includes(qaState.status), 'Wait for the final coordinator QA state.');
const handoffPaths = ['characters', 'costumes', 'stages'].map(kind => `production/${batchId}/${kind}/handoff.json`);
const handoffs = await Promise.all(handoffPaths.map(readRepo));
const assets = delivery.assets.map(asset => ({ ...asset }));
assert.equal(delivery.batchId, batchId);
assert.equal(new Set(assets.map(asset => asset.id)).size, assets.length);
assert.equal(new Set(assets.map(asset => asset.masterSha256)).size, assets.length, 'Duplicate masters cannot count as distinct drawings.');
assert.deepEqual(handoffs.flatMap(handoff => handoff.assets.map(asset => asset.id)).sort(), assets.map(asset => asset.id).sort(), 'The current register and completed handoffs must agree.');
const integrated = new Set(qaState.integratedIds ?? []);
const checkedInGame = new Set(qaState.inGameCheckedIds ?? []);
for (const id of [...integrated, ...checkedInGame]) assert(assets.some(asset => asset.id === id), `Unknown QA ID: ${id}`);
const current = plan.meta.currentRuntime;
const rosterById = new Map(plan.roster.map(row => [row.id, row]));
const selectable = plan.roster.filter(row => row.versus?.selectable);
const production = coverage.productionCoverage;
assert.equal(selectable.length, current.fighters);
assert.equal(selectable.filter(row => row.versus.kit === 'dedicated').length, current.dedicatedKits);
assert.equal(selectable.filter(row => row.versus.kit === 'exhibition').length, current.sharedExhibitionRows);
assert.equal(coverage.summary.stages, current.stages);
assert.equal(coverage.reserveSummary.selectableStaticAppearances, current.additionalStaticWardrobeChoices);
assert.equal(delivery.cumulativeCounts.activeStages, current.stages);
assert.equal(delivery.cumulativeCounts.activeFighters, current.fighters);
assert.equal(delivery.cumulativeCounts.additionalStaticWardrobeChoices, current.additionalStaticWardrobeChoices);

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
const countKind = kind => assets.filter(asset => asset.kind === kind).length;
const reconstituted = assets.filter(asset => asset.recoveryOfHistoricalArtwork);
const baseCount = assets.filter(asset => asset.addsStandaloneBase).length;
assert.equal(delivery.counts.distinctDrawings, assets.length);
assert.equal(delivery.counts.deliveredImageFiles, imageFiles.length);
assert.equal(delivery.counts.newStandaloneBases, baseCount);
assert.equal(delivery.counts.newStaticCostumes, countKind('costume_base'));
assert.equal(delivery.counts.newStages, countKind('stage_scenery'));
assert.equal(delivery.counts.reconstitutedHistoricalDrawings, reconstituted.length);
for (const asset of reconstituted) {
  assert.equal(asset.sourceImageBytesRecovered, false);
  assert.equal(asset.addsStandaloneBase, false);
}
const category = asset => ({ character_base: 'Personnage', support_base: 'Personnage', enemy_base: 'Personnage', costume_base: 'Costume', stage_scenery: 'Décor' })[asset.kind];
const continuity = value => ({ season_1: 'Saison 1', season_2: 'Saison 2', season_3: 'Saison 3', pilot_legacy: 'Pilote historique', short: 'Court officiel', standalone_short: 'Court officiel' })[value] ?? value;
const refs = asset => asset.references ?? [];
const primaryUrl = asset => refs(asset).find(ref => ref.url)?.url;
const sourceText = asset => [asset.reference, ...refs(asset).map(ref => [
  ref.title ?? ref.episode ?? ref.kind,
  ref.visualUsed === false ? 'Source identifiée ; non utilisée visuellement.' : null,
  ref.method, ref.url,
].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n');
const assetHeaders = ['ID du dessin', 'Livraison', 'Type', 'Univers et continuité', 'Pixels natifs', 'Fichiers image', 'Nouvelle base', 'Reconstitution', 'WebP exact', 'Intégré', 'Jeu contrôlé', '1:1 certifié', 'Sources et provenance', 'Limites et notes de génération', 'Master PNG', 'Export WebP', 'Miniature', 'Empreintes SHA256'];
const assetRows = assets.map(asset => {
  assert(category(asset), `Unknown kind: ${asset.kind}`);
  return [asset.id, asset.name, category(asset), `${asset.franchise}\n${continuity(asset.continuity)}\nFiltre spoilers : ${asset.spoilerScope}`,
    asset.dimensions.join(' × '), 2 + Number(Boolean(asset.thumb)), Number(Boolean(asset.addsStandaloneBase)),
    asset.recoveryOfHistoricalArtwork ? 'Oui' : 'Non', 'Oui', integrated.has(asset.id) ? 'Oui' : 'En attente',
    checkedInGame.has(asset.id) ? 'Oui' : 'En attente', 'Non', sourceText(asset),
    (asset.fidelityNotes ?? asset.limits ?? []).join('\n\n'), asset.master, asset.export, asset.thumb ?? 'Sans miniature',
    `PNG : ${asset.masterSha256}\nWebP : ${asset.exportSha256}${asset.thumb ? '\nMiniature : ' + asset.thumbnailSha256 : ''}`];
});

const selectionHeaders = ['ID du dessin', 'Nom dans le registre', 'Sélection', 'Identité liée', 'Continuité et filtre', 'Accès dans le jeu', 'Animation et kit', 'Intégration C', 'Contrôle en jeu C', 'Preuve ou fichier actif'];
const browserProof = (qaState.sourceReports ?? []).find(file => /browser-qa\.json$/.test(file)) ?? `${docPath}/qa/browser-qa.json`;
const selectionRows = assets.map(asset => {
  const stage = asset.kind === 'stage_scenery';
  const fighter = stage ? null : rosterById.get(asset.sourceIdentityId ?? asset.fighterId);
  if (!stage) assert(fighter?.versus?.selectable, `Missing selectable source identity: ${asset.id}`);
  if (stage) assert(coverage.stages.some(row => row.id === asset.id), `Stage absent from active coverage: ${asset.id}`);
  return [asset.id, asset.name, stage ? 'Arène' : 'Apparence statique', stage ? 'Sans combattant lié' : `${fighter.name}\n${fighter.id}`,
    `${continuity(asset.continuity)}\nFiltre : ${asset.spoilerScope}${asset.continuity === 'pilot_legacy' ? '\nLe palier S1 permet l’accès ; le pilote reste séparé du canon de la série.' : ''}`,
    stage ? `Match libre → Arène et aperçu → ${asset.name}` : `Match libre → Combattants et tenues → ${fighter.name} → apparence de réserve ${asset.name}`,
    stage ? 'Fond panoramique statique ; sol de combat raccordé par le runtime.' : `Une pose READY réutilisée avec le kit existant ${fighter.versus.kit === 'dedicated' ? 'individuel' : 'd’exhibition'}. Aucun cycle ni nouveau kit.`,
    integrated.has(asset.id) ? 'Intégré' : 'À confirmer', checkedInGame.has(asset.id) ? 'Contrôlé' : 'En attente',
    `${asset.export}\n${checkedInGame.has(asset.id) ? browserProof : 'Aucune recette en jeu attribuée dans ce classeur.'}`];
});

// The missing-work table separates absence of a full base, incomplete production
// requirements and unrecovered historical files. Those units cannot be summed.
const missingIdentities = new Set(production.missingDistinctProductionIdentities);
const auditedById = new Map(sourceAudit.deferredCandidates.map(row => [row.sourceIdentityId, row]));
const newByHistoricalPath = new Map(reconstituted.flatMap(asset => (asset.historicalFilesFromCheckpoint ?? []).map(file => [file.path, asset.id])));
const auditHeaders = ['Catégorie', 'ID ou ancien chemin', 'Nom ou objet', 'Univers / continuité', 'État', 'Identité manquante', 'Portée de l’audit C', 'Constat et travail restant', 'Registre de preuve', 'Référence primaire ou catalogue', 'Dessin C associé'];
const auditRows = [];
for (const id of production.missingBaseIds) {
  const fighter = rosterById.get(id); assert(fighter, `Unknown missing base: ${id}`);
  const audit = auditedById.get(id);
  const distinct = missingIdentities.has(id);
  const alias = (production.aliasGroups ?? []).find(group => group.includes(id));
  const observation = audit ? [audit.reason, audit.freshReview ? 'Une nouvelle observation visuelle est documentée pour ce candidat.' : 'Historique consulté ; aucune nouvelle observation visuelle affirmée.', audit.scope].filter(Boolean).join('\n\n')
    : 'Base entière absente selon ASSET_COVERAGE. Pas de nouvelle revue visuelle individuelle attribuée à cette vague ; reprendre les exigences et sources du catalogue.';
  auditRows.push(['Base entière', id, fighter.name, `${fighter.franchise}\n${continuity(fighter.continuity)}`,
    distinct ? 'Manquante' : 'ID sans base ; identité déjà couverte', Number(distinct), audit ? 'Audit ciblé' : 'Relevé de couverture',
    `${observation}${!distinct && alias ? '\n\nAlias connu : ' + alias.join(' / ') + '. Cette ligne ne crée pas une identité manquante supplémentaire.' : ''}`,
    `${coveragePath}${audit ? '\n' + sourceAuditPath : ''}`, audit?.sourceUrls?.join('\n') || fighter.reference, 'Aucun']);
}
for (const variant of plan.variants.filter(row => ['Partiel', 'À produire'].includes(row.status))) {
  const fighter = rosterById.get(variant.fighter);
  const linked = assets.filter(asset => (asset.variantIds ?? []).includes(variant.id));
  auditRows.push(['Variante', variant.id, `${fighter?.name ?? variant.fighter} · ${variant.name}`, fighter ? `${fighter.franchise}\n${variant.reference}` : variant.reference,
    variant.status, 0, 'État du plan', [variant.currentStaticCoverage, variant.requirements, variant.acceptance].filter(Boolean).join('\n\n'),
    `${planPath}#variants/${variant.id}`, variant.reference, linked.map(asset => asset.id).join('\n') || 'Aucun dessin C associé']);
}
for (const skipped of handoffs[1].auditSkipped ?? []) {
  if (!skipped.sourceGap) continue;
  const inspected = skipped.inspectedSources ?? [];
  auditRows.push(['Candidat de variante', skipped.candidate ?? skipped.requestedTarget, skipped.candidate ?? skipped.requestedTarget,
    'Continuité définie par les références', 'Référence entière insuffisante', 0, 'Sources inspectées ; pas de génération',
    [skipped.decision, ...inspected.map(source => `${source.title}\nInstants : ${source.inspectedPreviewTimesSeconds}\n${source.finding}`)].join('\n\n'),
    handoffPaths[1], inspected.map(source => source.url).join('\n'), 'Aucun']);
}
for (const stage of plan.stages.filter(row => ['Partiel', 'À produire'].includes(row.status))) {
  const linked = assets.find(asset => asset.kind === 'stage_scenery' && asset.id === (stage.runtimeId ?? stage.id));
  auditRows.push(['Décor', stage.id, stage.name, `${stage.franchise}\n${continuity(stage.continuity ?? 'Continuité décrite par la référence')}`,
    stage.status, 0, linked ? 'Dessiné dans C ; exigences restantes' : 'État du plan',
    [stage.currentStaticCoverage, stage.design, stage.acceptance].filter(Boolean).join('\n\n') || 'La ligne du plan reste ouverte ; ne pas assimiler ce statut à une absence totale d’image.',
    `${planPath}#stages/${stage.id}`, stage.reference, linked?.id ?? 'Aucun dessin C associé']);
}
for (const file of recovery.unrecoveredHistoricalPublicFiles) {
  const replacement = newByHistoricalPath.get(file.path);
  auditRows.push(['Archive publique', file.path, path.basename(file.path), 'V18–V20 · métadonnées historiques', 'Octets non retrouvés', 0, 'Recherche de sauvegarde documentée',
    `Ancien fichier public de ${file.bytes} octets. Git blob : ${file.sha}. Aucune image historique n’a été récupérée depuis ce relevé.${replacement ? '\nUne nouvelle illustration reconstitue cette apparence ; elle ne récupère pas les anciens octets.' : ''}`,
    recoveryPath, checkpointPath, replacement ?? 'Aucun']);
}
for (const drawing of recovery.v21UnrecoveredDrawings) {
  auditRows.push(['Dessin V21', drawing.id, drawing.id, `V21 · ${drawing.kind}`, 'Octets non retrouvés', 0, 'Métadonnées seulement',
    `Dessin ancien enregistré comme exporté. Il n’est ni matérialisé ni revalidé dans cette livraison. Ancien chemin : ${drawing.nativeGeneratedPath}`,
    recoveryPath, checkpointPath, 'Aucun']);
}
if (checkpoint.v21?.pendingExport) {
  const pending = checkpoint.v21.pendingExport;
  auditRows.push(['Export V21 incertain', pending.id, pending.id, 'V21 · accessoire', 'Export ancien non confirmé', 0, 'Métadonnées seulement',
    `Le checkpoint signale un export interrompu : ${pending.exportStatus}. Aucun fichier de cette livraison n’est crédité sur cette base. Ancien chemin : ${pending.selectedGeneratedImage}`,
    recoveryPath, checkpointPath, 'Aucun']);
}
for (const refusal of recovery.retainedRefusals ?? []) {
  auditRows.push(['Refus historique', refusal.id, refusal.id, 'Pilote historique', 'Refus conservé ; pas de reprise', 0, 'Historique',
    `${refusal.note}\nCode : ${refusal.code}. Aucune image retournée ; aucune reprise. Cette restriction appartient à cette incarnation, pas à une base de série existante.`,
    recoveryPath, checkpointPath, 'Aucun']);
}
assert.equal(auditRows.filter(row => row[0] === 'Base entière').length, production.missingBaseIds.length);
assert.equal(auditRows.reduce((total, row) => total + row[5], 0), production.missingDistinctProductionIdentities.length);
assert.equal(auditRows.filter(row => row[0] === 'Base entière' && row[6] === 'Audit ciblé').length, sourceAudit.candidatesReviewed);
assert.equal(recovery.unrecoveredHistoricalPublicFiles.length, recovery.checkpointFacts.publicFiles);
assert.equal(recovery.v21UnrecoveredDrawings.length, recovery.checkpointFacts.v21ConfirmedDrawings);

const first = 6, assetLast = first + assets.length - 1, auditLast = first + auditRows.length - 1;
const countAudit = (kind, state) => auditRows.filter(row => row[0] === kind && (state === undefined || row[4] === state)).length;
const expected = [assets.length, countKind('costume_base'), countKind('stage_scenery'), reconstituted.length, baseCount,
  imageFiles.length, assets.length, integrated.size, checkedInGame.size, 0,
  production.missingBaseIds.length, production.missingDistinctProductionIdentities.length,
  countAudit('Variante', 'Partiel'), countAudit('Variante', 'À produire'), countAudit('Décor', 'Partiel'), countAudit('Décor', 'À produire'),
  countAudit('Archive publique'), countAudit('Dessin V21'), sourceAudit.candidatesReviewed];
const metricLabels = ['Dessins retenus dans C', 'Apparences statiques C', 'Décors C', 'Reconstitutions historiques', 'Premières bases entières C', 'Fichiers image livrés C', 'Exports WebP exacts C', 'Dessins C intégrés', 'Dessins C contrôlés en jeu', 'Fidélité 1:1 certifiée',
  'IDs sans base entière', 'Identités sans base entière', 'Variantes partielles du plan', 'Variantes à produire du plan', 'Décors partiels du plan', 'Décors à produire du plan', 'Anciens fichiers publics absents', 'Dessins V21 non retrouvés', 'Candidats de bases audités C'];
const metricScopes = [
  'Un master natif retenu par dessin. Les reconstitutions sont incluses une seule fois dans ce total.',
  'Tenues et formes statiques, y compris les apparences historiques reconstituées ; aucune nouvelle identité.',
  'Nouveaux intérieurs statiques. Les cadrages, sols et détails reconstitués sont indiqués par asset.',
  'Nouveaux masters Charlie et Husk issus de références du pilote. Les anciens octets restent introuvables.',
  'Une reconstitution de costume ne clôt pas une base entière manquante et ne devient pas une première production.',
  `${assets.length} PNG natifs, ${assets.length} exports WebP exacts et ${imageFiles.length - 2 * assets.length} miniatures. Les fichiers ne sont pas autant de dessins.`,
  'Égalité des pixels décodés documentée dans les handoffs ; toutes les empreintes des fichiers sont revérifiées ici.',
  qaState.runtimeSummary, qaState.browserSummary,
  'La fidélité artistique exacte n’est pas certifiée. Les limites de références et de reconstruction restent explicites.',
  'Unités du catalogue sans base entière individuelle selon ASSET_COVERAGE. Les atlas, portraits et costumes ne ferment pas seuls ce manque.',
  'Après l’alias Travis : hz_travis et hb_travis sont deux IDs pour une identité. La ligne supplémentaire sans base ne crée pas une personne supplémentaire.',
  'Une ligne Partiel peut déjà avoir un dessin statique ; les poses, cycles, transitions et autres exigences restent ouverts.',
  'Lignes de variante explicitement marquées À produire dans le plan actuel ; aucun total universel des tenues de la franchise n’est revendiqué.',
  'Lignes de décor marquées Partiel. Le statut ne veut pas dire que l’image est totalement absente.',
  'Lignes de décor explicitement marquées À produire dans le plan actuel.',
  'Fichiers publics historiques, miniatures comprises. Métadonnées retrouvées, octets non retrouvés dans les emplacements vérifiés ; pas un compte de nouveaux dessins.',
  'Huit dessins de V21 enregistrés comme exportés dans le checkpoint, sans fichiers retrouvés ni nouvelle validation. L’export incertain figure séparément.',
  `${sourceAudit.scope} ${sourceAudit.historicalRefusalsPreserved} refus historiques conservés ; aucune reprise.`,
];
const summaryLast = first + expected.length - 1;
const contextStart = summaryLast + 4;
const contextRows = [
  ['Référence historique', 'Bible B complète', '76 feuilles et 85 tables conservées. Quatre feuilles C ajoutées ; aucun onglet historique supprimé ou réécrit.'],
  ['Catalogue actif', `${current.fighters} entrées`, `${current.dedicatedKits} kits individuels et ${current.sharedExhibitionRows} profils d’exhibition. ${current.stages} stages ; ${current.additionalStaticWardrobeChoices} apparences de réserve. Source : ${planPath}.`],
  ['Définition des bases', String(production.registeredIndividualBaseIds), `Union des READY individuels explicites et des bases entières de réserve ; ce nombre ne signifie pas « bases par défaut ». Source : ${coveragePath}.`],
  ['État de validation', qaState.statusLabel ?? qaState.status, qaState.technicalSummary],
  ['Sauvegardes historiques', `${recovery.checkpointFacts.plannedFiles} chemins`, `${recovery.checkpointFacts.historicalUniqueBlobs} blobs uniques recensés dans le checkpoint ; aucun octet d’illustration récupéré dans les lieux vérifiés. Ce constat ne prouve pas l’absence de toute sauvegarde privée.`],
  ['Reconstitutions', String(reconstituted.length), reconstituted.map(asset => `${asset.historicalAssetId} → ${asset.id}`).join('\n')],
  ['Audit visuel ciblé', `${sourceAudit.candidatesReviewed} candidats`, `${sourceAudit.scope} Les freshReview sont décrits individuellement dans ${sourceAuditPath}.`],
  ['Périmètre des manquants', 'Registres actuels', qaState.coverageSummary ?? 'Les bases, variantes, décors incomplets et anciennes archives utilisent des unités différentes. Ne pas additionner ces catégories.'],
  ['Kits et animations', '0 ajout', 'Cette vague ajoute des illustrations statiques. Les mouvements réutilisent les systèmes existants.'],
  ['Continuité et spoilers', 'Par dessin', 'Le pilote reste pilot_legacy. Un filtre runtime season_1 peut autoriser son affichage sans changer sa continuité.'],
  ['Publication', delivery.publicationStatus, 'État du registre local ; aucune publication distante n’est attribuée par ce classeur.'],
  ['Base immuable', baselineSha256, path.relative(repo, baselinePath)],
  ['Contrôle du classeur', 'Artifact Tool', 'Recalcul, modification puis restauration de pilotes de formule, réimport complet et rendus. Aucun lancement natif de Microsoft Excel.'],
  ['Preuves', 'Registres locaux', [deliveryPath, qaStatePath, recoveryPath, sourceAuditPath, ...(qaState.sourceReports ?? [])].join('\n')],
];
const selectionContextStart = assetLast + 4;
const selectionContext = [
  ...current.entryPoints.map(entry => [entry.area, entry.destination, entry.source]),
  ['Match libre', current.selection.freeMatch.join(' → '), 'Les nouvelles illustrations sont sélectionnées dans ce parcours.'],
  ['Scénarios', current.selection.scenarios, 'Les adversaires et arènes y dépendent des règles du parcours.'],
  ['Catalogue', `${current.fighters} combattants ; ${current.stages} arènes`, `${current.dedicatedKits} kits individuels ; ${current.sharedExhibitionRows} profils d’exhibition.`],
  ['Apparences', String(current.additionalStaticWardrobeChoices), 'Dessins de réserve sélectionnables avec les kits existants.'],
  ['Travis', 'Deux IDs, une identité', current.rendering.duplicatePerson],
  ['Hors sélection', current.rendering.unavailable.id, current.rendering.unavailable.reason],
  ['Sauvegarde', current.standaloneStorageKey, 'Progression locale liée à l’origine du site.'],
  ['Roster complet précédent', 'Feuille Roster en combat', 'La feuille historique complète reste conservée ; C ajoute les accès aux nouveaux dessins sans réécrire les anciennes preuves.'],
];

const sourcePaths = [...new Set([deliveryPath, planPath, coveragePath, recoveryPath, sourceAuditPath, checkpointPath, ...handoffPaths,
  ...(sourceSnapshots.has(path.resolve(repo, qaStatePath)) ? [qaStatePath] : []), ...(qaState.sourceReports ?? [])])];
const sourceFiles = [];
for (const file of sourcePaths) {
  const data = sourceSnapshots.get(path.resolve(repo, file)) ?? await fs.readFile(path.join(repo, file));
  sourceFiles.push({ path: file, sha256: sha(data), bytes: data.length });
}
const verifyCounts = book => assert.deepEqual(book.worksheets.getItem(names[0]).getRange(`B${first}:B${summaryLast}`).values.flat(), expected);
const matrices = [
  { sheet: names[1], range: `A5:R${assetLast}`, values: [assetHeaders, ...assetRows] },
  { sheet: names[2], range: `A5:J${assetLast}`, values: [selectionHeaders, ...selectionRows] },
  { sheet: names[3], range: `A5:K${auditLast}`, values: [auditHeaders, ...auditRows] },
  { sheet: names[0], range: `A${contextStart + 1}:C${contextStart + contextRows.length}`, values: contextRows },
  { sheet: names[2], range: `A${selectionContextStart + 1}:C${selectionContextStart + selectionContext.length}`, values: selectionContext },
];
const verifyDetails = book => {
  for (const matrix of matrices) assert.deepEqual(book.worksheets.getItem(matrix.sheet).getRange(matrix.range).values, matrix.values, `${matrix.sheet} ${matrix.range}: every exported value must match the source snapshot.`);
};
const auditStartOf = kind => first + auditRows.findIndex(row => row[0] === kind);
const views = [
  { label: 'summary-top', sheetName: names[0], range: 'A1:C15' },
  { label: 'summary-missing', sheetName: names[0], range: `A16:C${summaryLast}` },
  { label: 'context-top', sheetName: names[0], range: `A${contextStart}:C${contextStart + 7}` },
  { label: 'context-bottom', sheetName: names[0], range: `A${contextStart + 8}:C${contextStart + contextRows.length}` },
  { label: 'assets-top', sheetName: names[1], range: `A1:E${Math.min(assetLast, 8)}` },
  { label: 'assets-bottom', sheetName: names[1], range: `A${Math.max(first, assetLast - 3)}:L${assetLast}` },
  { label: 'pilot-limits', sheetName: names[1], range: 'M5:N7' },
  { label: 'stage-limits', sheetName: names[1], range: `M${assetLast - 1}:N${assetLast}` },
  { label: 'selection-top', sheetName: names[2], range: `A1:E${Math.min(assetLast, 8)}` },
  { label: 'selection-proof', sheetName: names[2], range: `F5:J${Math.min(assetLast, 8)}` },
  { label: 'selection-access', sheetName: names[2], range: `A${selectionContextStart}:C${selectionContextStart + selectionContext.length}` },
  { label: 'missing-bases', sheetName: names[3], range: 'A1:G11' },
  { label: 'missing-base-reasons', sheetName: names[3], range: 'H5:K9' },
  { label: 'missing-variants', sheetName: names[3], range: `A${auditStartOf('Variante')}:H${auditStartOf('Variante') + 2}` },
  ...(auditRows.some(row => row[0] === 'Candidat de variante') ? [{ label: 'variant-source-gap', sheetName: names[3], range: `A${auditStartOf('Candidat de variante')}:K${auditStartOf('Candidat de variante')}` }] : []),
  { label: 'missing-stages', sheetName: names[3], range: `A${auditStartOf('Décor')}:H${auditStartOf('Décor') + 2}` },
  { label: 'historical-files', sheetName: names[3], range: `A${auditStartOf('Archive publique')}:H${auditStartOf('Archive publique') + 2}` },
  { label: 'historical-v21', sheetName: names[3], range: `A${auditStartOf('Dessin V21')}:H${auditStartOf('Dessin V21') + 2}` },
  { label: 'historical-tail', sheetName: names[3], range: `A${auditLast - 1}:K${auditLast}` },
];
if (mode === '--render-final') {
  const book = await SpreadsheetFile.importXlsx(await FileBlob.load(delivered));
  verifyCounts(book); verifyDetails(book);
  const report = { status: 'passed_values_and_rendered', outputSha256: sha(await fs.readFile(delivered)),
    finalCellValuesMatch: true, checkedDataCells: matrices.reduce((sum, matrix) => sum + matrix.values.flat().length, 0),
    formulaValuesChecked: expected.length, visualReview: 'Required separately in workbook-visual-review.json.',
    renderComparison: 'The historical Normal style remains Carlito 11; explicit annex fonts are Arial 11. Final column raster widths can differ from the donor because historical character-width metrics are preserved.',
    historicalNormalStyleChanged: false, nativeExcelRecalculation: 'not_run', views: [] };
  for (const view of views) {
    const image = new Uint8Array(await (await book.render({ sheetName: view.sheetName, range: view.range, scale: 1, format: 'png' })).arrayBuffer());
    const destination = path.join(here, 'workbook-previews', 'final-' + view.label + '.png');
    await fs.writeFile(destination, image);
    report.views.push({ ...view, path: path.relative(repo, destination), sha256: sha(image) });
  }
  await fs.writeFile(path.join(here, 'workbook-final-render-check.json'), json(report));
  console.log(json({ status: report.status, views: report.views.length, checkedDataCells: report.checkedDataCells }));
  process.exit(0);
}

const book = Workbook.create();
const palette = { ink: '#292332', burgundy: '#54233F', muted: '#665C68', gold: '#B38839', pale: '#F8F3F6', link: '#0563C1' };
const letter = index => String.fromCharCode(65 + index);
function makeSheet(name, title, subtitle, widths, height, headingColumns = widths.length) {
  const sheet = book.worksheets.add(name), end = letter(widths.length - 1), heading = letter(headingColumns - 1);
  sheet.showGridLines = false;
  sheet.getRange(`A1:${end}${height}`).format.font = { name: 'Arial', size: 11, color: palette.ink };
  widths.forEach((width, index) => { sheet.getRange(`${letter(index)}1:${letter(index)}${height}`).format.columnWidth = width; });
  sheet.getRange('A1').format.rowHeight = 12;
  sheet.getRange(`A2:${heading}2`).merge(); sheet.getRange('A2').values = [[title]];
  sheet.getRange(`A2:${heading}2`).format = { rowHeight: 31, font: { name: 'Arial', size: 16, bold: true, color: palette.burgundy } };
  sheet.getRange(`A3:${heading}3`).format = { rowHeight: 6, borders: { bottom: { style: 'thin', color: palette.gold } } };
  sheet.getRange(`A4:${heading}4`).merge(); sheet.getRange('A4').values = [[subtitle]];
  sheet.getRange(`A4:${heading}4`).format = { rowHeight: 40, wrapText: true, font: { name: 'Arial', size: 11, italic: true, color: palette.muted } };
  return sheet;
}
function formatRows(sheet, start, data, widths) {
  const right = letter(widths.length - 1);
  sheet.getRange(`A${start}:${right}${start + data.length - 1}`).format.wrapText = true;
  sheet.getRange(`A${start}:${right}${start + data.length - 1}`).format.verticalAlignment = 'center';
  data.forEach((row, index) => {
    const lines = Math.max(...row.map((value, col) => String(value ?? '').split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / widths[col])), 0)));
    const height = Math.max(40, 14 * lines + 14);
    assert(height <= 409, `${sheet.name}: row ${start + index} needs ${height} pt; widen before export.`);
    const range = sheet.getRange(`A${start + index}:${right}${start + index}`);
    range.format.rowHeight = height;
    if (index % 2 === 0) range.format.fill = palette.pale;
  });
}
function table(sheet, columns, data, widths, name) {
  const end = data.length + 5, right = letter(columns.length - 1);
  sheet.getRange(`A5:${right}${end}`).values = [columns, ...data];
  const native = sheet.tables.add(`A5:${right}${end}`, true, name);
  native.style = 'TableStyleLight1'; native.showFilterButton = true;
  sheet.getRange(`A5:${right}5`).format = { fill: palette.burgundy, font: { name: 'Arial', size: 11, bold: true, color: '#FFFFFF' }, horizontalAlignment: 'center', verticalAlignment: 'center', rowHeight: 36, wrapText: true };
  formatRows(sheet, 6, data, widths);
  sheet.freezePanes.freezeRows(5);
}
function contextBlock(sheet, start, title, rows, widths) {
  sheet.getRange(`A${start}:C${start}`).merge(); sheet.getRange(`A${start}`).values = [[title]];
  sheet.getRange(`A${start}:C${start}`).format = { rowHeight: 31, fill: palette.burgundy, font: { name: 'Arial', size: 12, bold: true, color: '#FFFFFF' } };
  sheet.getRange(`A${start + 1}:C${start + rows.length}`).values = rows;
  formatRows(sheet, start + 1, rows, widths);
}
const summaryWidths = [40, 21, 112];
const summary = makeSheet(names[0], 'Infernal Versus — continuation C du 14 décembre 2026', `${assets.length} dessins : ${countKind('costume_base')} apparences, dont ${reconstituted.length} reconstitutions, et ${countKind('stage_scenery')} décors. Base complète de 76 feuilles conservée.`, summaryWidths, contextStart + contextRows.length);
table(summary, ['Indicateur', 'Quantité', 'Portée et preuve'], metricLabels.map((label, index) => [label, null, metricScopes[index]]), summaryWidths, 'Synthese20261214C');
const assetWidths = [43, 45, 17, 34, 18, 14, 14, 17, 14, 15, 16, 15, 140, 150, 72, 72, 72, 81];
const details = makeSheet(names[1], 'Dessins livrés — sources, limites et fichiers', 'Une ligne par master. Les notes de génération restent historiques ; les colonnes Intégré et Jeu contrôlé donnent l’état final C.', assetWidths, assetLast, 5);
table(details, assetHeaders, assetRows, assetWidths, 'Assets20261214C');
details.freezePanes.freezeColumns(3);
details.getRange(`E6:L${assetLast}`).format.horizontalAlignment = 'center';
details.getRange(`F6:G${assetLast}`).setNumberFormat('0');
details.getRange(`M6:M${assetLast}`).format.font = { name: 'Arial', size: 11, color: palette.link };
details.getRange(`O6:Q${assetLast}`).format.font = { name: 'Arial', size: 11, color: palette.link };
const selectionWidths = [43, 45, 25, 34, 48, 85, 88, 18, 23, 105];
const selection = makeSheet(names[2], 'Sélection des dessins de la vague C', 'Accès aux nouvelles apparences et arènes, identité liée et recette du coordinateur. Le roster historique complet est conservé.', selectionWidths, selectionContextStart + selectionContext.length, 5);
table(selection, selectionHeaders, selectionRows, selectionWidths, 'Selection20261214C');
selection.freezePanes.freezeColumns(2);
selection.getRange(`H6:I${assetLast}`).format.horizontalAlignment = 'center';
selection.getRange(`J6:J${assetLast}`).format.font = { name: 'Arial', size: 11, color: palette.link };
contextBlock(selection, selectionContextStart, 'Accès communs et état du catalogue', selectionContext, selectionWidths.slice(0, 3));
const auditWidths = [27, 86, 49, 42, 38, 17, 39, 170, 90, 110, 64];
const auditSheet = makeSheet(names[3], 'Manquants — relevé du plan et archives non retrouvées', 'Bases, exigences partielles et anciens fichiers sont des unités différentes. La revue ciblée de 22 candidats de bases ne vaut pas revue visuelle de toutes les identités restantes.', auditWidths, auditLast, 5);
table(auditSheet, auditHeaders, auditRows, auditWidths, 'Manquants20261214C');
auditSheet.freezePanes.freezeColumns(3);
auditSheet.getRange(`F6:F${auditLast}`).setNumberFormat('0');
auditSheet.getRange(`F6:F${auditLast}`).format.horizontalAlignment = 'center';
auditSheet.getRange(`I6:J${auditLast}`).format.font = { name: 'Arial', size: 11, color: palette.link };
const area = column => `'${names[1]}'!$${column}$${first}:$${column}$${assetLast}`;
const missingArea = column => `'${names[3]}'!$${column}$${first}:$${column}$${auditLast}`;
const formulas = [
  `=COUNTIF(${area('A')},"<>")`, ...['Costume', 'Décor'].map(kind => `=COUNTIFS(${area('A')},"<>",${area('C')},"${kind}")`),
  `=COUNTIFS(${area('A')},"<>",${area('H')},"Oui")`, `=SUM(${area('G')})`, `=SUM(${area('F')})`,
  ...['I', 'J', 'K', 'L'].map(column => `=COUNTIFS(${area('A')},"<>",${area(column)},"Oui")`),
  `=COUNTIF(${missingArea('A')},"Base entière")`, `=SUM(${missingArea('F')})`,
  ...[['Variante', 'Partiel'], ['Variante', 'À produire'], ['Décor', 'Partiel'], ['Décor', 'À produire']].map(([kind, state]) => `=COUNTIFS(${missingArea('A')},"${kind}",${missingArea('E')},"${state}")`),
  ...['Archive publique', 'Dessin V21'].map(kind => `=COUNTIF(${missingArea('A')},"${kind}")`),
  `=COUNTIFS(${missingArea('A')},"Base entière",${missingArea('G')},"Audit ciblé")`,
];
summary.getRange(`B6:B${summaryLast}`).formulas = formulas.map(formula => [formula]);
summary.getRange(`B6:B${summaryLast}`).setNumberFormat('0');
summary.getRange(`B6:B${summaryLast}`).format.font = { name: 'Arial', size: 11, bold: true, color: palette.ink };
summary.getRange(`B6:B${summaryLast}`).format.horizontalAlignment = 'center';
summary.getRange(`A${summaryLast + 2}:C${summaryLast + 2}`).merge();
summary.getRange(`A${summaryLast + 2}`).values = [['Les catégories du relevé des manquants ne s’additionnent pas : un costume partiel, une identité sans base et une ancienne miniature ne sont pas la même unité.']];
summary.getRange(`A${summaryLast + 2}:C${summaryLast + 2}`).format = { rowHeight: 40, wrapText: true, font: { name: 'Arial', size: 11, bold: true, color: palette.burgundy } };
contextBlock(summary, contextStart, 'Validation, historique et règles de comptage', contextRows, summaryWidths);
book.recalculate(); verifyCounts(book); verifyDetails(book);

// Meaningful driver checks, each followed by restoration of the original input.
details.getRange('A6').values = [[null]]; book.recalculate();
assert.equal(summary.getRange('B6').values[0][0], assets.length - 1);
details.getRange('A6').values = [[assetRows[0][0]]];
for (const [column, outputCell, baselineValue] of [['H', 'B9', reconstituted.length], ['K', 'B14', checkedInGame.size]]) {
  const index = column.charCodeAt(0) - 65, original = assetRows[0][index];
  details.getRange(`${column}6`).values = [[original === 'Oui' ? 'Non' : 'Oui']]; book.recalculate();
  assert.equal(summary.getRange(outputCell).values[0][0], baselineValue + (original === 'Oui' ? -1 : 1));
  details.getRange(`${column}6`).values = [[original]];
}
const identityRow = auditRows.findIndex(row => row[5] === 1) + first;
auditSheet.getRange(`F${identityRow}`).values = [[0]]; book.recalculate();
assert.equal(summary.getRange('B17').values[0][0], production.missingDistinctProductionIdentities.length - 1);
auditSheet.getRange(`F${identityRow}`).values = [[1]]; book.recalculate(); verifyCounts(book); verifyDetails(book);
const inspection = await book.inspect({ kind: 'region', sheetId: names[0], range: `A5:C${summaryLast}`, maxChars: 9000, tableMaxRows: expected.length + 1, tableMaxCols: 3 });
await fs.writeFile(path.join(workDir, 'annex-inspection.ndjson'), inspection.ndjson);
const errorScan = await book.inspect({ kind: 'match', searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!', options: { useRegex: true, maxResults: 300 }, summary: 'Continuation C formula error scan' });
await fs.writeFile(path.join(workDir, 'annex-formula-error-scan.ndjson'), errorScan.ndjson);
const additions = path.join(workDir, 'additions-20261214-c.xlsx');
await (await SpreadsheetFile.exportXlsx(book)).save(additions);
const python = process.env.CODEX_PRIMARY_RUNTIME_PYTHON;
const fontScript = opt('--font-script', '/home/agent/.codex/skills/builtins/spreadsheets/container_tools/set_default_font.py');
const run = argv => {
  const result = spawnSync(python, argv, { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  return result.stdout.trim();
};
for (let pass = 0; pass < 2; pass++) run([fontScript, additions, '--font', 'Arial', '--middle', '--print-output', names[0], '--print-input', names[1], '--print-output', names[2], '--print-input', names[3]]);
const imported = await SpreadsheetFile.importXlsx(await FileBlob.load(additions));
verifyCounts(imported); verifyDetails(imported);
for (const view of views) {
  const image = new Uint8Array(await (await imported.render({ sheetName: view.sheetName, range: view.range, scale: 1, format: 'png' })).arrayBuffer());
  await fs.writeFile(path.join(outputDir, 'previews', view.label + '.png'), image);
}
const links = Object.fromEntries([1, 2, 3, 4].map(number => [`xl/worksheets/sheet${number}.xml`, []]));
links['xl/worksheets/sheet1.xml'].push({ cell: `C${contextStart + 12}`, target: '../../../' + path.relative(repo, baselinePath) });
assets.forEach((asset, index) => {
  const row = first + index;
  if (primaryUrl(asset)) links['xl/worksheets/sheet2.xml'].push({ cell: `M${row}`, target: primaryUrl(asset) });
  for (const [column, file] of [['O', asset.master], ['P', asset.export], ['Q', asset.thumb]]) if (file) links['xl/worksheets/sheet2.xml'].push({ cell: `${column}${row}`, target: '../../../' + file });
  links['xl/worksheets/sheet3.xml'].push({ cell: `J${row}`, target: '../../../' + (checkedInGame.has(asset.id) ? browserProof : asset.export) });
});
auditRows.forEach((row, index) => {
  const proof = row[8].split('\n')[0].split('#')[0];
  links['xl/worksheets/sheet4.xml'].push({ cell: `I${first + index}`, target: '../../../' + proof });
  const url = row[9].match(/https:\/\/[^\s;]+/)?.[0];
  if (url) links['xl/worksheets/sheet4.xml'].push({ cell: `J${first + index}`, target: url });
});
const linkFile = path.join(workDir, 'hyperlinks.json'); await fs.writeFile(linkFile, json(links));
run([path.join(helperDir, 'add-fixed-hyperlinks.py'), additions, linkFile]);
run([path.join(helperDir, 'append-workbook.py'), baselinePath, additions, output, path.join(workDir, 'packaging-report.json'), '76', names[0], 'rContinuation20261214C']);
run([fontScript, output, '--calculation-only']);
const packaging = await readJson(path.join(workDir, 'packaging-report.json'));
assert.equal(packaging.finalSheetCount, 80);
assert.equal(packaging.preservedWorksheetXmlParts, 76);
assert.equal(packaging.preservedTableXmlParts, 85);
assert.deepEqual(packaging.originalPartsChangedUnexpectedly, []);
const report = {
  date: '2026-12-14', status: 'passed', mode, baselineCommit: '9032825eb795b82df5ae88d95c3fa1aa726f358c',
  output: path.relative(repo, delivered), outputSha256: sha(await fs.readFile(output)), outputBytes: (await fs.stat(output)).size,
  baselineSha256, baselineSheets: 76, baselineTables: 85, addedSheets: names, expectedCounts: expected,
  formulaCells: Object.fromEntries(expected.map((value, index) => [`B${first + index}`, value])),
  rows: assets.length, auditRows: auditRows.length, newTables: 4, selectionRows: selectionRows.length,
  deliveryReconciliation: 'passed_accepted_ids_image_counts_reconstitutions_and_runtime_totals', cumulativeCounts: delivery.cumulativeCounts,
  missingCounts: { catalogueIds: production.missingBaseIds.length, distinctIdentities: production.missingDistinctProductionIdentities.length, candidatesInTargetedAudit: sourceAudit.candidatesReviewed, historicalPublicFiles: recovery.checkpointFacts.publicFiles, v21Drawings: recovery.checkpointFacts.v21ConfirmedDrawings },
  fixedHyperlinkCount: Object.values(links).reduce((sum, records) => sum + records.length, 0),
  recalculation: 'Artifact Tool', inputChangeCheck: 'passed_missing_id_reconstitution_browser_flag_identity_count_restore',
  additionsExportReimportCheck: `passed_${matrices.reduce((sum, matrix) => sum + matrix.values.flat().length, 0)}_data_cells_and_${expected.length}_formula_values`,
  nativeExcelRecalculation: 'not_run', qaState, sourceFiles, imageFiles, packaging, renderedViews: views,
};
await fs.writeFile(path.join(outputDir, 'workbook-qa.json'), json(report));
const skillTools = path.dirname(fontScript);
const checks = [
  ['style', path.join(skillTools, 'check_style.py'), additions, '--font', 'Arial', '--middle', '--body-size', '11', '--decision-range', `${names[0]}!A6:B${summaryLast}`, '--print-output', names[0], '--print-input', names[1], '--print-output', names[2], '--print-input', names[3]],
  ['formulas', path.join(skillTools, 'check_formulas.py'), output, '--scope', `${names[0]}!A1:C${contextStart + contextRows.length}`, '--scope', `${names[1]}!A1:R${assetLast}`, '--scope', `${names[2]}!A1:J${selectionContextStart + selectionContext.length}`, '--scope', `${names[3]}!A1:K${auditLast}`],
  ['worksheetOrder', path.join(skillTools, 'check_worksheet_order.py'), output],
  ['package', path.join(here, 'check-workbook-c.py'), baselinePath, output, path.join(outputDir, 'workbook-qa.json'), path.join(outputDir, 'workbook-ooxml-check.json')],
];
report.savedChecks = Object.fromEntries(checks.map(([label, ...argv]) => [label, { status: 'passed', output: run(argv) }]));
for (const source of sourceFiles) assert.equal(sha(await fs.readFile(path.join(repo, source.path))), source.sha256, `Source changed during construction: ${source.path}`);
for (const image of imageFiles) assert.equal(sha(await fs.readFile(path.join(repo, image.path))), image.sha256, `Image changed during construction: ${image.path}`);
await fs.writeFile(path.join(outputDir, 'workbook-qa.json'), json(report));
await fs.writeFile(path.join(outputDir, 'workbook-saved-checks.json'), json(report.savedChecks));
if (mode === '--final') {
  await fs.copyFile(output, delivered);
  await fs.writeFile(path.join(here, 'workbook-qa.json'), json(report));
  await fs.writeFile(path.join(here, 'workbook-input.json'), json({ date: '2026-12-14', sourceFiles, qaState, assets, missingCounts: report.missingCounts }));
  for (const file of ['workbook-ooxml-check.json', 'workbook-saved-checks.json']) await fs.copyFile(path.join(outputDir, file), path.join(here, file));
  for (const view of views) await fs.copyFile(path.join(outputDir, 'previews', view.label + '.png'), path.join(here, 'workbook-previews', view.label + '.png'));
}
console.log(json({ status: 'workbook_prepared', mode, path: mode === '--final' ? delivered : output, outputSha256: report.outputSha256, bytes: report.outputBytes, counts: expected }));
