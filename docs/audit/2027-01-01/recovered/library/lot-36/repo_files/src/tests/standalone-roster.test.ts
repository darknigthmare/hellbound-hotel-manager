import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { HAZBIN_DIRECTORY_PROFILES } from '../data/hazbin-directory';
import { HELLUVA_CHARACTERS } from '../expansions/helluva-boss/data';
import { CHARACTER_SPRITES, HELLUVA_CHARACTER_SPRITES, getCharacterSpriteSheet, getCharacterSpriteAsset, getCombatSpriteAsset, HAZBIN_SUPPLEMENTAL_ANIMATION_BANKS } from '../lib/character-sprites';
import { STANDALONE_BOSS_IDS, STANDALONE_FIGHTER_IDS, STANDALONE_ROSTER, HELLUVA_COMBAT_PROFILES } from '../standalone/roster';
import { getInfernalCostume, costumePose } from '../lib/infernal-appearances';
import { isReserveCombatAppearance, reserveAssets, reserveSpoilerScope } from '../lib/infernal-reserve';
import { createCombatState, getCombatMoveInfo, resolveCombatAttack, stepCombat } from '../lib/pentagram-combat';
import { getCombatAnimationFrame } from '../lib/pentagram-animation';
import { buildCombatantDefinition, FIGHTER_PROFILES } from '../lib/pentagram-fighters';

const hazbinIds = ['charlie', 'vaggie', 'angeldust', 'alastor', 'husk', 'niffty', 'sirpentious', 'lucifer', 'cherribomb', 'vox', 'valentino', 'velvette', 'adam', 'emily', 'sera', 'lute', 'carmilla', 'rosie', 'zestial', 'zeezi', 'baxter', 'abel', 'hz_mimzy', 'hz_katie_killjoy', 'hz_tom_trench'];
const helluvaIds = ['hb_blitzo', 'hb_moxxie', 'hb_millie', 'hb_loona', 'hb_stolas', 'hb_striker', 'hb_verosika', 'hb_fizzarolli', 'hb_asmodeus', 'hb_beelzebub', 'hb_crimson', 'hb_andrealphus', 'hb_sallie_may', 'hb_stella', 'hb_mammon', 'hb_vortex', 'hb_glitz', 'hb_glam'];

describe('standalone exhibition roster', () => {
  it('registers each installed combat atlas row once and keeps individually authored kits', () => {
    const expectedIds = [...Object.keys(CHARACTER_SPRITES), ...Object.keys(HELLUVA_CHARACTER_SPRITES)];
    expect([...STANDALONE_FIGHTER_IDS].sort()).toEqual(expectedIds.sort());
    expect(new Set(STANDALONE_FIGHTER_IDS).size).toBe(STANDALONE_FIGHTER_IDS.length);
    expect(STANDALONE_FIGHTER_IDS).toEqual(expect.arrayContaining([...hazbinIds, ...helluvaIds]));
    expect(Object.keys(HELLUVA_COMBAT_PROFILES).sort()).toEqual([...helluvaIds].sort());
    for (const fighter of STANDALONE_ROSTER) {
      const source = fighter.franchise === 'Hazbin Hotel'
        ? HAZBIN_DIRECTORY_PROFILES.find(profile => profile.id === fighter.character.id)
        : HELLUVA_CHARACTERS.find(profile => profile.id === fighter.character.id);
      expect(fighter.character.name).toBe(source?.name);
      expect(fighter.profile.id).toBe(fighter.character.id);
      expect(fighter.source.length).toBeGreaterThan(0);
      expect(fighter.character.operationalDataStatus).toBe('simulation_au');
      expect(fighter.character.rehabTracked).toBe(false);
      for (const value of [fighter.profile.power, fighter.profile.range, fighter.profile.speed, fighter.profile.guard, fighter.profile.tensionGain]) expect(Number.isFinite(value)).toBe(true);
      for (const value of [fighter.profile.basicMove, fighter.profile.heavyMove, fighter.profile.specialMove]) expect(value.trim().length).toBeGreaterThan(0);
    }
  });

  it('isolates motif-based exhibition kits from hotel profiles and canon power claims', () => {
    for (const id of ['hz_katie_killjoy', 'hz_tom_trench', 'hb_stella', 'hb_mammon', 'hb_vortex', 'hb_glitz', 'hb_glam']) {
      const fighter = STANDALONE_ROSTER.find(entry => entry.character.id === id)!;
      expect(fighter.profile.evidence).toBe('motif');
      expect(FIGHTER_PROFILES[id]).toBeUndefined();
      expect(fighter.character.operationalDataStatus).toBe('simulation_au');
      expect(fighter.profile.signature).toBeUndefined();
    }
    for (const id of ['hz_katie_killjoy', 'hz_tom_trench']) {
      const directory = HAZBIN_DIRECTORY_PROFILES.find(entry => entry.id === id)!;
      expect(directory.fighterEligible).toBe(false);
      expect(directory.existingOperationalProfile).toBe(false);
    }
  });

  it('resolves all portraits and eight authored combat banks to actual PNGs', () => {
    const checked = new Set<string>();
    for (const fighter of STANDALONE_ROSTER) {
      const sprite = getCombatSpriteAsset(fighter.character.id)!;
      expect(sprite.animationSetId).toBe('eight-bank-combat-v4');
      expect(sprite.row).toBeGreaterThanOrEqual(0);
      expect(sprite.row).toBeLessThan(4);
      const paths = [sprite.sheet, ...HAZBIN_SUPPLEMENTAL_ANIMATION_BANKS.map(bank => sprite.animationSheets[bank])];
      expect(new Set(paths).size).toBe(8);
      for (const path of [sprite.portrait, ...paths]) {
        if (checked.has(path)) continue;
        checked.add(path);
        const local = resolve(process.cwd(), 'public', path.replace(/^\//, ''));
        expect(existsSync(local), local).toBe(true);
        const data = readFileSync(local);
        expect(data.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
        if (paths.includes(path)) expect([data.readUInt32BE(16), data.readUInt32BE(20)]).toEqual([1536, 1024]);
      }
    }
  });

  it('uses honest, stable Helluva cinematic fallbacks without altering the hotel registry', () => {
    for (const id of helluvaIds) {
      const sprite = getCombatSpriteAsset(id)!;
      expect(getCombatSpriteAsset(id)).toBe(sprite);
      expect(sprite.cinematicFallback).toBe(true);
      expect(sprite.cinematicSheets).toEqual({ intro: sprite.sheet, victory: sprite.sheet, draw: sprite.sheet });
      expect(getCharacterSpriteAsset(id)).toBeUndefined();
    }
    expect(getCombatSpriteAsset('charlie')).toBe(getCharacterSpriteAsset('charlie'));
    expect(getCombatSpriteAsset('not-a-fighter')).toBeUndefined();
  });

  it('plays every atlas row on both sides through movement, a landed strike and a rendered hit reaction', () => {
    const neutral = { left: false, right: false, guard: false };
    const closeIn = { one: { ...neutral, right: true }, two: { ...neutral, left: true } };
    const released = { one: neutral, two: neutral };
    for (const [index, left] of STANDALONE_ROSTER.entries()) {
      const right = STANDALONE_ROSTER[(index + 1) % STANDALONE_ROSTER.length];
      const one = buildCombatantDefinition(left.character, left.profile);
      const two = buildCombatantDefinition(right.character, right.profile);
      let inRange = createCombatState(one, two);
      for (let second = 0; second < 3; second++) inRange = stepCombat(inRange, closeIn, 1_000, one, two);

      for (const side of ['one', 'two'] as const) {
        const attackingLeft = side === 'one';
        const attacker = attackingLeft ? left : right;
        const defender = attackingLeft ? right : left;
        const context = attacker.character.id + ' (' + side + ') vs ' + defender.character.id;
        const attackSprite = getCombatSpriteAsset(attacker.character.id)!;
        const hitSprite = getCombatSpriteAsset(defender.character.id)!;
        const move = getCombatMoveInfo(attackingLeft ? one : two, 'light');
        const started = resolveCombatAttack(inRange, side, 'light', one, two);
        const contact = stepCombat(started, released, move.startupMs + 1, one, two);
        expect(attackingLeft ? contact.hpTwo : contact.hpOne, context).toBeLessThan(100);
        expect(attackingLeft ? contact.hpOne : contact.hpTwo, context).toBe(100);
        expect(contact.log[0].text, context).toContain(attacker.character.name + ' lands ' + move.name);

        const attackFrame = getCombatAnimationFrame(
          attackingLeft ? contact.actionOne : contact.actionTwo,
          attackingLeft ? contact.actionMsOne : contact.actionMsTwo,
          { animationSetId: attackSprite.animationSetId, actionDurationMs: move.actionMs },
        );
        const reaction = getCombatAnimationFrame(
          attackingLeft ? contact.actionTwo : contact.actionOne,
          attackingLeft ? contact.actionMsTwo : contact.actionMsOne,
          { animationSetId: hitSprite.animationSetId, actionDurationMs: move.hitstunMs, hitAttack: 'light' },
        );
        expect(attackFrame, context).toMatchObject({ clip: 'light', bank: 'offense', column: 1 });
        expect(reaction, context).toMatchObject({ clip: 'hit', bank: 'reaction', column: 2 });
        expect(getCharacterSpriteSheet(attackSprite, attackFrame.bank), context).toBe(attackSprite.animationSheets.offense);
        expect(getCharacterSpriteSheet(hitSprite, reaction.bank), context).toBe(hitSprite.animationSheets.reaction);
      }
    }
  });

  it('uses the shared exhibition kit for additional cast, preserving identity and chronology', () => {
    const members = new Map(STANDALONE_ROSTER.map(fighter => [fighter.character.id, fighter]));
    for (const id of ['hb_octavia', 'hz_keekee', 'hz_fat_nuggets', 'hz_frank_egg_boi', 'hb_vassago']) {
      const fighter = members.get(id)!;
      expect(fighter.kitKind).toBe('exhibition');
      expect(fighter.profile.evidence).toBe('simulation');
      expect(buildCombatantDefinition(fighter.character, fighter.profile).name).toBe(fighter.character.name);
    }
    expect(members.get('hz_roo')?.spoiler).toBe('season_2');
    for (const id of ['hz_ethan', 'hz_velvette_assistant']) {
      expect(members.get(id)?.spoiler, id).toBe('season_1');
    }
    expect(members.get('sim_applicant_marlow')?.character.canonStatus).toBe('simulation_au');
    expect(members.get('sim_applicant_ember')?.character.canonStatus).toBe('simulation_au');
    expect(members.has('hz_tiffany_titfucker')).toBe(false);
    for (const id of STANDALONE_BOSS_IDS) expect(members.has(id)).toBe(true);
  });

  it('resolves each reserve combat appearance for its owner while preserving static frames and spoiler scope', () => {
    for (const asset of reserveAssets.filter(isReserveCombatAppearance)) {
      const id = asset.sourceIdentityId!;
      const outfit = getInfernalCostume(id, asset.id)!;
      expect(STANDALONE_FIGHTER_IDS).toContain(id);
      expect(outfit.ready).toBe('/' + asset.export.replace(/^public\//, ''));
      expect(outfit.spoilerTier).toBe(reserveSpoilerScope(asset));
      expect(existsSync(resolve(process.cwd(), asset.export))).toBe(true);
      expect(costumePose(outfit, 'special', null, false)).toBe(outfit.ready);
    }
    expect(getInfernalCostume('hz_melissa', 'hz_melissa-model-s1-base')).toBeDefined();
    expect(getInfernalCostume('hb_vassago', 'hz_melissa-model-s1-base')).toBeUndefined();
    expect(getInfernalCostume('hz_eve', 'hz_eve-storybook-seated-silhouette')).toBeUndefined();
  });

  it('has no runtime import path into hotel persistence or cloud account code', () => {
    const visited = new Set<string>();
    function inspect(path: string) {
      if (visited.has(path)) return;
      visited.add(path);
      expect(path).not.toMatch(/(?:\/db\/|cloudAccount|\/standalone\/progression)/);
      const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
      for (const statement of source.statements) {
        if (!ts.isImportDeclaration(statement) || statement.importClause?.isTypeOnly || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
        const imported = statement.moduleSpecifier.text;
        if (!imported.startsWith('.')) continue;
        const stem = resolve(dirname(path), imported);
        const target = [stem + '.ts', stem + '.tsx', resolve(stem, 'index.ts')].find(existsSync);
        if (target) inspect(target);
      }
    }
    inspect(resolve(process.cwd(), 'src/standalone/roster.ts'));
    expect(visited.size).toBeGreaterThan(5);
  });
});
