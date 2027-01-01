import { INFERNAL_COSTUMES, getInfernalCostume } from '../lib/infernal-appearances';
import { INFERNAL_SIGNATURES } from '../lib/pentagram-combat';
import { INFERNAL_FINISHES } from '../lib/infernal-finishers';
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Download, Flame, Gamepad2, Settings, Shield, Skull, Sparkles, Swords, Trophy, Upload, Users } from 'lucide-react';
import { PentagramLiveFight } from '../components/PentagramLiveFight';
import { usePentagramCombatSoundtrack } from '../components/usePentagramCombatSoundtrack';
import { buildCombatantDefinition } from '../lib/pentagram-fighters';
import { getPentagramStage, type PentagramStageId } from '../lib/pentagram-stages';
import type { CombatState } from '../lib/pentagram-combat';
import { STANDALONE_BOSS_IDS, STANDALONE_FIGHTER_IDS, STANDALONE_ROSTER, STANDALONE_TIMELINE, getStandaloneFighter, getStandalonePortrait, getStandaloneReadyArt } from './roster';
import { applyMatchResult, buildRun, buildCampaignRun, getAvailableStandaloneStages, getRunEncounter, exportSave, importSave, loadSave, retryRun, saveProgress, MAX_IMPORT_LENGTH, type RunMode, type StandaloneMode, type StandaloneOptions, type StandaloneRun, type StandaloneSave } from './progression';
import '../styles/theme.css';
import '../styles/pentagram-arena.css';
import './infernal-versus.css';
import './marquee.css';
import { FighterStance } from './FighterStance';
import { SelectionSteps, navigateSelectionGrid } from './selection-navigation';
import { STORY_ROUTES, storyAvailable } from './campaign';
import { GLOBAL_CAMPAIGN, campaignAvailable } from './campaign-global';
import { NarrativeArt, RunInterlude } from './RunInterlude';
import { globalCampaignIllustration } from './campaign-illustrations-v4';
import { NarrativeCollection, StoryDossier } from './NarrativeCollection';
import { ReserveGallery } from './ReserveGallery';
import { contentAccessPresentation, getContentAccess, newlyEarnedContent, type ContentAccess } from './content-access';
import { ContentSeal } from './ContentSeal';

type Screen = 'home' | 'setup' | 'stages' | 'campaign' | 'interlude' | 'fight' | 'codex' | 'gallery' | 'options';
interface Match { id: string; one: string; two: string; mode: StandaloneMode; stageId: PentagramStageId; allowSeasonTwo: boolean; runIndex?: number; costumeOne?: string; costumeTwo?: string }
const MODES = [
  { id: 'versus', title: 'Duel infernal', label: 'VERSUS CPU', description: 'Choisissez librement les deux combattants et votre arène.', icon: Swords },
  { id: 'local', title: 'Rivalité locale', label: '2 JOUEURS', description: 'Deux joueurs, un écran. Clavier partagé ou commandes tactiles.', icon: Users },
  { id: 'training', title: 'Salle d’entraînement', label: 'DOJO', description: 'Travaillez les distances, la garde et vos trois attaques.', icon: Shield },
  { id: 'story', title: 'Chroniques infernales', label: 'HISTOIRE', description: 'Suivez votre combattant du prologue à sa confrontation avec son rival.', icon: BookOpen },
  { id: 'campaign', title: 'La nuit du signal libre', label: 'CAMPAGNE', description: 'Deux équipes, neuf chapitres. Retrouvez Charlie et I.M.P. dans une histoire commune.', icon: Sparkles },
  { id: 'tournament', title: 'La coupe de Pentagram', label: 'TOURNOI', description: 'Consultez le tableau et décrochez la coupe à élimination directe.', icon: Trophy },
  { id: 'arcade', title: 'Les cinq épreuves', label: 'ARCADE', description: 'Cinq duels pour traverser un parcours tiré au sort.', icon: Flame },
  { id: 'survival', title: 'Dernier debout', label: 'SURVIE', description: 'Une série de vingt duels. Chaque défaite interrompt le parcours.', icon: Trophy },
  { id: 'boss-rush', title: 'Le cercle des puissants', label: 'BOSS RUSH', description: 'Affrontez successivement les boss du roster disponible.', icon: Skull },
] as const;
const DIFFICULTIES = { rookie: 'Découverte', standard: 'Standard', overlord: 'Overlord' } as const;
const modeTitle = (id: StandaloneMode) => MODES.find(mode => mode.id === id)?.title ?? id;
const isRunMode = (mode: StandaloneMode): mode is RunMode => ['arcade', 'survival', 'boss-rush', 'story', 'campaign', 'tournament'].includes(mode);
function browserStorage() { try { return window.localStorage; } catch { return null; } }
function identifier() { return globalThis.crypto?.randomUUID?.() ?? `match-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
function randomSeed() { return globalThis.crypto?.getRandomValues(new Uint32Array(1))[0] ?? Date.now() >>> 0; }

function Portrait({ id, className = '' }: { id: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  const src = getStandalonePortrait(id);
  return src && !failed
    ? <img className={className} src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
    : <span className={`iv-portrait-fallback ${className}`} aria-hidden="true">{getStandaloneFighter(id)?.character.name.slice(0, 2) ?? '?'}</span>;
}

function visibleCostumeId(save: StandaloneSave, fighterId: string, side: 'one' | 'two', allowSeasonTwo: boolean, mode: StandaloneMode) {
  const outfit = getInfernalCostume(fighterId, save.wardrobe?.[side]?.[fighterId]);
  if (!outfit || (!allowSeasonTwo && outfit.spoilerTier === 'season_2')) return undefined;
  return getContentAccess(save, 'costume', outfit.id, { mode }).selectable ? outfit.id : undefined;
}

function FighterArt({ id, outfit, className }: { id: string; outfit?: string; className?: string }) {
  const src = getInfernalCostume(id, outfit)?.ready ?? getStandaloneReadyArt(id);
  const [failedSrc, setFailedSrc] = useState('');
  return src && src !== failedSrc
    ? <img className={className} src={src} alt="" onError={() => setFailedSrc(src)} />
    : <Portrait id={id} key={id} className={className} />;
}

export function InfernalVersus() {
  const [initial] = useState(() => loadSave(browserStorage(), STANDALONE_FIGHTER_IDS));
  const [save, setSave] = useState(initial.save);
  const saveRef = useRef(save);
  const [canPersist, setCanPersist] = useState(initial.status === 'ok');
  const [storageNotice, setStorageNotice] = useState(initial.message ?? '');
  const [screen, setScreen] = useState<Screen>('home');
  const [mode, setMode] = useState<StandaloneMode>('versus');
  const [oneId, setOneId] = useState('charlie');
  const [twoId, setTwoId] = useState('hb_blitzo');
  const [slot, setSlot] = useState<'one' | 'two'>('one');
  const [franchise, setFranchise] = useState('all');
  const [scope, setScope] = useState('all');
  const [query, setQuery] = useState('');
  const [stageId, setStageId] = useState<PentagramStageId>('hotel-lobby');
  const [match, setMatch] = useState<Match | null>(null);
  const [trainingGuard, setTrainingGuard] = useState(false);
  const [notice, setNotice] = useState('');
  const [pendingImport, setPendingImport] = useState<StandaloneSave | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const soundtrack = usePentagramCombatSoundtrack();
  const scopeRoster = STANDALONE_ROSTER.filter(fighter => scope === 'all' || fighter.spoiler === 'season_1');
  const eligibleRoster = scopeRoster.filter(fighter => franchise === 'all' || fighter.franchise === franchise);
  const eligibleIds = eligibleRoster.map(fighter => fighter.character.id);
  const narrativeFilters = { allowSeasonTwo: scope === 'all' };
  const playableRoster = mode === 'story' ? eligibleRoster.filter(fighter => storyAvailable(fighter.character.id, eligibleIds, narrativeFilters)) : eligibleRoster;
  const displayedRoster = playableRoster.filter(fighter => `${fighter.character.name} ${fighter.profile.style}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const selectedOne = getStandaloneFighter(oneId)!;
  const selectedTwo = getStandaloneFighter(twoId)!;
  const activeSide = isRunMode(mode) ? 'one' : slot;
  const selected = activeSide === 'one' ? selectedOne : selectedTwo;
  const selectedId = selected.character.id;
  const outfits = (INFERNAL_COSTUMES[selectedId] ?? []).filter(outfit => scope === 'all' || outfit.spoilerTier !== 'season_2');
  const worn = outfits.find(outfit => outfit.id === save.wardrobe?.[activeSide]?.[selectedId] && getContentAccess(save, 'costume', outfit.id, { mode }).selectable);
  const allowSeasonThree = save.options.allowSeasonThree === true;
  const availableStages = getAvailableStandaloneStages(save.options);
  const selectableStages = availableStages.filter(arena => getContentAccess(save, 'stage', arena.id, { mode }).selectable);
  const selectedStage = selectableStages.find(arena => arena.id === stageId) ?? selectableStages[0];
  const stage = getPentagramStage(match?.stageId ?? selectedStage.id);
  const combatants = useMemo(() => {
    if (!match) return null;
    const one = getStandaloneFighter(match.one);
    const two = getStandaloneFighter(match.two);
    if (!one || !two) return null;
    return { one, two, oneDefinition: buildCombatantDefinition(one.character, one.profile), twoDefinition: buildCombatantDefinition(two.character, two.profile) };
  }, [match]);

  useEffect(() => {
    mainRef.current?.scrollTo?.({ top: 0 });
    if (screen !== 'fight') titleRef.current?.focus({ preventScroll: true });
  }, [screen]);

  const updateSave = useCallback((next: StandaloneSave) => {
    saveRef.current = next;
    setSave(next);
    setCanPersist(true);
    const result = saveProgress(browserStorage(), next, STANDALONE_FIGHTER_IDS);
    setStorageNotice(result.ok ? '' : result.message ?? 'Progression conservée pour cette session seulement.');
  }, []);
  const changeOption = <K extends keyof StandaloneOptions>(key: K, value: StandaloneOptions[K]) => updateSave({ ...saveRef.current, options: { ...saveRef.current.options, [key]: value } });
  const explainAccess = (access: ContentAccess, name: string) => setNotice(contentAccessPresentation(access, name).description);
  const canShowNarrative = (next: StandaloneRun) => {
    if (next.mode === 'campaign') return scope === 'all';
    if (next.mode !== 'story') return true;
    const contentIds = scope === 'all' ? STANDALONE_FIGHTER_IDS : STANDALONE_ROSTER.filter(fighter => fighter.spoiler === 'season_1').map(fighter => fighter.character.id);
    return storyAvailable(next.fighterId, contentIds, { allowSeasonTwo: scope === 'all', routeVersion: next.routeVersion ?? 1 });
  };
  const chooseCostume = (choice: string) => {
    const current = saveRef.current;
    if (choice) {
      const outfit = getInfernalCostume(selectedId, choice);
      if (!outfit) return;
      const access = getContentAccess(current, 'costume', choice, { mode });
      if (!access.selectable) { explainAccess(access, outfit.name); return; }
    }
    const selections = { ...current.wardrobe?.[activeSide] };
    if (choice) selections[selectedId] = choice;
    else delete selections[selectedId];
    updateSave({ ...current, wardrobe: { ...current.wardrobe, [activeSide]: selections } });
  };
  const launch = (next: Match) => {
    const current = saveRef.current;
    const activeRun = current.run;
    // A previously accepted route stays resumable after the optional policy is
    // enabled. Validate its exact encounter before granting that contextual loan.
    const runEncounter = activeRun?.status === 'active' && activeRun.mode === next.mode && activeRun.index === next.runIndex
      ? getRunEncounter(activeRun, current.options) : undefined;
    const establishedRun = runEncounter?.fighterId === next.one && runEncounter?.opponentId === next.two;
    if (!establishedRun) {
      const modeAccess = getContentAccess(current, 'mode', next.mode, { mode: next.mode });
      if (!modeAccess.selectable) { explainAccess(modeAccess, modeTitle(next.mode)); return; }
      for (const id of [next.one, next.two]) {
        const access = getContentAccess(current, 'fighter', id, { mode: next.mode });
        if (!access.selectable) { explainAccess(access, getStandaloneFighter(id)?.character.name ?? 'Combattant'); return; }
      }
    }
    const narrativeLoan = next.mode === 'story' || next.mode === 'campaign';
    const allowedStages = getAvailableStandaloneStages(current.options).filter(arena => getContentAccess(current, 'stage', arena.id, { mode: next.mode, narrativeLoan }).selectable);
    const nextStage = allowedStages.find(arena => arena.id === next.stageId) ?? allowedStages[0];
    setNotice('');
    // Rewards become available immediately in menus, but a result callback must
    // never swap the artwork in the fight that earned the reward.
    setMatch({ ...next, stageId: nextStage.id,
      costumeOne: visibleCostumeId(current, next.one, 'one', next.allowSeasonTwo, next.mode),
      costumeTwo: visibleCostumeId(current, next.two, 'two', next.allowSeasonTwo, next.mode),
    });
    setScreen('fight');
    if (saveRef.current.options.soundtrack) void soundtrack.start(nextStage.soundtrack);
  };
  const launchRun = (run: StandaloneRun) => {
    if (run.status !== 'active') return;
    if (!canShowNarrative(run)) { setNotice('Ce récit est masqué par le filtre de contenu. Choisissez « Saisons 1 et 2 » pour le reprendre.'); return; }
    const encounter = getRunEncounter(run, saveRef.current.options);
    if (run.mode !== 'story' && run.mode !== 'campaign') {
      const rotatingStages = getAvailableStandaloneStages(saveRef.current.options).filter(arena => getContentAccess(saveRef.current, 'stage', arena.id, { mode: run.mode }).selectable);
      encounter.stageId = rotatingStages[run.index % rotatingStages.length].id;
    }
    launch({ id: identifier(), one: encounter.fighterId, two: encounter.opponentId, mode: run.mode, stageId: encounter.stageId, runIndex: run.index, allowSeasonTwo: run.mode === 'campaign' || run.rosterIds.some(id => getStandaloneFighter(id)?.spoiler === 'season_2') });
  };
  const enterRun = (next: StandaloneRun) => {
    if (!canShowNarrative(next)) { setNotice('Ce récit est masqué par le filtre de contenu. Choisissez « Saisons 1 et 2 » pour le reprendre.'); return; }
    if (next.mode === 'story' || next.mode === 'campaign' || next.mode === 'tournament') {
      setMatch(null);
      setScreen('interlude');
    } else launchRun(next);
  };
  const startMatch = () => {
    try {
      const modeAccess = getContentAccess(saveRef.current, 'mode', mode, { mode });
      if (!modeAccess.selectable) throw new Error(contentAccessPresentation(modeAccess, modeTitle(mode)).description);
      if (mode !== 'campaign') {
        for (const id of isRunMode(mode) ? [oneId] : [oneId, twoId]) {
          const access = getContentAccess(saveRef.current, 'fighter', id, { mode });
          if (!access.selectable) throw new Error(contentAccessPresentation(access, getStandaloneFighter(id)?.character.name ?? 'Combattant').description);
        }
      }
      if (isRunMode(mode)) {
        if (mode === 'campaign' && !campaignAvailable(eligibleIds, narrativeFilters)) throw new Error('Choisissez les deux univers et les saisons 1 et 2 pour cette campagne.');
        if (mode === 'story' && !storyAvailable(oneId, eligibleIds, narrativeFilters)) throw new Error('Cette chronique est masquée par les filtres de contenu.');
        const run = mode === 'campaign' ? buildCampaignRun(eligibleIds, randomSeed()) : buildRun(mode, oneId, eligibleIds, STANDALONE_BOSS_IDS, randomSeed());
        updateSave({ ...saveRef.current, run });
        enterRun(run);
      } else {
        if (![oneId, twoId].every(id => scopeRoster.some(fighter => fighter.character.id === id))) {
          throw new Error('Choisissez deux combattants disponibles pour cette période.');
        }
        updateSave(saveRef.current);
        launch({ id: identifier(), one: oneId, two: twoId, mode, stageId: selectedStage.id, allowSeasonTwo: scope === 'all' });
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Le duel ne peut pas démarrer.'); }
  };
  const onMatchComplete = useCallback((result: CombatState) => {
    if (!match || match.mode === 'training' || !result.matchWinner) return;
    try {
      const previous = saveRef.current;
      const next = applyMatchResult(previous, { id: match.id, mode: match.mode, fighterId: match.one, opponentId: match.two, outcome: result.matchWinner === 'one' ? 'won' : 'lost', playedAt: Date.now() });
      const rewards = newlyEarnedContent(previous, next);
      updateSave(next);
      if (rewards.length > 0) setNotice(`${rewards.length} ${rewards.length === 1 ? 'récompense acquise' : 'récompenses acquises'} ! Les sceaux correspondants sont ouverts dans la sélection.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Résultat non enregistré.'); }
  }, [match, updateSave]);
  const exitMatch = () => {
    soundtrack.release();
    setScreen('home');
    setMatch(null);
  };
  const nextMatch = () => {
    soundtrack.release();
    if (match && isRunMode(match.mode)) {
      const currentRun = saveRef.current.run;
      if (currentRun && (currentRun.status === 'active' || currentRun.mode === 'tournament' || ((currentRun.mode === 'story' || currentRun.mode === 'campaign') && currentRun.status === 'complete'))) {
        enterRun(currentRun);
      } else exitMatch();
    } else if (match) launch({ ...match, id: identifier() });
  };
  const toggleSoundtrack = (paused: boolean) => {
    const enabled = !saveRef.current.options.soundtrack;
    changeOption('soundtrack', enabled);
    if (enabled) void soundtrack.start(stage.soundtrack, { paused });
    else soundtrack.stop();
  };
  const openSetup = (nextMode: StandaloneMode) => {
    const access = getContentAccess(saveRef.current, 'mode', nextMode, { mode: nextMode });
    if (!access.selectable) { explainAccess(access, modeTitle(nextMode)); return; }
    const pool = isRunMode(nextMode) ? eligibleRoster : scopeRoster;
    const accessible = pool.filter(fighter => getContentAccess(saveRef.current, 'fighter', fighter.character.id, { mode: nextMode }).selectable);
    const candidates = nextMode === 'story' ? accessible.filter(fighter => storyAvailable(fighter.character.id, eligibleIds, narrativeFilters)) : accessible;
    if (!candidates.some(fighter => fighter.character.id === oneId)) setOneId((candidates[0] ?? accessible[0]).character.id);
    if (!accessible.some(fighter => fighter.character.id === twoId)) setTwoId((accessible[1] ?? accessible[0]).character.id);
    setSlot('one');
    setQuery('');
    setMode(nextMode);
    setNotice('');
    setScreen(nextMode === 'campaign' ? 'campaign' : 'setup');
  };
  const updateFranchise = (value: string, nextScope = scope) => {
    setFranchise(value);
    setScope(nextScope);
    // In free matches the universe filter browses the grid; the two sides may cross franchises.
    const valid = STANDALONE_ROSTER.filter(fighter =>
      (nextScope === 'all' || fighter.spoiler === 'season_1')
      && (!isRunMode(mode) || value === 'all' || fighter.franchise === value));
    const ids = valid.map(fighter => fighter.character.id);
    const accessible = valid.filter(fighter => getContentAccess(saveRef.current, 'fighter', fighter.character.id, { mode }).selectable);
    const heroes = mode === 'story' ? accessible.filter(fighter => storyAvailable(fighter.character.id, ids, { allowSeasonTwo: nextScope === 'all' })) : accessible;
    if (!heroes.some(fighter => fighter.character.id === oneId)) setOneId((heroes[0] ?? accessible[0]).character.id);
    if (!accessible.some(fighter => fighter.character.id === twoId)) setTwoId((accessible[1] ?? accessible[0]).character.id);
  };
  const downloadSave = () => {
    try {
      const url = URL.createObjectURL(new Blob([exportSave(save, STANDALONE_FIGHTER_IDS)], { type: 'application/json' }));
      const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'infernal-versus-save.json'; anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice('Sauvegarde exportée.');
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Export impossible.'); }
  };
  const prepareImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    try {
      if (file.size > MAX_IMPORT_LENGTH) throw new Error('Fichier trop volumineux.');
      setPendingImport(importSave(await file.text(), STANDALONE_FIGHTER_IDS));
      setNotice('Sauvegarde vérifiée. Confirmez son import ci-dessous.');
    } catch (error) { setPendingImport(null); setNotice(error instanceof Error ? error.message : 'Sauvegarde incompatible.'); }
  };
  const chooseStage = () => {
    setNotice('');
    setScreen('stages');
  };
  const editFighters = () => {
    setNotice('');
    setScreen('setup');
  };
  const secondLabel = mode === 'local' ? 'J2' : mode === 'training' ? 'Mannequin' : 'CPU';
  const run = save.run;
  const narrativeVisible = !run || canShowNarrative(run);
  const campaignIntroArt = campaignAvailable(eligibleIds, narrativeFilters)
    ? globalCampaignIllustration(GLOBAL_CAMPAIGN.id, GLOBAL_CAMPAIGN.version, 'intro', narrativeFilters) : undefined;

  return <div className="iv-app" data-screen={screen} data-reduced-motion={save.options.reducedMotion}>
    <a className="iv-skip" href="#infernal-main">Aller au contenu</a>
    <header className="iv-header">
      <button className="iv-brand" onClick={() => setScreen('home')} disabled={screen === 'fight'} aria-label="Hellbound, accueil">
        <span className="iv-brand-mark" aria-hidden="true">H<span>✦</span></span>
        <span>HELLBOUND<small>INFERNAL VERSUS</small></span>
      </button>
      {screen !== 'fight' && <nav aria-label="Navigation principale">
        <button aria-current={screen === 'home' || screen === 'setup' || screen === 'stages' || screen === 'campaign' ? 'page' : undefined} onClick={() => setScreen('home')}><Gamepad2 size={17} /> Jouer</button>
        <button aria-current={screen === 'codex' ? 'page' : undefined} onClick={() => setScreen('codex')}><BookOpen size={17} /> Combattants</button>
        <button aria-current={screen === 'gallery' ? 'page' : undefined} onClick={() => setScreen('gallery')}><Sparkles size={17} /> Galerie</button>
        <button aria-current={screen === 'options' ? 'page' : undefined} onClick={() => setScreen('options')}><Settings size={17} /> Options</button>
      </nav>}
      <span className="iv-header-note">HAZBIN HOTEL <i>×</i> HELLUVA BOSS</span>
    </header>
    <main id="infernal-main" className="iv-main" ref={mainRef}>
      {storageNotice && <div className="iv-notice" role="status">{storageNotice} {initial.status === 'invalid' && !canPersist && 'L’ancienne donnée reste intacte jusqu’à votre prochaine sauvegarde. Vous pouvez l’exporter depuis Options.'}</div>}
      {notice && <div className="iv-notice" role="status">{notice}</div>}

      {screen === 'home' && <>
        <section className="iv-hero">
          <span className="iv-marquee-lights" aria-hidden="true" />
          <div className="iv-hero-content">
            <p className="iv-eyebrow">HAZBIN HOTEL × HELLUVA BOSS</p>
            <h1 ref={titleRef} tabIndex={-1}>Infernal<br /><em>Versus</em></h1>
            <p className="iv-hero-copy">Charlie ouvre le bal. Blitzø accepte le contrat. À vous de composer l’affiche du prochain duel.</p>
            <button className="iv-primary" data-iv-action="versus" onClick={() => openSetup('versus')}>Entrer dans l’arène <ArrowRight size={18} /></button>
            <div className="iv-hero-facts"><span><strong>{STANDALONE_ROSTER.filter(fighter => getContentAccess(save, 'fighter', fighter.character.id).selectable).length}</strong> combattants{save.options.progressionEnabled ? ' disponibles' : ''}</span><span><strong>{availableStages.filter(arena => getContentAccess(save, 'stage', arena.id).selectable).length}</strong> arènes disponibles</span><span><strong>{MODES.filter(item => getContentAccess(save, 'mode', item.id).selectable).length}</strong> modes{save.options.progressionEnabled ? ' disponibles' : ''}</span></div>
          </div>
          <div className="iv-hero-cast" aria-hidden="true"><FighterArt id="charlie" /><FighterArt id="hb_blitzo" /></div>
        </section>
        <div className="iv-section-heading"><div><h2>Modes de jeu</h2></div><span>Clavier & commandes tactiles</span></div>
        <section className="iv-mode-grid" aria-label="Modes de jeu">{MODES.map(item => {
          const access = getContentAccess(save, 'mode', item.id, { mode: item.id });
          return <button className={`iv-mode ${!access.selectable ? 'iv-content-locked' : ''}`} key={item.id} aria-disabled={!access.selectable || undefined} onClick={() => openSetup(item.id)}><item.icon size={24} /><span className="iv-eyebrow">{item.label}</span><strong>{item.title}</strong><p>{item.description}</p>{!access.selectable ? <ContentSeal access={access} /> : <ArrowRight className="iv-mode-arrow" size={18} />}</button>;
        })}</section>
        <section className="iv-bottom-grid">
          <article className="iv-panel">
            <p className="iv-eyebrow">VOTRE PARCOURS</p><h2>{run ? modeTitle(run.mode) : 'Une nouvelle histoire de rivalité'}</h2>
            {run ? <>
              <p>{!narrativeVisible ? 'Récit masqué par le filtre de contenu' : run.mode === 'campaign' ? 'Hazbin Hotel × I.M.P.' : getStandaloneFighter(run.fighterId)?.character.name} · {run.wins}/{run.opponentIds.length} victoires · {run.status === 'active' ? 'en cours' : run.status === 'complete' ? 'terminé' : 'interrompu'}</p>
              {!narrativeVisible && <p className="iv-small">Choisissez « Saisons 1 et 2 » pour reprendre ce récit. Votre progression est conservée.</p>}
              {narrativeVisible && run.mode === 'campaign' && run.status === 'failed' && <p>{GLOBAL_CAMPAIGN.chapters[run.index].retry}</p>}
              <div className="iv-inline-actions">
                {run.status === 'active' && <button className="iv-primary" disabled={!narrativeVisible} onClick={() => enterRun(run)}>Continuer <ArrowRight size={16} /></button>}
                {run.status === 'failed' && run.mode !== 'tournament' && <button className="iv-primary" disabled={!narrativeVisible} onClick={() => { const next = retryRun(run); updateSave({ ...save, run: next }); enterRun(next); }}>Réessayer le duel</button>}
                {(((run.mode === 'story' || run.mode === 'campaign') && run.status === 'complete') || (run.mode === 'tournament' && run.status !== 'active')) && <button className="iv-primary" disabled={!narrativeVisible} onClick={() => enterRun(run)}>{run.mode === 'tournament' ? 'Voir le tableau final' : 'Revoir l’épilogue'}</button>}
                <button className="iv-secondary" onClick={() => updateSave({ ...save, run: null })}>Clore le parcours</button>
              </div>
              <small>Reprise au début du duel en cours. Les PV sont restaurés à chaque nouveau duel.</small>
            </> : <p>Votre progression en chronique, campagne, tournoi, arcade, survie et boss rush est sauvegardée entre les duels.</p>}
          </article>
          <article className="iv-panel"><p className="iv-eyebrow">VOTRE PALMARÈS</p><div className="iv-records"><div><strong>{save.stats.matches}</strong><span>duels joués</span></div><div><strong>{save.stats.wins}</strong><span>victoires J1</span></div><div><strong>{save.stats.bestStreak}</strong><span>meilleure série</span></div></div><small>Le dojo ne modifie pas le palmarès.</small></article>
        </section>
      </>}

      {screen === 'campaign' && <section className="iv-campaign-setup">
        <button className="iv-back" onClick={() => setScreen('home')}><ArrowLeft size={16} /> Modes de jeu</button>
        <div className="iv-section-heading"><div><p className="iv-eyebrow">UNE HISTOIRE COMMUNE</p><h1 ref={titleRef} tabIndex={-1}>{GLOBAL_CAMPAIGN.title}</h1></div><span>9 chapitres · 2 manches gagnantes par duel</span></div>
        <div className="iv-filter-row">
          <label>Univers de la campagne<select value={franchise} onChange={event => updateFranchise(event.target.value)}><option value="all">Les deux univers</option><option>Hazbin Hotel</option><option>Helluva Boss</option></select></label>
          <label>Contenu de la campagne<select value={scope} onChange={event => updateFranchise(franchise, event.target.value)}><option value="all">Saisons 1 et 2</option><option value="season_1">Saison 1 uniquement</option></select></label>
          <label>Difficulté de la campagne<select value={save.options.difficulty} onChange={event => changeOption('difficulty', event.target.value as StandaloneOptions['difficulty'])}>{Object.entries(DIFFICULTIES).map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select></label>
        </div>
        {campaignAvailable(eligibleIds, narrativeFilters) ? <div className="iv-campaign-intro iv-panel">
          {campaignIntroArt ? <NarrativeArt illustration={campaignIntroArt} stage={getPentagramStage('hotel-lobby')} cast={['charlie', 'hb_blitzo']} />
            : <div className="iv-campaign-art" aria-hidden="true"><Portrait id="charlie" /><Portrait id="hb_blitzo" /></div>}
          <div><p className="iv-eyebrow">HAZBIN HOTEL × HELLUVA BOSS</p><h2>{GLOBAL_CAMPAIGN.subtitle}</h2><p>{GLOBAL_CAMPAIGN.intro}</p><p>Vous incarnez le personnage prévu par chaque chapitre. Après une défaite, reprenez ce duel en conservant les chapitres déjà terminés.</p><p className="iv-small">Histoire originale dans un univers alternatif, distincte des chroniques individuelles.</p>{run?.status === 'active' && <p className="iv-small">Démarrer remplacera le parcours en cours.</p>}<button className="iv-primary" onClick={startMatch}>Commencer la campagne <ArrowRight size={18} /></button></div>
        </div> : <div className="iv-panel"><h2>Un récit qui croise les deux univers</h2><p>Choisissez « Les deux univers » et « Saisons 1 et 2 » pour afficher et commencer cette histoire. Le contenu masqué n’apparaît pas dans cet aperçu.</p></div>}
      </section>}

      {screen === 'setup' && <>
        <button className="iv-back" onClick={() => setScreen('home')}><ArrowLeft size={16} /> Modes de jeu</button>
        <div className="iv-section-heading"><div><p className="iv-eyebrow">{modeTitle(mode)}</p><h1 ref={titleRef} tabIndex={-1}>Choisissez vos combattants</h1></div>
          {!isRunMode(mode) && <button className="iv-primary" data-iv-action="confirm-fighters" onClick={chooseStage}>Choisir l’arène <ArrowRight size={18} /></button>}
        </div>
        {!isRunMode(mode) && <SelectionSteps step="fighters" />}
        <div className="iv-setup-layout">
          <section className="iv-picker"><div className="iv-filter-row"><label>Univers<select value={franchise} onChange={event => updateFranchise(event.target.value)}><option value="all">Les deux univers</option><option>Hazbin Hotel</option><option>Helluva Boss</option></select></label><label>Contenu<select value={scope} onChange={event => updateFranchise(franchise, event.target.value)}><option value="all">Toutes les incarnations</option><option value="season_1">Saison 1 uniquement</option></select></label><label>Rechercher<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Nom, style…" /></label></div>
            <div className="iv-slot-switch" role="group" aria-label="Côté à sélectionner"><button aria-pressed={slot === 'one'} onClick={() => { setSlot('one'); setQuery(''); }}>J1 · {selectedOne.character.name}</button>{!isRunMode(mode) && <button aria-pressed={slot === 'two'} onClick={() => { setSlot('two'); setQuery(''); }}>{mode === 'local' ? 'J2' : mode === 'training' ? 'Mannequin' : 'CPU'} · {selectedTwo.character.name}</button>}</div>
            {save.options.progressionEnabled && <p className="iv-small">Sceaux de progression actifs. Sélectionnez un sceau pour lire sa condition. Le dojo prête tous les contenus ; les adversaires et lieux imposés par un récit restent disponibles.</p>}
            <div className="iv-roster-grid" role="group" aria-label="Choix du combattant" onKeyDown={navigateSelectionGrid}>{displayedRoster.map(fighter => {
              const access = getContentAccess(save, 'fighter', fighter.character.id, { mode });
              const presentation = contentAccessPresentation(access, fighter.character.name);
              return <button className={`iv-fighter-tile ${!access.selectable ? 'iv-content-locked' : ''} ${presentation.silhouette ? 'iv-content-silhouette' : ''} ${access.selectable && fighter.character.id === oneId ? 'is-one' : ''} ${access.selectable && !isRunMode(mode) && fighter.character.id === twoId ? 'is-two' : ''}`} key={fighter.character.id} data-franchise={fighter.franchise} data-fighter-id={fighter.character.id} aria-disabled={!access.selectable || undefined} onClick={() => {
                if (!access.selectable) { explainAccess(access, fighter.character.name); return; }
                if (slot === 'one' || isRunMode(mode)) setOneId(fighter.character.id); else setTwoId(fighter.character.id);
              }} aria-pressed={access.selectable && fighter.character.id === (slot === 'one' || isRunMode(mode) ? oneId : twoId)}>
                {presentation.showImage ? <Portrait id={fighter.character.id} /> : <span className="iv-secret-emblem" aria-hidden="true">✦</span>}
                {access.selectable && (fighter.character.id === oneId || (!isRunMode(mode) && fighter.character.id === twoId)) && <span aria-hidden="true" className="iv-side-tag">{fighter.character.id === oneId ? (!isRunMode(mode) && oneId === twoId ? `J1 / ${secondLabel}` : 'J1') : secondLabel}</span>}
                <strong>{presentation.name}</strong><small>{fighter.franchise === 'Hazbin Hotel' ? 'HAZBIN' : 'HELLUVA'}</small>{!access.selectable && <ContentSeal access={access} compact />}
              </button>;
            })}</div>
            {displayedRoster.length === 0 && <p className="iv-empty">{mode === 'story' && playableRoster.length === 0 ? 'Aucune chronique complète avec ces filtres. Élargissez les univers ou les saisons pour retrouver les adversaires nécessaires.' : 'Aucun combattant ne correspond à cette recherche.'}</p>}
          </section>
          <aside className="iv-panel iv-match-card"><p className="iv-eyebrow">{activeSide === 'one' ? 'JOUEUR 1' : mode === 'local' ? 'JOUEUR 2' : 'ADVERSAIRE'}</p>
            {worn ? <img className="iv-selected-portrait" src={worn.ready} alt={worn.name}
              style={worn.nativeFacing === 'left' ? { transform: 'scaleX(-1)' } : undefined} />
              : <FighterStance key={selectedId} id={selectedId} reducedMotion={save.options.reducedMotion} />}
            <h2>{selected.character.name}</h2><p>{selected.profile.style}</p>
            {selected.character.canonStatus === 'simulation_au' && <small>Personnage original du projet.</small>}
            {selected.kitKind === 'exhibition' && <small>Ce personnage utilise les techniques communes d’exposition.</small>}
            {outfits.length > 0 && <><label>Tenue de {selected.character.name}<select value={worn?.id ?? ''} onChange={event => chooseCostume(event.target.value)}><option value="">Tenue habituelle</option>{outfits.filter(outfit => getContentAccess(save, 'costume', outfit.id, { mode }).selectable).map(outfit => <option key={outfit.id} value={outfit.id}>{outfit.name}</option>)}</select></label>{worn && <small>{worn.appearance}</small>}
              <div className="iv-costume-locks">{outfits.filter(outfit => !getContentAccess(save, 'costume', outfit.id, { mode }).selectable).map(outfit => {
                const access = getContentAccess(save, 'costume', outfit.id, { mode });
                const presentation = contentAccessPresentation(access, outfit.name);
                return <button className={`iv-costume-lock iv-content-locked ${presentation.silhouette ? 'iv-content-silhouette' : ''}`} aria-disabled="true" key={outfit.id} onClick={() => explainAccess(access, outfit.name)}>
                  {presentation.showImage && <img src={outfit.ready} alt="" loading="lazy" />}<span>{presentation.name}</span><ContentSeal access={access} />
                </button>;
              })}</div>
              {!worn && save.wardrobe?.[activeSide]?.[selectedId] && outfits.some(outfit => outfit.id === save.wardrobe?.[activeSide]?.[selectedId]) && <small>Votre tenue préférée reste enregistrée. La tenue habituelle s’applique tant que son sceau est fermé.</small>}
            </>}
            <dl className="iv-kit"><div><dt>Léger</dt><dd>{selected.profile.basicMove}</dd></div><div><dt>Lourd</dt><dd>{selected.profile.heavyMove}</dd></div><div><dt>Spécial</dt><dd>{selected.profile.specialMove}</dd></div>{selected.profile.signature && <div><dt>Signature</dt><dd>{INFERNAL_SIGNATURES[selected.profile.signature].name}</dd></div>}</dl>
            {mode !== 'local' && mode !== 'training' && <label>Difficulté<select value={save.options.difficulty} onChange={event => changeOption('difficulty', event.target.value as StandaloneOptions['difficulty'])}>{Object.entries(DIFFICULTIES).map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select></label>}
            {mode === 'training' && <label>Mannequin<select value={trainingGuard ? 'guard' : 'idle'} onChange={event => setTrainingGuard(event.target.value === 'guard')}><option value="idle">Immobile</option><option value="guard">Garde permanente</option></select></label>}
            {mode === 'story' && playableRoster.length > 0 && <p><strong>{STORY_ROUTES[oneId]?.title}</strong></p>}
            {isRunMode(mode) && <p className="iv-small">{mode === 'story' ? 'Trois combats scénarisés. Les filtres conservent les histoires dont tous les adversaires sont disponibles.' : mode === 'tournament' ? 'Le tirage utilise les combattants des filtres sélectionnés. Une défaite vous élimine de la coupe.' : 'Le parcours utilise le filtre d’univers et alterne les arènes.'} {run?.status === 'active' && 'Démarrer remplacera le parcours en cours.'}</p>}
            {isRunMode(mode) && <button className="iv-primary" onClick={startMatch} disabled={mode === 'story' && !storyAvailable(oneId, eligibleIds, narrativeFilters)}>Démarrer le parcours <Swords size={18} /></button>}
          </aside>
        </div>
      </>}

      {screen === 'stages' && <section className="iv-stage-section">
        <button className="iv-back" onClick={editFighters}><ArrowLeft size={16} /> Modifier les combattants</button>
        <div className="iv-section-heading"><div><p className="iv-eyebrow">{modeTitle(mode)}</p><h1 ref={titleRef} tabIndex={-1}>Choisissez votre arène</h1></div></div>
        <SelectionSteps step="arena" />
        <div className="iv-stage-showcase">
          <div className="iv-versus-bill" role="group" aria-label="Affiche du duel">
            <figure><FighterArt id={oneId} outfit={visibleCostumeId(save, oneId, 'one', scope === 'all', mode)} /><figcaption><small>J1</small><strong>{selectedOne.character.name}</strong></figcaption></figure>
            <b aria-hidden="true">VS</b>
            <figure><FighterArt id={twoId} outfit={visibleCostumeId(save, twoId, 'two', scope === 'all', mode)} /><figcaption><small>{secondLabel}</small><strong>{selectedTwo.character.name}</strong></figcaption></figure>
          </div>
          <figure className="iv-stage-preview" key={selectedStage.id}>
            <img src={selectedStage.imagePath} style={{ objectPosition: selectedStage.imagePosition }} alt="" />
            <figcaption><small>{selectedStage.district}</small><strong>{selectedStage.name}</strong></figcaption>
          </figure>
        </div>
        <div className="iv-stage-actions"><button className="iv-primary" data-iv-action="start-fight" onClick={startMatch}>Lancer le combat <Swords size={18} /></button></div>
        <label className="iv-check"><input type="checkbox" checked={allowSeasonThree} onChange={event => changeOption('allowSeasonThree', event.target.checked)} /> Autoriser les décors et créations de saison 3</label><div className="iv-stage-grid" role="group" aria-label="Choix de l’arène" onKeyDown={navigateSelectionGrid}>{availableStages.map(arena => {
          const access = getContentAccess(save, 'stage', arena.id, { mode });
          const presentation = contentAccessPresentation(access, arena.name);
          return <button className={!access.selectable ? 'iv-content-locked' : undefined} key={arena.id} data-stage-id={arena.id} aria-disabled={!access.selectable || undefined} onClick={() => { if (access.selectable) setStageId(arena.id); else explainAccess(access, arena.name); }} aria-pressed={access.selectable && selectedStage.id === arena.id}>
            {presentation.showImage ? <img src={arena.thumbnailPath} alt="" loading="lazy" /> : <span className="iv-secret-emblem" aria-hidden="true">✦</span>}<span>{presentation.name}</span>{!access.selectable && <ContentSeal access={access} />}
          </button>;
        })}</div>
      </section>}

      {screen === 'interlude' && run && <RunInterlude run={run} allowSeasonTwo={scope === 'all'} titleRef={titleRef} onHome={exitMatch} onFight={() => launchRun(run)} />}

      {screen === 'fight' && match && combatants && <div className="iv-live-wrap">
        {isRunMode(match.mode) && run && <div className="iv-run-strip"><strong>{modeTitle(match.mode)}</strong><span>Duel {Math.min((match.runIndex ?? 0) + 1, run.opponentIds.length)} / {run.opponentIds.length} · {run.wins} victoires</span></div>}
        {match.mode === 'training' && <p className="iv-practice-note">Mannequin {trainingGuard ? 'en garde' : 'immobile'} · tension illimitée · récupération après K.O. · aucun score enregistré</p>}
        <PentagramLiveFight infernalRules costumeOne={match.costumeOne} costumeTwo={match.costumeTwo} key={match.id} fighterOne={combatants.one.character} fighterTwo={combatants.two.character} fighterOneDefinition={combatants.oneDefinition} fighterTwoDefinition={combatants.twoDefinition} matchMode={match.mode === 'local' ? 'local' : 'ai'} aiDifficulty={save.options.difficulty} stage={stage} timeline={match.allowSeasonTwo ? STANDALONE_TIMELINE : { ...STANDALONE_TIMELINE, current: 'season_1_end', hideSpoilers: true, spoilerLevel: 'season_1' }} soundtrackEnabled={save.options.soundtrack} soundtrackStatus={soundtrack.status} onSoundtrackToggle={toggleSoundtrack} onSoundtrackPause={soundtrack.pause} onSoundtrackResume={soundtrack.resume} onExit={exitMatch} training={match.mode === 'training'} trainingGuard={trainingGuard} reducedMotion={save.options.reducedMotion} stagePresentation={save.options.stagePresentation} onMatchComplete={onMatchComplete} onNextMatch={nextMatch} nextMatchLabel={match.mode === 'tournament' ? 'Tableau du tournoi' : (match.mode === 'story' || match.mode === 'campaign') && run?.status === 'complete' ? 'Voir l’épilogue' : isRunMode(match.mode) ? run?.status === 'active' ? 'Combat suivant' : 'Bilan du parcours' : 'Revanche'} />
      </div>}

      {screen === 'codex' && <>
        <p className="iv-eyebrow">IDENTITÉS & TECHNIQUES</p><h1 ref={titleRef} tabIndex={-1}>Les combattants</h1><p className="iv-lead">{STANDALONE_ROSTER.length} profils sélectionnables. Les techniques, statistiques et confrontations sont des adaptations d’exhibition.</p>
        <label className="iv-codex-filter">Contenu du carnet<select value={scope} onChange={event => updateFranchise(franchise, event.target.value)}><option value="all">Toutes les incarnations</option><option value="season_1">Saison 1 uniquement</option></select></label>
        <NarrativeCollection save={save} allowSeasonTwo={scope === 'all'} />
        <div className="iv-codex-grid">{STANDALONE_ROSTER.filter(fighter => scope === 'all' || fighter.spoiler === 'season_1').map(fighter => <article className="iv-panel iv-dossier" key={fighter.character.id}>
          <Portrait id={fighter.character.id} />
          <div><p className="iv-eyebrow">{fighter.franchise}</p><h2>{fighter.character.name}</h2><p>{fighter.profile.style}</p>
            <ul><li>{fighter.profile.basicMove}</li><li>{fighter.profile.heavyMove}</li><li>{fighter.profile.specialMove}</li>{fighter.profile.signature && <li>{INFERNAL_SIGNATURES[fighter.profile.signature].name} · signature</li>}{INFERNAL_FINISHES[fighter.character.id] && <li>Dernier Acte · {INFERNAL_FINISHES[fighter.character.id].title}</li>}</ul>
            <small>{fighter.profile.evidence === 'onscreen' ? 'Gestes inspirés de l’écran' : fighter.profile.evidence === 'motif' ? 'Kit inspiré des motifs du personnage' : 'Kit de simulation, capacités peu documentées'}. Référence : {fighter.source}. {fighter.character.id === 'hb_stolas' && 'Incarnation avant Mastermind.'}</small>
            <StoryDossier fighterId={fighter.character.id} allowSeasonTwo={scope === 'all'} />
          </div>
        </article>)}</div>
      </>}

      {screen === 'gallery' && <ReserveGallery titleRef={titleRef} allowSeasonTwo={scope === 'all'} allowSeasonThree={allowSeasonThree} onScopeChange={allow => updateFranchise(franchise, allow ? 'all' : 'season_1')} onSeasonThreeChange={allow => changeOption('allowSeasonThree', allow)} />}

      {screen === 'options' && <>
        <p className="iv-eyebrow">À VOTRE MESURE</p><h1 ref={titleRef} tabIndex={-1}>Options & progression</h1>
        <div className="iv-options-grid"><section className="iv-panel">
          <h2>Confort de jeu</h2>
          <label className="iv-check"><input type="checkbox" checked={save.options.progressionEnabled === true} onChange={event => changeOption('progressionEnabled', event.target.checked)} /> Parcours de déblocage</label>
          <p className="iv-small">Active sept récompenses de personnages, tenues, arènes et Boss Rush, obtenues par les victoires, chroniques et Arcade. Les résultats déjà acquis comptent. Désactivé, la sélection reste libre. Le dojo, les contenus imposés par les récits et la reprise d’un parcours commencé restent accessibles. Les deux joueurs locaux partagent ce profil.</p>
          <label className="iv-check"><input type="checkbox" checked={save.options.soundtrack} onChange={event => changeOption('soundtrack', event.target.checked)} /> Musique originale des arènes</label>
          <label className="iv-check"><input type="checkbox" checked={save.options.reducedMotion} onChange={event => changeOption('reducedMotion', event.target.checked)} /> Réduire mouvements et flashes</label>
          <label>Présentation des décors<select value={save.options.stagePresentation ?? 'alive'} onChange={event => changeOption('stagePresentation', event.target.value as StandaloneOptions['stagePresentation'])}><option value="alive">Décor vivant</option><option value="reduced">Ambiance réduite</option><option value="static">Décor statique</option></select></label>
          <p className="iv-small">L’ambiance réduite fixe la caméra et ralentit les figurants ; le décor statique les immobilise. Les règles du combat restent identiques.</p>
          <label className="iv-check"><input type="checkbox" checked={allowSeasonThree} onChange={event => changeOption('allowSeasonThree', event.target.checked)} /> Autoriser les décors et créations de saison 3</label>
          <p className="iv-small">Contenu des arènes : {allowSeasonThree ? 'saisons 1, 2 et 3' : 'saisons 1 et 2'}. Ce choix s’applique aussi à la rotation des parcours.</p>
          <label>Difficulté par défaut<select value={save.options.difficulty} onChange={event => changeOption('difficulty', event.target.value as StandaloneOptions['difficulty'])}>{Object.entries(DIFFICULTIES).map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select></label>
          <p className="iv-small">Les réglages de réduction des mouvements du système sont également respectés.</p>
        </section>
          <section className="iv-panel"><h2>Sauvegarde</h2><p>Votre palmarès, vos options et le parcours en cours sont enregistrés automatiquement sur cet appareil.</p><div className="iv-inline-actions"><button className="iv-secondary" onClick={downloadSave}><Download size={16} /> Exporter</button><label className="iv-file-label"><Upload size={16} /> Importer<input type="file" accept=".json,application/json" onChange={event => void prepareImport(event)} /></label></div>{initial.status === 'invalid' && !canPersist && <button className="iv-secondary" onClick={() => { const raw = browserStorage()?.getItem('hellbound_infernal_versus_v1'); if (raw) { const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'infernal-versus-recovery.json'; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); } }}>Exporter la donnée à récupérer</button>}{pendingImport && <div className="iv-import-confirm" role="group" aria-label="Confirmer l’import"><p>{pendingImport.stats.matches} duels · {pendingImport.stats.wins} victoires. Cette sauvegarde remplacera votre progression Infernal Versus.</p><button className="iv-primary" onClick={() => { updateSave(pendingImport); setPendingImport(null); setNotice('Sauvegarde importée.'); }}>Confirmer l’import</button><button className="iv-secondary" onClick={() => setPendingImport(null)}>Annuler</button></div>}</section>
          <section className="iv-panel iv-controls"><h2>Commandes</h2><table><thead><tr><th>Action</th><th>Joueur 1</th><th>Joueur 2</th></tr></thead><tbody><tr><td>Déplacement</td><td>Q / A · D</td><td>← · →</td></tr><tr><td>Garde / accroupi</td><td>E · S</td><td>Maj. droite · ↓</td></tr><tr><td>Saut / provocation</td><td>Z / W · R</td><td>↑ · U</td></tr><tr><td>Léger / lourd / spécial</td><td>F · G · H</td><td>J · K · L</td></tr><tr><td>Signature (selon le combattant)</td><td>T</td><td>I</td></tr><tr><td>Pause / quitter</td><td colSpan={2}>P · Échap</td></tr><tr><td>Manche suivante</td><td colSpan={2}>Entrée</td></tr></tbody></table><p className="iv-small">Les boutons tactiles sont disponibles pendant chaque combat. Le spécial consomme la jauge de tension.</p></section>
          <section className="iv-panel"><h2>Derniers duels</h2>{save.recentResults.length === 0 ? <p>Aucun résultat enregistré.</p> : <ol className="iv-history">{save.recentResults.slice(0, 8).map(result => <li key={result.id}><span>{getStandaloneFighter(result.fighterId)?.character.name} / {getStandaloneFighter(result.opponentId)?.character.name}</span><strong>{result.outcome === 'won' ? 'Victoire J1' : result.outcome === 'lost' ? 'Défaite J1' : 'Égalité'}</strong></li>)}</ol>}</section>
        </div>
      </>}
      {screen !== 'fight' && <footer className="iv-footer"><span>HELLBOUND <i>—</i> INFERNAL VERSUS</span><p>Duels et histoires originales en univers alternatif • Projet de fans</p></footer>}
    </main>
  </div>;
}
