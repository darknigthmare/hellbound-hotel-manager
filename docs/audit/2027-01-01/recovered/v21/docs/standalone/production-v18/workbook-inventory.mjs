import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const baselineCommit = '2e85507976a3448e0e881f6eaa7678f7015705f7';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const load = async relative => {
  const bytes = await fs.readFile(path.join(repo, relative));
  return { relativePath: relative, sha256: hash(bytes), bytes: bytes.length, data: JSON.parse(bytes) };
};
const registrySource = await load('docs/standalone/production-v17/delivery-register.json');
const planSource = await load('docs/standalone/extension-plan.json');
const register = registrySource.data, plan = planSource.data, remaining = register.remaining;
const countBy = (rows, key) => Object.fromEntries(
  [...rows.reduce((counts, row) => {
    const value = typeof key === 'function' ? key(row) : row[key];
    const label = value == null || value === '' ? 'not_recorded' : String(value);
    counts.set(label, (counts.get(label) ?? 0) + 1);
    return counts;
  }, new Map())].sort(([a], [b]) => a.localeCompare(b))
);
const idOf = item => typeof item === 'string' ? item : item.id ?? item.targetId ?? item.sourceIdentityId;
const unique = array => [...new Set(array.filter(Boolean))];
const references = item => unique([
  ...(Array.isArray(item?.referenceUrls) ? item.referenceUrls : []),
  ...(Array.isArray(item?.sourceUrls) ? item.sourceUrls : []),
  ...(Array.isArray(item?.references) ? item.references.map(ref => typeof ref === 'string' ? ref : ref.url) : []),
]).filter(url => typeof url === 'string');
const qualification = item => {
  const keys = Object.keys(item).filter(key => /^qualificationV\d+$/.test(key)).sort((a, b) => Number(b.slice(14)) - Number(a.slice(14)));
  const field = keys[0];
  return field ? { field, ...item[field] } : null;
};
const roster = new Map(plan.roster.map(row => [row.id, row]));
const noRetryFields = Object.entries(remaining).filter(([key, value]) => /^noRetryTargetIds(?:V\d+)?$/.test(key) && Array.isArray(value));
const noRetryIds = unique(noRetryFields.flatMap(([, items]) => items.map(idOf))).sort();
const noRetrySet = new Set(noRetryIds);
const reasonGroup = row => {
  if (noRetrySet.has(row.id)) return 'refus_consolide_aucune_relance';
  const status = row.status ?? '';
  if (/refusal|refused/.test(status)) return 'refus_ou_refus_connexe_conserve';
  if (/alias/.test(status)) return 'alias_ne_pas_compter_deux_fois';
  if (/retrieval_blocked|fetch_rate_limited/.test(status)) return 'acces_aux_references_limite';
  if (/cropped|occluded|occlusion|body_missing|lower_body_gap|hem_and_edges|whole_animatronic|feet|details_resolution|details_obscured|reference_incomplete/.test(status)) return 'cadrage_masquage_ou_details_insuffisants';
  if (/future_or_semi_canon|mentioned_only|legacy_pilot/.test(status)) return 'continuite_ou_visuel_a_qualifier';
  if (/identity|incarnation|reporter|press_group|group_view|crowd|wide_shot/.test(status)) return 'identite_ou_incarnation_non_resolue';
  return 'scene_ou_reference_specifique_a_qualifier';
};
const characters = remaining.characterReferenceGaps.map(item => {
  const row = typeof item === 'string' ? { id: item, status: 'not_recorded' } : item;
  const planned = roster.get(row.id);
  return {
    id: row.id, name: row.name ?? planned?.name ?? null, franchise: planned?.franchise ?? null,
    status: row.status ?? null, reasonGroup: reasonGroup(row),
    notes: row.notes ?? row.reason ?? null, nextEvidence: row.nextEvidence ?? null,
    noRetryConstraint: noRetrySet.has(row.id),
    directReferenceUrls: references(row), planSourceIds: planned?.source ?? null,
    planReference: planned?.reference ?? null,
    source: registrySource.relativePath + '#remaining.characterReferenceGaps:' + row.id,
  };
});
const characterIds = new Set(characters.map(row => row.id));
const environment = (remaining.environmentQualification ?? []).map(row => ({
  id: row.id, category: row.category, status: row.status, notes: row.notes ?? null,
  nextEvidence: row.nextEvidence ?? null, directReferenceUrls: references(row),
  noRetryConstraint: noRetrySet.has(row.id),
  source: registrySource.relativePath + '#remaining.environmentQualification:' + row.id,
}));
const variants = plan.variants.map(row => {
  const q = qualification(row);
  return {
    id: row.id, fighter: row.fighter, name: row.name, type: row.type, status: row.status,
    reference: row.reference ?? null, requirements: row.requirements ?? null,
    currentStaticCoverage: row.currentStaticCoverage ?? null,
    hasStaticProductionField: Boolean(row.staticProduction),
    recordedStaticExport: row.staticProduction?.export ?? null,
    recordedFrameCoverage: row.staticProduction?.frameCoverage ?? null,
    latestQualificationField: q?.field ?? null, latestQualificationStatus: q?.status ?? null,
    latestQualificationNotes: q?.notes ?? null, directQualificationReferenceUrls: references(q),
    source: planSource.relativePath + '#variants:' + row.id,
  };
});
const stages = plan.stages.map(row => ({
  id: row.id, name: row.name, status: row.status, runtimeId: row.runtimeId ?? null,
  recordedAsset: row.asset ?? null, hasStaticProductionField: Boolean(row.staticProduction),
  currentStaticCoverage: row.currentStaticCoverage ?? null, acceptance: row.acceptance ?? null,
  source: planSource.relativePath + '#stages:' + row.id,
}));
const technicalGaps = (remaining.technicalReferenceGaps ?? []).map(idOf);
const stageGaps = (remaining.stageReferenceGaps ?? []).map(idOf);
const personalGaps = (remaining.personalIllustrations ?? []).map(idOf);
const refusalRows = noRetryIds.map(id => ({
  id, catalogueIdentity: roster.has(id), inCurrentCharacterGapList: characterIds.has(id),
  inTechnicalGapList: technicalGaps.includes(id), inPersonalIllustrationGapList: personalGaps.includes(id),
  environmentCategory: environment.find(row => row.id === id)?.category ?? null,
  sourceFields: noRetryFields.filter(([, list]) => list.map(idOf).includes(id)).map(([key]) => key),
}));
const additionalPlanRefusalQualifications = ['roster', 'variants', 'techniques', 'stages'].flatMap(section => plan[section].flatMap(row => {
  const q = qualification(row);
  if (!q || !/refus|refused|no_retry/.test(q.status ?? '') || noRetrySet.has(row.id)) return [];
  return [{ section, id: row.id, name: row.name, qualificationField: q.field, status: q.status, notes: q.notes ?? null, sourceRegister: q.register ?? null, source: planSource.relativePath + '#' + section + ':' + row.id }];
}));
const staleCountNotes = (remaining.limitations ?? []).filter(note => /100 IDs|99 identit/.test(note));
const inventory = {
  schemaVersion: 1, edition: 'V18', status: 'baseline_documentary_inventory_not_a_delivery_register',
  createdAt: new Date().toISOString(), baselineCommit,
  sources: [registrySource, planSource].map(({ relativePath, sha256, bytes }) => ({ relativePath, sha256, bytes })),
  scope: 'Inventory of the frozen V17 register and local extension-plan snapshot. No new artwork, browser validation or external reference verification is claimed.',
  authoritativeCurrentCounts: register.cumulativeCounts,
  characters: {
    catalogueIdsWithoutStandaloneBase: characters.length,
    distinctProductionIdentitiesWithoutStandaloneBase: register.cumulativeCounts.distinctProductionIdentitiesWithoutStandaloneBase,
    byStatus: countBy(characters, 'status'), byReasonGroup: countBy(characters, 'reasonGroup'),
    byFranchise: countBy(characters, 'franchise'), withDirectReferenceUrlsInGapRows: characters.filter(row => row.directReferenceUrls.length).length,
    exactConsolidatedNoRetryIdOverlap: characters.filter(row => row.noRetryConstraint).length,
    referenceCaution: 'A gap row without a direct URL may refer to sources in the plan, prior registers or archived research. It is not proof that no reference exists.',
    reasonClassification: 'Derived grouping of recorded status strings, with exact consolidated no-retry ID membership taking precedence. The raw recorded statuses and notes remain available per row.',
    rows: characters,
  },
  refusals: {
    consolidatedNoRetryTargets: noRetryIds.length,
    sourceFieldLengths: Object.fromEntries(noRetryFields.map(([key, list]) => [key, list.length])),
    rows: refusalRows,
    additionalPlanRefusalQualifications,
    caution: 'Historical refusal constraints are retained. This inventory neither retries nor authorizes a new attempt. Targets overlap character, costume, technical and narrative lists. The consolidated 30-ID list is not exhaustive of every refusal mention: additional plan qualifications are recorded separately without assuming alias equivalence.',
  },
  costumesAndVariants: {
    plannedRecords: variants.length, byStatus: countBy(variants, 'status'),
    recordsWithStaticProductionField: variants.filter(row => row.hasStaticProductionField).length,
    distinctRecordedStaticExports: unique(variants.map(row => row.recordedStaticExport)).length,
    recordsWithoutStaticProductionField: variants.filter(row => !row.hasStaticProductionField).length,
    caution: 'Partiel can include a delivered static drawing with animated atlases or transitions still absent. Shared drawings and variant aliases prevent treating record counts as unique missing drawings.',
    rows: variants,
  },
  technical: {
    declaredReferenceGapIds: technicalGaps,
    environmentQualificationRows: environment.filter(row => ['machine', 'projectile'].includes(row.category)),
    gameplayTechniqueRecords: plan.techniques.length, gameplayTechniqueStatuses: countBy(plan.techniques, 'status'),
    gameplayTechniqueRuntimeFlags: countBy(plan.techniques, row => row.runtime),
    gameplayTechniqueRecordsMarkedRuntimeNon: plan.techniques.filter(row => row.runtime === 'Non').map(row => ({ id: row.id, fighter: row.fighter, name: row.name, status: row.status, reference: row.reference, source: row.source })),
    caution: 'Gameplay technique records and runtime flags are not counts of unique missing static images. The six named technical-reference gaps are a separate register list.',
  },
  stages: {
    plannedRecords: stages.length, registeredRuntimeStages: register.cumulativeCounts.activeStages,
    byPlanStatus: countBy(stages, 'status'), declaredReferenceGapIds: stageGaps,
    partiallyCoveredPlannedStageIds: remaining.partiallyCoveredPlannedStages ?? [],
    partiallyCoveredPlannedStageDetails: remaining.partiallyCoveredPlannedStageDetails ?? [],
    environmentQualificationRows: environment.filter(row => row.category === 'stage'),
    caution: 'A planned location may map to several runtime stages, or only to a specific room. Forty-five plan records and fifty-one registered stages are different units.',
    rows: stages,
  },
  additionalLedger: {
    environmentQualificationRows: environment, environmentByCategory: countBy(environment, 'category'), environmentByStatus: countBy(environment, 'status'),
    personalIllustrationGapIds: personalGaps, personalIllustrationStatus: remaining.personalIllustrationsStatus ?? null,
    inheritedRuntimeValidationGaps: remaining.runtimeValidationGaps ?? [],
    caution: 'An inherited runtime-validation gap is retained as a historical ledger item; this inventory does not claim to re-run that acceptance scope.',
  },
  cautions: [
    'These lists overlap and must not be added to obtain a grand total of missing drawings.',
    'The current V17 cumulative count is 94 catalogue IDs / 93 identities without a standalone base. Older limitation prose is retained as history, not used as a current count.',
    'The presence of a reference, catalogue row, portrait, prop or partial costume does not establish full-body coverage, a playable kit or completion.',
    'V18 delivery counts remain unknown. No V18 production register or final workbook has been created by this preparation.',
    'This continuation is static art only; animation and animated transition gaps remain outside the wave.',
  ],
  detectedHistoricalCountProse: staleCountNotes,
};
await fs.writeFile(path.join(here, 'workbook-coverage-inventory.json'), JSON.stringify(inventory, null, 2) + '\n');
const table = (headers, rows) => '| ' + headers.join(' | ') + ' |\n| ' + headers.map(() => '---').join(' | ') + ' |\n' + rows.map(row => '| ' + row.map(value => String(value ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ')).join(' | ') + ' |').join('\n');
const reasonLabels = {
  acces_aux_references_limite: 'Accès aux références limité',
  alias_ne_pas_compter_deux_fois: 'Alias : ne pas compter deux fois',
  cadrage_masquage_ou_details_insuffisants: 'Cadrage, masquage ou détails insuffisants',
  continuite_ou_visuel_a_qualifier: 'Continuité ou visuel à qualifier',
  identite_ou_incarnation_non_resolue: 'Identité ou incarnation non résolue',
  refus_consolide_aucune_relance: 'Refus consolidé : aucune relance',
  refus_ou_refus_connexe_conserve: 'Refus ou refus connexe conservé',
  scene_ou_reference_specifique_a_qualifier: 'Scène ou référence spécifique à qualifier',
};
const lines = [
  '# Inventaire documentaire avant V18', '',
  'Cet inventaire photographie le registre V17 et le plan local. Il ne constitue ni une livraison V18, ni une nouvelle vérification des références externes. Le détail de chaque ligne et les empreintes des sources figurent dans workbook-coverage-inventory.json.', '',
  '## Périmètres à garder distincts', '',
  table(['Périmètre', 'État enregistré', 'Lecture correcte'], [
    ['Bases de personnages', characters.length + ' IDs / ' + register.cumulativeCounts.distinctProductionIdentitiesWithoutStandaloneBase + ' identités sans base', 'Portraits et archives partielles ne ferment pas ces lacunes.'],
    ['Contraintes de refus', noRetryIds.length + ' cibles consolidées', 'Chevauche les autres listes ; aucune relance autorisée par cet inventaire.'],
    ['Costumes et variantes', variants.length + ' fiches, ' + variants.filter(row => row.hasStaticProductionField).length + ' avec champ staticProduction', 'Partiel comprend aussi des dessins livrés dont animation ou transition manque.'],
    ['Références techniques', technicalGaps.length + ' cibles nommées', 'Distinct des ' + plan.techniques.length + ' fiches de techniques de gameplay.'],
    ['Décors précis', stageGaps.length + ' références manquantes', 'À distinguer des ensembles partiellement couverts.'],
    ['Ensembles de décors', (remaining.partiallyCoveredPlannedStages ?? []).length + ' lieux partiellement couverts', 'Une salle livrée ne couvre pas tout un lieu.'],
    ['Illustrations personnelles', personalGaps.length + ' cibles', remaining.personalIllustrationsStatus],
  ]), '',
  'Les listes se recoupent. Aucun total général de dessins manquants n’est déduit de leur somme.', '',
  '## Raisons des lacunes de base', '',
  'Regroupement documentaire dérivé des statuts enregistrés et des IDs de refus consolidés ; les libellés exacts restent dans le JSON.', '',
  table(['Groupe de raisons', 'IDs'], Object.entries(inventory.characters.byReasonGroup).map(([key, count]) => [reasonLabels[key], count])), '',
  'Seulement ' + inventory.characters.withDirectReferenceUrlsInGapRows + ' lignes de lacune contiennent directement une URL. Les autres peuvent renvoyer aux sources du plan, à des registres antérieurs ou aux recherches archivées : ce nombre ne mesure pas l’absence globale de références.', '',
  '## Costumes et variantes', '',
  table(['Statut brut du plan', 'Fiches'], Object.entries(inventory.costumesAndVariants.byStatus)), '',
  inventory.costumesAndVariants.recordsWithoutStaticProductionField + ' fiches n’ont pas de champ staticProduction ; cette absence de champ doit être recoupée avec leur qualification et leur couverture actuelle avant de les appeler des dessins manquants. Les ' + inventory.costumesAndVariants.recordsWithStaticProductionField + ' champs existants renvoient à ' + inventory.costumesAndVariants.distinctRecordedStaticExports + ' exports statiques distincts enregistrés.', '',
  table(['ID sans champ staticProduction', 'Personnage', 'Variante', 'Statut', 'Dernière qualification'], variants.filter(row => !row.hasStaticProductionField).map(row => [row.id, row.fighter, row.name, row.status, row.latestQualificationStatus ?? 'Non renseignée'])), '',
  '## Cibles techniques et décors', '',
  table(['Liste du registre', 'IDs'], [
    ['Références techniques', technicalGaps.join(', ')],
    ['Références de décors', stageGaps.join(', ')],
    ['Lieux partiellement couverts', (remaining.partiallyCoveredPlannedStages ?? []).join(', ')],
    ['Illustrations personnelles', personalGaps.join(', ')],
  ]), '',
  'Le plan comporte ' + stages.length + ' fiches de lieux ; le registre compte ' + register.cumulativeCounts.activeStages + ' arènes runtime. Ce sont des unités différentes. Les ' + plan.techniques.length + ' fiches de gameplay comportent ' + (inventory.technical.gameplayTechniqueRuntimeFlags.Non ?? 0) + ' marqueurs runtime « Non » ; ces marqueurs ne quantifient pas des illustrations statiques.', '',
  '## Registre des refus conservés', '',
  table(['Cible', 'Dans les lacunes de base', 'Dans les illustrations personnelles'], refusalRows.map(row => [row.id, row.inCurrentCharacterGapList ? 'Oui' : 'Non', row.inPersonalIllustrationGapList ? 'Oui' : 'Non'])), '',
  'La liste de 30 IDs ne résume pas toutes les mentions de refus du plan. Les qualifications explicites suivantes sont conservées séparément, sans déduire une équivalence entre identifiants :', '',
  table(['Section', 'ID', 'Cible', 'Statut', 'Registre source'], additionalPlanRefusalQualifications.map(row => [row.section, row.id, row.name, row.status, row.sourceRegister])), '',
  '## Sources et limites', '',
  table(['Source locale', 'SHA-256'], inventory.sources.map(source => [source.relativePath, source.sha256])), '',
  'Baseline publiée : ' + baselineCommit + '. Des notes historiques parlent encore de 100 IDs / 99 identités ; le compteur courant du registre V17 est 94 / 93. Les anciennes notes restent des archives et ne remplacent pas ce compteur.', '',
  'Aucun dessin, essai de génération, kit jouable, cycle animé ou contrôle navigateur V18 n’est déduit de cet inventaire. Les manquants d’animation et les transitions restent hors du lot statique.', '',
];
await fs.writeFile(path.join(here, 'workbook-coverage-inventory.md'), lines.join('\n'));
console.log(JSON.stringify({
  status: inventory.status, characters: characters.length, reasonGroups: inventory.characters.byReasonGroup,
  noRetryTargets: noRetryIds.length, noRetryCharacterOverlap: inventory.characters.exactConsolidatedNoRetryIdOverlap,
  variants: variants.length, variantsWithoutStaticField: inventory.costumesAndVariants.recordsWithoutStaticProductionField,
  technicalReferenceGaps: technicalGaps.length, stageReferenceGaps: stageGaps.length,
}, null, 2));
