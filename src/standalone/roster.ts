import { HAZBIN_DIRECTORY_PROFILES } from '../data/hazbin-directory';
import { HELLUVA_CHARACTERS, type HelluvaCharacterProfile } from '../expansions/helluva-boss/data';
import { getCombatSpriteAsset } from '../lib/character-sprites';
import { toHazbinArenaCharacter } from '../lib/hazbin-arena-fighters';
import { FIGHTER_PROFILES, getExhibitionFighterProfile, type FighterProfile } from '../lib/pentagram-fighters';
import { INFERNAL_ACTION_POSES, INFERNAL_STANCES } from '../lib/infernal-appearances';
import type { Character, TimelineState } from '../types';

export interface StandaloneFighter {
  character: Character;
  profile: FighterProfile;
  kitKind: 'individual' | 'exhibition';
  franchise: 'Hazbin Hotel' | 'Helluva Boss';
  source: string;
  spoiler: 'season_1' | 'season_2';
}

// These are original, balanced exhibition kits. Names and motifs refer to the
// series; damage, range, timing and match outcomes are game-design adaptations.
const HAZBIN_EXHIBITION_PROFILES: Readonly<Record<string, FighterProfile>> = {
  ...FIGHTER_PROFILES,
  vaggie: { ...FIGHTER_PROFILES.vaggie, signature: 'line-guard' },
  hz_mimzy: {
    id: 'hz_mimzy', signature: 'encore-heel', style: 'Charleston à contretemps', archetype: 'Feinte et reprise de rythme',
    combatStyle: 'trickster', evidence: 'motif', power: 10, range: 55, speed: 83, guard: 48,
    tensionGain: 20, basicMove: 'Talonnade syncopée', heavyMove: 'Tour de piste', specialMove: 'Rappel à contretemps',
  },
  hz_katie_killjoy: {
    id: 'hz_katie_killjoy', style: 'Interruption d’antenne', archetype: 'Feinte et reprise courte',
    combatStyle: 'trickster', evidence: 'motif', power: 11, range: 60, speed: 74, guard: 50,
    tensionGain: 18, basicMove: 'Revers d’antenne', heavyMove: 'Coupure de plateau', specialMove: 'Dernière réplique',
  },
  hz_tom_trench: {
    id: 'hz_tom_trench', style: 'Repli de régie', archetype: 'Garde et riposte courte',
    combatStyle: 'guardian', evidence: 'motif', power: 10, range: 54, speed: 55, guard: 76,
    tensionGain: 16, basicMove: 'Poussée gantée', heavyMove: 'Contretemps de régie', specialMove: 'Reprise du direct',
  },
};

const HAZBIN_EXHIBITION_SOURCES: Readonly<Record<string, string>> = {
  hz_katie_killjoy: 'Hazbin Hotel · série, saison 1 — 666 News',
  hz_tom_trench: 'Hazbin Hotel · série, saison 1 — 666 News',
};

export const HELLUVA_COMBAT_PROFILES: Readonly<Record<string, FighterProfile>> = {
  hb_blitzo: { id: 'hb_blitzo', signature: 'service-exit', style: 'Improvisation I.M.P.', archetype: 'Pression polyvalente', combatStyle: 'balanced', evidence: 'onscreen', power: 13, range: 68, speed: 78, guard: 54, tensionGain: 16, basicMove: 'Coup de crosse', heavyMove: 'Rafale de couverture', specialMove: 'Assaut I.M.P.' },
  hb_moxxie: { id: 'hb_moxxie', style: 'Arsenal de précision', archetype: 'Contrôle à distance', combatStyle: 'zoner', evidence: 'onscreen', power: 12, range: 88, speed: 54, guard: 62, tensionGain: 16, basicMove: 'Riposte au pistolet', heavyMove: 'Tir de précision', specialMove: 'Plan de tir croisé' },
  hb_millie: { id: 'hb_millie', style: 'Fureur de Wrath', archetype: 'Combat rapproché', combatStyle: 'rushdown', evidence: 'onscreen', power: 15, range: 48, speed: 88, guard: 52, tensionGain: 18, basicMove: 'Taille rapide', heavyMove: 'Revers de hache', specialMove: 'Déchaînement de Wrath' },
  hb_loona: { id: 'hb_loona', style: 'Poursuite hellhound', archetype: 'Mobilité et griffes', combatStyle: 'rushdown', evidence: 'onscreen', power: 14, range: 52, speed: 90, guard: 48, tensionGain: 17, basicMove: 'Griffe courte', heavyMove: 'Bond prédateur', specialMove: 'Traque hellhound' },
  hb_stolas: { id: 'hb_stolas', style: 'Arts de la Goetia', archetype: 'Contrôle magique', combatStyle: 'zoner', evidence: 'onscreen', power: 16, range: 92, speed: 44, guard: 62, tensionGain: 12, basicMove: 'Geste astral', heavyMove: 'Sceau de passage', specialMove: 'Manifestation Goetia' },
  hb_striker: { id: 'hb_striker', style: 'Chasseur de primes', archetype: 'Duelliste à longue portée', combatStyle: 'duelist', evidence: 'onscreen', power: 15, range: 80, speed: 72, guard: 66, tensionGain: 13, basicMove: 'Frappe de couteau', heavyMove: 'Ligne de mire', specialMove: 'Contrat du chasseur' },
  hb_verosika: { id: 'hb_verosika', style: 'Présence de scène', archetype: 'Feintes et pression', combatStyle: 'trickster', evidence: 'motif', power: 11, range: 70, speed: 78, guard: 54, tensionGain: 19, basicMove: 'Pas de scène', heavyMove: 'Revers de micro', specialMove: 'Rappel de la vedette' },
  hb_fizzarolli: { id: 'hb_fizzarolli', style: 'Acrobatie mécanique', archetype: 'Allonge et feintes', combatStyle: 'trickster', evidence: 'motif', power: 10, range: 90, speed: 84, guard: 42, tensionGain: 19, basicMove: 'Revers articulé', heavyMove: 'Extension acrobatique', specialMove: 'Dernier tour de piste' },
  hb_asmodeus: { id: 'hb_asmodeus', style: 'Maître du cabaret', archetype: 'Pression de boss', combatStyle: 'boss', evidence: 'motif', power: 18, range: 80, speed: 48, guard: 78, tensionGain: 12, basicMove: 'Balayage royal', heavyMove: 'Entrée théâtrale', specialMove: 'Rideau d’Ozzie' },
  hb_beelzebub: { id: 'hb_beelzebub', style: 'Reine de la fête', archetype: 'Mobilité de boss', combatStyle: 'boss', evidence: 'motif', power: 16, range: 74, speed: 76, guard: 58, tensionGain: 14, basicMove: 'Élan festif', heavyMove: 'Tourbillon royal', specialMove: 'Apogée de la fête' },
  hb_crimson: { id: 'hb_crimson', style: 'Patron de Greed', archetype: 'Pression méthodique', combatStyle: 'bruiser', evidence: 'motif', power: 15, range: 66, speed: 44, guard: 76, tensionGain: 14, basicMove: 'Coup d’intimidation', heavyMove: 'Revers du parrain', specialMove: 'Embuscade de Greed' },
  hb_sallie_may: {
    id: 'hb_sallie_may', signature: 'ranch-gate', style: 'Aplomb du ranch', archetype: 'Contrôle au sol et punition',
    combatStyle: 'bruiser', evidence: 'motif', power: 16, range: 57, speed: 56, guard: 77,
    tensionGain: 14, basicMove: 'Coup de botte', heavyMove: 'Barrière du ranch', specialMove: 'Dernière cloche de Wrath',
  },
  hb_andrealphus: { id: 'hb_andrealphus', style: 'Noblesse de glace', archetype: 'Contrôle de boss', combatStyle: 'zoner', evidence: 'onscreen', power: 17, range: 88, speed: 50, guard: 68, tensionGain: 12, basicMove: 'Pointe de glace', heavyMove: 'Arche de givre', specialMove: 'Domaine gelé' },
  hb_stella: {
    id: 'hb_stella', style: 'Aplomb du salon', archetype: 'Pression au sol et revers',
    combatStyle: 'bruiser', evidence: 'motif', power: 14, range: 64, speed: 50, guard: 70,
    tensionGain: 14, basicMove: 'Revers de paume', heavyMove: 'Pas impérieux', specialMove: 'Éclat du salon',
  },
  hb_mammon: {
    id: 'hb_mammon', style: 'Promoteur du spectacle', archetype: 'Pression large et lente',
    combatStyle: 'boss', evidence: 'motif', power: 17, range: 74, speed: 40, guard: 80,
    tensionGain: 12, basicMove: 'Paume de rappel', heavyMove: 'Balayage du promoteur', specialMove: 'Final du promoteur',
  },
  // Motif-based exhibition choreography only. These kits assert no new powers.
  hb_vortex: {
    id: 'hb_vortex', style: 'Protection rapprochée', archetype: 'Garde et contrôle au sol',
    combatStyle: 'guardian', evidence: 'motif', power: 15, range: 58, speed: 56, guard: 82,
    tensionGain: 14, basicMove: 'Paume de contrôle', heavyMove: 'Revers de protection', specialMove: 'Passage dégagé',
  },
  hb_glitz: {
    id: 'hb_glitz', style: 'Cadence de concours', archetype: 'Feintes et changements de rythme',
    combatStyle: 'trickster', evidence: 'motif', power: 12, range: 68, speed: 84, guard: 48,
    tensionGain: 18, basicMove: 'Pas croisé', heavyMove: 'Revers de scène', specialMove: 'Volte du rappel',
  },
  hb_glam: {
    id: 'hb_glam', style: 'Précision de scène', archetype: 'Placement et contretemps',
    combatStyle: 'duelist', evidence: 'motif', power: 13, range: 64, speed: 78, guard: 56,
    tensionGain: 17, basicMove: 'Appui pivoté', heavyMove: 'Balayage dansé', specialMove: 'Dernier temps',
  },
};

function helluvaCharacter(source: HelluvaCharacterProfile): Character {
  const species = source.species.toLowerCase();
  const type = species.includes('cherub') ? 'angel'
    : species.includes('sinner') ? 'sinner'
    : /imp|hellborn|hellhound|goeti|ars goetia|deadly sin|succubus|incubus/.test(species) ? 'hellborn' : 'unknown';
  return {
    id: source.id, name: source.name, alias: source.alias, type, rank: 'unknown',
    role: 'external', status: 'external', riskLevel: 'high', charlieTrust: 0,
    rehabProgress: 0, rehabTracked: false, operationalDataStatus: 'simulation_au',
    contracts: [], notes: 'Standalone exhibition; not part of the hotel save.',
    canonStatus: 'canon', timelineScope: 'custom', sourceRef: source.sourceRef,
    spoilerLevel: source.spoilerScope === 'season_1' ? 'season_1' : 'season_2',
    description: source.description,
  };
}

function exhibitionKit(character: Character): FighterProfile {
  return {
    ...getExhibitionFighterProfile(character),
    style: 'Exhibition · simulation AU', archetype: 'Polyvalence',
    basicMove: 'Contact rapide', heavyMove: 'Percée lourde', specialMove: 'Relance d’exhibition',
  };
}

export const STANDALONE_ROSTER: readonly StandaloneFighter[] = [
  ...HAZBIN_DIRECTORY_PROFILES.filter(source => source.assetStatus === 'ready').map((source): StandaloneFighter => {
    const character = toHazbinArenaCharacter(source);
    const individual = HAZBIN_EXHIBITION_PROFILES[source.id];
    return {
      character, profile: individual ?? exhibitionKit(character), kitKind: individual ? 'individual' : 'exhibition',
      franchise: 'Hazbin Hotel', source: HAZBIN_EXHIBITION_SOURCES[source.id] ?? source.sourceLabel,
      spoiler: source.timeline === 'season_1' || source.timeline === 'pilot_legacy' ? 'season_1' : 'season_2',
    };
  }),
  ...HELLUVA_CHARACTERS.map((source): StandaloneFighter => {
    const character = helluvaCharacter(source);
    const individual = HELLUVA_COMBAT_PROFILES[source.id];
    return {
      character, profile: individual ?? exhibitionKit(character), kitKind: individual ? 'individual' : 'exhibition',
      franchise: 'Helluva Boss', source: source.sourceRef,
      spoiler: source.spoilerScope === 'season_1' ? 'season_1' : 'season_2',
    };
  }),
].filter(fighter => Boolean(getCombatSpriteAsset(fighter.character.id)));

export const STANDALONE_FIGHTER_IDS = STANDALONE_ROSTER.map(fighter => fighter.character.id);
export const STANDALONE_BOSS_IDS = ['alastor', 'lucifer', 'adam', 'vox', 'hb_striker', 'hb_asmodeus', 'hb_beelzebub', 'hb_andrealphus', 'hb_mammon'];
export const STANDALONE_TIMELINE: TimelineState = { current: 'custom', hideSpoilers: false, spoilerLevel: 'season_2', hotelState: 'rebuilt' };
export function getStandaloneFighter(id: string): StandaloneFighter | undefined {
  return STANDALONE_ROSTER.find(fighter => fighter.character.id === id);
}

const AUTHORED_PORTRAIT_IDS = new Set(['hz_katie_killjoy', 'hz_tom_trench', 'hb_mammon', 'hb_vortex', 'hb_glitz', 'hb_glam']);

/** Reuse the reviewed full-body READY without changing the hotel portrait registry. */
export function getStandalonePortrait(id: string): string | undefined {
  return (AUTHORED_PORTRAIT_IDS.has(id) ? INFERNAL_ACTION_POSES[id]?.ready : undefined)
    ?? getCombatSpriteAsset(id)?.portrait;
}

/** Full-body preview for the default appearance when an individual pose exists. */
export function getStandaloneReadyArt(id: string): string | undefined {
  return INFERNAL_ACTION_POSES[id]?.ready ?? INFERNAL_STANCES[id];
}
