// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import reserveCatalogue from '../../art/infernal-versus/production/reserve-assets.json';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STANDALONE_FIGHTER_IDS } from '../standalone/roster';
import { GLOBAL_CAMPAIGN } from '../standalone/campaign-global';
import type { PentagramStage } from '../lib/pentagram-stages';
import type { CombatState } from '../lib/pentagram-combat';
import type { Character, TimelineState } from '../types';
import { InfernalVersus } from '../standalone/InfernalVersus';
import { applyMatchResult, buildCampaignRun, buildRun, createDefaultSave, STANDALONE_STORAGE_KEY, type StandaloneSave } from '../standalone/progression';

interface LiveProps {
  fighterOne: Character;
  fighterTwo: Character;
  timeline: TimelineState;
  matchMode: 'ai' | 'local';
  training?: boolean;
  stage: PentagramStage;
  stagePresentation?: 'alive' | 'static' | 'reduced';
  costumeOne?: string;
  costumeTwo?: string;
  onMatchComplete?: (result: CombatState) => void;
  onNextMatch?: () => void;
  onExit: () => void;
}
const runtime = vi.hoisted(() => ({ last: null as LiveProps | null }));
vi.mock('../components/PentagramLiveFight', () => ({
  PentagramLiveFight: (props: LiveProps) => {
    runtime.last = props;
    return <section aria-label="Mock combat">
      <p>{props.fighterOne.name} vs {props.fighterTwo.name}</p>
      <button onClick={() => props.onMatchComplete?.({ matchWinner: 'one' } as CombatState)}>Fixture win</button>
      <button onClick={() => props.onMatchComplete?.({ matchWinner: 'two' } as CombatState)}>Fixture loss</button>
      <button onClick={() => props.onNextMatch?.()}>Fixture next</button>
      <button onClick={props.onExit}>Fixture quit</button>
    </section>;
  },
}));
const audio = vi.hoisted(() => ({
  start: vi.fn(async () => 'started'),
  stop: vi.fn(), release: vi.fn(), pause: vi.fn(), resume: vi.fn(),
}));
vi.mock('../components/usePentagramCombatSoundtrack', () => ({
  usePentagramCombatSoundtrack: () => ({ status: 'idle', ...audio }),
}));

function saved(): StandaloneSave {
  const raw = localStorage.getItem(STANDALONE_STORAGE_KEY);
  if (!raw) throw new Error('Expected a standalone save');
  return JSON.parse(raw) as StandaloneSave;
}
function click(name: string | RegExp) { fireEvent.click(screen.getByRole('button', { name })); }
function startArcade() { click(/ARCADE/); click('Démarrer le parcours'); }
function upload(text: string) {
  const file = new File([text], 'save.json', { type: 'application/json' });
  Object.defineProperty(file, 'text', { value: async () => text });
  const input = document.querySelector<HTMLInputElement>('input[type=file]');
  if (!input) throw new Error('Import input missing');
  fireEvent.change(input, { target: { files: [file] } });
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('hellbound_hotel_db_state', 'hotel-save-sentinel');
  localStorage.setItem('h_inv_supplies', '1234');
  runtime.last = null;
  vi.clearAllMocks();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('Infernal Versus application flow', () => {
  it('completes five Arcade matches, deduplicates callbacks and resumes the route after reload', () => {
    const first = render(<InfernalVersus />);
    startArcade();
    const route = saved().run!.opponentIds;
    click('Fixture win');
    click('Fixture win');
    expect(saved().stats.matches).toBe(1);
    expect(saved().run!.index).toBe(1);
    expect(screen.getByText(/Duel 1 \/ 5/)).toBeTruthy();
    click('Fixture next');
    expect(runtime.last?.fighterTwo.id).toBe(route[1]);
    click('Fixture win');
    first.unmount();
    render(<InfernalVersus />);
    click('Continuer');
    expect(runtime.last?.fighterTwo.id).toBe(route[2]);
    for (let index = 2; index < 5; index += 1) {
      click('Fixture win');
      click('Fixture next');
    }
    expect(saved().run!.status).toBe('complete');
    expect(saved().stats.matches).toBe(5);
    expect(saved().stats.completedArcades).toBe(1);
    expect(screen.getByText(/5\/5 victoires · terminé/)).toBeTruthy();
    expect(localStorage.getItem('hellbound_hotel_db_state')).toBe('hotel-save-sentinel');
    expect(localStorage.getItem('h_inv_supplies')).toBe('1234');
  });

  it('records a defeat at duel one, preserves the opponent and requires explicit retry after reload', () => {
    const first = render(<InfernalVersus />);
    startArcade();
    const opponent = runtime.last!.fighterTwo.id;
    click('Fixture loss');
    expect(screen.getByText(/Duel 1 \/ 5/)).toBeTruthy();
    expect(saved().run!.status).toBe('failed');
    first.unmount();
    render(<InfernalVersus />);
    expect(screen.queryByRole('button', { name: 'Continuer' })).toBeNull();
    click('Réessayer le duel');
    expect(runtime.last!.fighterTwo.id).toBe(opponent);
    expect(saved().run!.status).toBe('active');
    expect(saved().run!.retries).toBe(1);
    click('Fixture win');
    expect(saved().run!.index).toBe(1);
    expect(saved().stats.losses).toBe(1);
  });

  it('preserves an existing run until another run is actually launched', () => {
    render(<InfernalVersus />);
    startArcade();
    click('Fixture quit');
    const previous = saved().run;
    click(/SURVIE/);
    expect(saved().run).toEqual(previous);
    expect(screen.getByText(/Démarrer remplacera le parcours en cours/)).toBeTruthy();
    click('Démarrer le parcours');
    expect(saved().run!.mode).toBe('survival');
    expect(saved().run!.opponentIds).toHaveLength(20);
  });

  it('passes the season-one scope to the audience and preserves it when resuming a run', () => {
    const first = render(<InfernalVersus />);
    click(/ARCADE/);
    expect(screen.getByRole('button', { name: /Baxter\s*HAZBIN/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Contenu'), { target: { value: 'season_1' } });
    expect(screen.queryByRole('button', { name: /Baxter\s*HAZBIN/ })).toBeNull();
    click('Démarrer le parcours');
    expect(runtime.last!.timeline.hideSpoilers).toBe(true);
    expect(runtime.last!.timeline.spoilerLevel).toBe('season_1');
    expect(runtime.last!.timeline.current).toBe('season_1_end');
    first.unmount();
    render(<InfernalVersus />);
    click('Continuer');
    expect(runtime.last!.timeline.hideSpoilers).toBe(true);
    expect(runtime.last!.timeline.spoilerLevel).toBe('season_1');
  });

  it('keeps both sides on the bill when browsing different universes', () => {
    render(<InfernalVersus />);
    click(/VERSUS CPU/);
    fireEvent.change(screen.getByLabelText('Univers'), { target: { value: 'Hazbin Hotel' } });
    click(/Alastor\s*HAZBIN/);
    click(/CPU · Blitzø/);
    fireEvent.change(screen.getByLabelText('Univers'), { target: { value: 'Helluva Boss' } });
    click(/Millie\s*HELLUVA/);
    click('Choisir l’arène');
    expect(screen.getByLabelText('Affiche du duel').textContent).toContain('Alastor');
    click('Lancer le combat');
    expect([runtime.last!.fighterOne.id, runtime.last!.fighterTwo.id]).toEqual(['alastor', 'hb_millie']);
  });

  it('supports local mirror matches and counts separate rematches only once each', () => {
    render(<InfernalVersus />);
    click(/2 JOUEURS/);
    expect(screen.queryByRole('button', { name: 'Lancer le combat' })).toBeNull();
    click(/J2 · Blitzø/);
    click(/Charlie Morningstar\s*HAZBIN/);
    expect(document.querySelector<HTMLElement>('.iv-stance-preview')?.style.backgroundImage).toContain('/movement/');
    click('Choisir l’arène');
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Choisissez votre arène' }));
    expect(screen.queryByLabelText('Choix du combattant')).toBeNull();
    const bar = screen.getByRole('button', { name: 'Last Call Bar' });
    bar.focus();
    fireEvent.keyDown(bar, { key: 'Home' });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Hazbin Hotel Lobby' }));
    fireEvent.click(bar);
    click('Modifier les combattants');
    expect(screen.getByRole('button', { name: /J2 · Charlie Morningstar/ }).getAttribute('aria-pressed')).toBe('true');
    click('Choisir l’arène');
    expect(screen.getByRole('button', { name: 'Last Call Bar' }).getAttribute('aria-pressed')).toBe('true');
    click('Lancer le combat');
    expect(runtime.last!.stage.id).toBe('hotel-bar');
    expect(runtime.last!.matchMode).toBe('local');
    expect(runtime.last!.fighterOne.id).toBe(runtime.last!.fighterTwo.id);
    click('Fixture win');
    click('Fixture win');
    expect(saved().stats.matches).toBe(1);
    const firstId = saved().recentResults[0].id;
    click('Fixture next');
    click('Fixture loss');
    expect(saved().stats.matches).toBe(2);
    expect(saved().recentResults[0].id).not.toBe(firstId);
  });

  it('validates imports before confirmation, keeps unrelated saves, and applies options only on confirmation', async () => {
    localStorage.setItem(STANDALONE_STORAGE_KEY, JSON.stringify(createDefaultSave()));
    render(<InfernalVersus />);
    click('Options');
    const before = localStorage.getItem(STANDALONE_STORAGE_KEY);
    upload('{broken');
    await screen.findByRole('status');
    expect(screen.queryByRole('button', { name: 'Confirmer l’import' })).toBeNull();
    expect(localStorage.getItem(STANDALONE_STORAGE_KEY)).toBe(before);
    const incoming = createDefaultSave();
    incoming.options.difficulty = 'overlord';
    upload(JSON.stringify(incoming));
    await screen.findByRole('button', { name: 'Confirmer l’import' });
    expect(localStorage.getItem(STANDALONE_STORAGE_KEY)).toBe(before);
    click('Confirmer l’import');
    expect(saved().options.difficulty).toBe('overlord');
    expect((screen.getByLabelText('Difficulté par défaut') as HTMLSelectElement).value).toBe('overlord');
    expect(localStorage.getItem('hellbound_hotel_db_state')).toBe('hotel-save-sentinel');
    expect(localStorage.getItem('h_inv_supplies')).toBe('1234');
  });

  it('preserves corrupt save bytes while browsing and presents recovery before any mutation', () => {
    localStorage.setItem(STANDALONE_STORAGE_KEY, 'corrupt-original-bytes');
    render(<InfernalVersus />);
    click('Combattants');
    click('Options');
    expect(localStorage.getItem(STANDALONE_STORAGE_KEY)).toBe('corrupt-original-bytes');
    expect(screen.getByRole('button', { name: 'Exporter la donnée à récupérer' })).toBeTruthy();
  });

  it('provides keyboard navigation, focuses each screen title and leaves training outside statistics', async () => {
    const user = userEvent.setup();
    render(<InfernalVersus />);
    screen.getByRole('button', { name: 'Options' }).focus();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Options & progression' }));
    click('Jouer');
    click(/DOJO/);
    click('Choisir l’arène');
    click('Lancer le combat');
    expect(runtime.last!.training).toBe(true);
    click('Fixture win');
    expect(saved().stats.matches).toBe(0);
  });
});

describe('playable stories and elimination cups', () => {
  function press(label: string | RegExp) {
    fireEvent.click(screen.getByText(label, { selector: 'button, .iv-mode .iv-eyebrow' }));
  }

  it('loads the Charlie prologue, saves each duel, presents Adam as rival and reopens the ending', () => {
    const initial = render(<InfernalVersus />);
    press(/HISTOIRE/);
    press('Démarrer le parcours');
    expect(screen.getByRole('heading', { name: 'Une chambre, un choix' })).toBeTruthy();
    expect(screen.getByText(/PROLOGUE · Charlie/)).toBeTruthy();
    press('Entrer en combat');
    expect(runtime.last!.fighterTwo.id).toBe('vaggie');
    press('Fixture win');
    press('Fixture next');
    expect(screen.getByText(/INTERLUDE · Charlie/)).toBeTruthy();
    initial.unmount();
    render(<InfernalVersus />);
    press('Continuer');
    press('Entrer en combat');
    expect(runtime.last!.fighterTwo.id).toBe('velvette');
    expect(runtime.last!.stage.id).toBe('vee-broadcast-studio');
    press('Fixture win');
    press('Fixture next');
    expect(screen.getByRole('heading', { name: 'Rival · Adam' })).toBeTruthy();
    press('Entrer en combat');
    press('Fixture win');
    press('Fixture next');
    expect(screen.getByText(/ÉPILOGUE · Charlie/)).toBeTruthy();
    press('Retour aux modes');
    press('Revoir l’épilogue');
    expect(saved().stats.matches).toBe(3);
    expect(screen.getByText(/ÉPILOGUE · Charlie/)).toBeTruthy();
    press('Retour aux modes');
    press('ARCADE');
    press('Démarrer le parcours');
    press('Fixture quit');
    press('Combattants');
    const entry = screen.getByText('Charlie Morningstar · Une chambre, un choix');
    fireEvent.click(entry);
    expect(entry.closest('details')?.open).toBe(true);
    expect(screen.getByText(/Charlie laisse la clé à portée/)).toBeTruthy();
  }, 30_000);

  it('keeps a drawn cup through reload, shows CPU results and ends the cup on defeat', () => {
    const first = render(<InfernalVersus />);
    press(/TOURNOI/);
    press('Démarrer le parcours');
    expect(screen.getAllByText('À déterminer')).toHaveLength(6);
    const opponents = saved().run!.opponentIds;
    press('Disputer le match');
    press('Fixture win');
    first.unmount();
    render(<InfernalVersus />);
    press('Continuer');
    expect(screen.getByRole('heading', { name: 'Demi-finales', level: 1 })).toBeTruthy();
    expect(screen.getAllByLabelText('Victoire')).toHaveLength(4);
    press('Disputer le match');
    expect(runtime.last!.fighterTwo.id).toBe(opponents[1]);
    press('Fixture loss');
    press('Fixture next');
    expect(screen.getByRole('heading', { name: 'Palmarès du tournoi' })).toBeTruthy();
    expect(screen.getAllByLabelText('Victoire')).toHaveLength(7);
    press('Retour aux modes');
    expect(screen.queryByRole('button', { name: 'Réessayer le duel' })).toBeNull();
    press('Voir le tableau final');
    expect(screen.getByRole('heading', { name: 'Palmarès du tournoi' })).toBeTruthy();
  }, 30_000);
});

describe('guide integration and narrative compatibility', () => {
  it('plays nine campaign chapters with changing actors, a retry, reload and a permanent epilogue', () => {
    let view = render(<InfernalVersus />);
    click(/CAMPAGNE/);
    click('Commencer la campagne');
    expect(screen.getByRole('heading', { name: 'Une invitation sans petites lignes' })).toBeTruthy();
    const actors: string[] = [];
    for (let index = 0; index < 9; index++) {
      if (index === 2) {
        view.unmount();
        view = render(<InfernalVersus />);
        click('Continuer');
      }
      click('Entrer en combat');
      actors.push(runtime.last!.fighterOne.id);
      expect(runtime.last!.fighterTwo.id).toBe(GLOBAL_CAMPAIGN.chapters[index].opponentId);
      expect(runtime.last!.stage.id).toBe(GLOBAL_CAMPAIGN.chapters[index].stageId);
      if (index === 1) {
        click('Fixture loss');
        click('Fixture next');
        click('Réessayer le duel');
        click('Entrer en combat');
        expect(runtime.last!.fighterOne.id).toBe('hb_blitzo');
      }
      click('Fixture win');
      click('Fixture win');
      click('Fixture next');
    }
    expect(actors).toEqual(['charlie', 'hb_blitzo', 'angeldust', 'hb_loona', 'vaggie', 'hb_millie', 'hb_fizzarolli', 'alastor', 'charlie']);
    expect(saved().run?.status).toBe('complete');
    expect(saved().stats).toMatchObject({ matches: 10, wins: 9, losses: 1 });
    expect(saved().campaignEndings).toEqual(['signal-libre:1']);
    expect(screen.getByText(/ÉPILOGUE · CAMPAGNE GLOBALE/)).toBeTruthy();
    click('Retour aux modes');
    click('Clore le parcours');
    click('Combattants');
    expect(screen.getByText('Campagne globale · La nuit du signal libre')).toBeTruthy();
    expect(localStorage.getItem('hellbound_hotel_db_state')).toBe('hotel-save-sentinel');
  }, 30_000);

  it('resumes a pre-guide route with its original rival, scenery, pictures and archived ending', () => {
    const run = buildRun('story', 'charlie', STANDALONE_FIGHTER_IDS, [], 71, 1);
    delete run.routeVersion;
    const legacy = {
      version: 1,
      options: { soundtrack: true, reducedMotion: false, difficulty: 'standard' },
      stats: createDefaultSave().stats,
      storyEndings: [], recentResults: [], processedResultIds: [], run,
    };
    localStorage.setItem(STANDALONE_STORAGE_KEY, JSON.stringify(legacy));
    render(<InfernalVersus />);
    click('Continuer');
    expect(screen.getByRole('heading', { name: 'Une place à la table' })).toBeTruthy();
    for (const opponent of ['vaggie', 'alastor', 'adam']) {
      click('Entrer en combat');
      expect(runtime.last!.fighterTwo.id).toBe(opponent);
      click('Fixture win');
      click('Fixture next');
    }
    expect(saved().storyCompletions).toEqual([{ fighterId: 'charlie', routeVersion: 1 }]);
    click('Retour aux modes');
    click('Combattants');
    expect(screen.getByText('Charlie Morningstar · Une place à la table · Archive')).toBeTruthy();
    expect(screen.queryByText('Charlie Morningstar · Une chambre, un choix')).toBeNull();
  });

  it('does not retain a hidden season-two fighter when a filtered story list is empty', () => {
    render(<InfernalVersus />);
    click(/HISTOIRE/);
    fireEvent.change(screen.getByLabelText('Univers'), { target: { value: 'Helluva Boss' } });
    click(/Mammon\s*HELLUVA/);
    fireEvent.change(screen.getByLabelText('Contenu'), { target: { value: 'season_1' } });
    expect(screen.getByRole('button', { name: 'Démarrer le parcours' }).hasAttribute('disabled')).toBe(true);
    expect(screen.queryByRole('heading', { name: 'Mammon' })).toBeNull();
    click('Modes de jeu');
    click(/VERSUS CPU/);
    click('Choisir l’arène');
    click('Lancer le combat');
    expect(runtime.last!.fighterOne.id).not.toBe('hb_mammon');
    expect(runtime.last!.timeline.spoilerLevel).toBe('season_1');
    click('Fixture quit');
    click(/CAMPAGNE/);
    expect(screen.queryByRole('button', { name: 'Commencer la campagne' })).toBeNull();
    expect(screen.queryByText(GLOBAL_CAMPAIGN.intro)).toBeNull();
  });

  it('preserves a completed campaign while its epilogue is hidden by the season-one filter', () => {
    let complete: StandaloneSave = { ...createDefaultSave(), run: buildCampaignRun(STANDALONE_FIGHTER_IDS, 94) };
    for (const [index, chapter] of GLOBAL_CAMPAIGN.chapters.entries()) {
      complete = applyMatchResult(complete, { id: `filter-ending-${index}`, mode: 'campaign', fighterId: chapter.fighterId, opponentId: chapter.opponentId, outcome: 'won', playedAt: index });
    }
    const raw = JSON.stringify(complete);
    localStorage.setItem(STANDALONE_STORAGE_KEY, raw);
    render(<InfernalVersus />);
    click('Combattants');
    fireEvent.change(screen.getByLabelText('Contenu du carnet'), { target: { value: 'season_1' } });
    expect(screen.queryByText(GLOBAL_CAMPAIGN.ending)).toBeNull();
    click('Jouer');
    const review = screen.getByRole('button', { name: 'Revoir l’épilogue' });
    expect(review.hasAttribute('disabled')).toBe(true);
    fireEvent.click(review);
    expect(screen.queryByText(GLOBAL_CAMPAIGN.ending)).toBeNull();
    expect(localStorage.getItem(STANDALONE_STORAGE_KEY)).toBe(raw);
    click('Combattants');
    fireEvent.change(screen.getByLabelText('Contenu du carnet'), { target: { value: 'all' } });
    click('Jouer');
    click('Revoir l’épilogue');
    expect(screen.getByText(GLOBAL_CAMPAIGN.ending)).toBeTruthy();
    expect(saved().campaignEndings).toEqual(['signal-libre:1']);
  });

  it('filters reserve art without changing the roster and keeps scene preferences after reload', () => {
    const view = render(<InfernalVersus />);
    click('Galerie');
    expect(document.querySelectorAll('.iv-reserve-card')).toHaveLength(reserveCatalogue.assets.length);
    fireEvent.change(screen.getByLabelText('Catégorie'), { target: { value: 'projectile' } });
    const dart = screen.getByRole('button', { name: /Fléchette tranquillisante/ });
    fireEvent.click(dart);
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: /Fléchette tranquillisante/ }));
    click('Refermer l’aperçu');
    expect(document.activeElement).toBe(dart);
    fireEvent.change(screen.getByLabelText('Contenu de la galerie'), { target: { value: 'season_1' } });
    expect(document.querySelectorAll('.iv-reserve-card')).toHaveLength(0);
    click('Options');
    fireEvent.change(screen.getByLabelText('Présentation des décors'), { target: { value: 'static' } });
    view.unmount();
    render(<InfernalVersus />);
    expect(screen.getByText('combattants', { selector: 'span' }).querySelector('strong')?.textContent).toBe(String(STANDALONE_FIGHTER_IDS.length));
    click(/VERSUS CPU/);
    click('Choisir l’arène');
    click('Lancer le combat');
    expect(runtime.last!.stagePresentation).toBe('static');
  });

  it('separates season-one accessories from season-two props in the reserve gallery', () => {
    render(<InfernalVersus />);
    click('Galerie');
    fireEvent.change(screen.getByLabelText('Catégorie'), { target: { value: 'prop' } });
    expect(screen.getByRole('button', { name: /Cristal asmodéen/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Siège-coque rose/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Contenu de la galerie'), { target: { value: 'season_1' } });
    expect(screen.queryByRole('button', { name: /Cristal asmodéen/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Siège-coque rose/ })).toBeNull();
    click(/Projecteur de cintre/);
    expect(screen.getByRole('heading', { name: /Projecteur de cintre/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /C.H.E.R.U.B., S1E4/ }).getAttribute('href')).toContain('1ZFseYPmkAk');
  });

  it('requires a saved season-three opt-in and safely replaces a hidden selected arena', () => {
    const legacy = createDefaultSave();
    delete legacy.options.allowSeasonThree;
    legacy.run = buildRun('arcade', 'charlie', STANDALONE_FIGHTER_IDS, [], 81);
    const original = JSON.stringify(legacy);
    localStorage.setItem(STANDALONE_STORAGE_KEY, original);
    const view = render(<InfernalVersus />);
    click(/VERSUS CPU/);
    click('Choisir l’arène');
    const option = screen.getByLabelText('Autoriser les décors et créations de saison 3') as HTMLInputElement;
    expect(option.checked).toBe(false);
    expect(screen.queryByRole('button', { name: /Australie · Désert S3/ })).toBeNull();
    expect(localStorage.getItem(STANDALONE_STORAGE_KEY)).toBe(original);
    fireEvent.click(option);
    expect(saved().options.allowSeasonThree).toBe(true);
    click(/Australie · Désert S3/);
    fireEvent.click(option);
    expect(screen.queryByRole('button', { name: /Australie · Désert S3/ })).toBeNull();
    expect(document.querySelector('img[src*="australia-desert-s3"]')).toBeNull();
    click('Lancer le combat');
    expect(runtime.last!.stage.id).toBe('hotel-lobby');
    expect(saved().run).toEqual(legacy.run);
    expect(saved().stats).toEqual(legacy.stats);
    click('Fixture quit');
    click('Options');
    fireEvent.click(screen.getByLabelText('Autoriser les décors et créations de saison 3'));
    view.unmount();
    render(<InfernalVersus />);
    click(/VERSUS CPU/);
    click('Choisir l’arène');
    expect((screen.getByLabelText('Autoriser les décors et créations de saison 3') as HTMLInputElement).checked).toBe(true);
    click(/Australie · Désert S3/);
    click('Lancer le combat');
    expect(runtime.last!.stage.id).toBe('australia-desert-s3');
    expect(localStorage.getItem('hellbound_hotel_db_state')).toBe('hotel-save-sentinel');
  });

  it('saves a static costume and passes it to combat after reloading', () => {
    const view = render(<InfernalVersus />);
    click(/VERSUS CPU/);
    click(/Moxxie\s*HELLUVA/);
    fireEvent.change(screen.getByLabelText('Tenue de Moxxie'), { target: { value: 'hb_moxxie-moxxine' } });
    expect(saved().wardrobe?.one?.hb_moxxie).toBe('hb_moxxie-moxxine');
    view.unmount();
    render(<InfernalVersus />);
    click(/VERSUS CPU/);
    click(/Moxxie\s*HELLUVA/);
    expect((screen.getByLabelText('Tenue de Moxxie') as HTMLSelectElement).value).toBe('hb_moxxie-moxxine');
    expect(screen.getByText(/la même illustration reste affichée pendant toutes les actions/)).toBeTruthy();
    click('Choisir l’arène');
    click('Lancer le combat');
    expect(runtime.last!.costumeOne).toBe('hb_moxxie-moxxine');
  });

  it('hides a saved season-two costume in season-one selection and combat without deleting it', () => {
    render(<InfernalVersus />);
    click(/VERSUS CPU/);
    click(/Moxxie\s*HELLUVA/);
    fireEvent.change(screen.getByLabelText('Tenue de Moxxie'), { target: { value: 'hb_moxxie-moxxine' } });
    fireEvent.change(screen.getByLabelText('Contenu'), { target: { value: 'season_1' } });
    expect(screen.queryByRole('option', { name: 'Moxxine · illustration statique' })).toBeNull();
    expect(screen.queryByRole('img', { name: 'Moxxine · illustration statique' })).toBeNull();
    expect(saved().wardrobe?.one?.hb_moxxie).toBe('hb_moxxie-moxxine');
    click('Choisir l’arène');
    click('Lancer le combat');
    expect(runtime.last!.costumeOne).toBeUndefined();
    click('Fixture quit');
    click(/VERSUS CPU/);
    fireEvent.change(screen.getByLabelText('Contenu'), { target: { value: 'all' } });
    click(/Moxxie\s*HELLUVA/);
    expect((screen.getByLabelText('Tenue de Moxxie') as HTMLSelectElement).value).toBe('hb_moxxie-moxxine');
  });

  it('identifies original AU support art separately from series references', () => {
    render(<InfernalVersus />);
    click('Galerie');
    fireEvent.change(screen.getByLabelText('Rechercher une création'), { target: { value: 'Marlow' } });
    click(/Marlow Glass/);
    expect(screen.getByText('Personnage original créé pour la simulation du projet. Il ne fait pas partie des séries.')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Original AU du projet/ }).getAttribute('href')).toContain('/public/assets/sprites/portraits/sim_applicant_marlow.png');
    expect(document.querySelectorAll('.iv-reserve-card')).toHaveLength(1);
  });
});
