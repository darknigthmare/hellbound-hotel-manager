import reserveCatalogue from '../../art/infernal-versus/production/reserve-assets.json' with { type: 'json' };
import { HELLUVA_CHARACTERS } from '../expansions/helluva-boss/data';

export type ReserveKind = 'character_base' | 'support_base' | 'enemy_base' | 'costume_base' | 'narrative_archive' | 'projectile' | 'prop' | 'machine';
export interface ReserveAsset {
  id: string;
  name: string;
  kind: ReserveKind;
  franchise?: 'Hazbin Hotel' | 'Helluva Boss';
  continuity?: 'simulation_au' | 'season_1' | 'season_2' | 'season_3' | 'legacy_concept_2015' | 'legacy_concept_2017' | 'legacy_concept_2019' | 'pilot_legacy' | 'season_1_storybook' | 'production_model_undated' | 'official_merchandise_undated' | 'official_short_2026';
  spoilerScope?: 'season_1' | 'season_2' | 'season_3';
  frameCoverage?: 'bust' | 'full_body' | 'full_object';
  runtimeStatus?: 'reserve' | 'selectable_costume' | 'stage_scenery';
  sourceIdentityId?: string | null;
  /** Native drawing direction; the combat renderer normalizes it per side. */
  facing?: 'left' | 'right';
  sourceWorkTitle?: string;
  reference: string;
  export: string;
  dimensions: number[];
  references: { url: string; kind: string; episode?: string; title?: string }[];
  fidelityNotes: string[];
}
export const reserveAssets = reserveCatalogue.assets as ReserveAsset[];

/** Incarnation-specific evidence takes priority over a character's first appearance. */
export function reserveSpoilerScope(asset: ReserveAsset): 'season_1' | 'season_2' | 'season_3' {
  if (asset.spoilerScope) return asset.spoilerScope;
  const evidence = [asset.reference, ...asset.references.map(reference => reference.episode ?? reference.title ?? '')].join(' ');
  if (/\bS3(?:\s*E\d+)?\b|\b(?:saison|season)\s*3\b/i.test(evidence)) return 'season_3';
  if (/\bS2\s*E|\b(?:saison|season)\s*2\b/i.test(evidence)) return 'season_2';
  if (/\bS1\s*E|\b(?:saison|season)\s*1\b/i.test(evidence)) return 'season_1';
  const character = HELLUVA_CHARACTERS.find(candidate => candidate.id === asset.sourceIdentityId);
  if (character) return character.spoilerScope === 'season_1' ? 'season_1' : 'season_2';
  // Unknown chronology is hidden by the stricter content filter.
  return 'season_2';
}

/** Full figures and alternate costumes can share their owner's combat kit.
 * Narrative illustrations, props and objects retain their gallery roles. */
export function isReserveCombatAppearance(asset: ReserveAsset): boolean {
  return Boolean(asset.sourceIdentityId && asset.runtimeStatus === 'reserve' && asset.frameCoverage !== 'bust'
    && (asset.kind === 'character_base' || asset.kind === 'support_base' || asset.kind === 'enemy_base' || asset.kind === 'costume_base')
    && reserveSpoilerScope(asset) !== 'season_3');
}
