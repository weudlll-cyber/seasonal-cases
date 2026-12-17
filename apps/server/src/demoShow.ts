/**
 * @file   apps/server/src/demoShow.ts
 * @brief  The demo show of the development server: one show played through by itself, with the hard
 *         cases built in (kit HANDBOOK "A played match proves it", K171).
 *
 * Responsibility: thirty cases, every one owned, owners with the longest allowed names (made up),
 *                 and one case left for the person watching as a player, whose name sorts after all
 *                 others, so their entry is the last on the registration board (case 30) and in the
 *                 players panel. The director takes the show through registration, the stage, six
 *                 cases opened and sent back, and the early end, on timers; it holds the direction as
 *                 the organiser who started it and stops as soon as a step is refused (somebody else
 *                 directing). Registered by ./devRoutes.ts only, so it exists in development alone.
 * Depends on:     @sc/application (types), @sc/contracts, @sc/domain
 */
import type { Outcome, ShowService } from '@sc/application';
import { NAME_MAX } from '@sc/contracts';
import { seededRandom, type Actor } from '@sc/domain';

export const DEMO_CASES = 30;
/** The name the watching player signs in with: it sorts after every other owner's. */
export const DEMO_PLAYER_NAME = 'Zoe Wunderlich-Zimmermann-Zapfel';
/** The case left free for that player; the director claims it under this name if nobody does. */
export const DEMO_PLAYER_CASE = DEMO_CASES;

const FIRST_NAMES =
  'Alma Berta Carlo Dorit Edgar Frieda Gustl Hanne Ingo Jonne Karla Ludwig Mira Nils Oda Paula Quirin Rosa Silvan Tilda Urs Vroni Wanda Xaver Yara Anton Bruno Clara Dario';
const SURNAME = 'Oberhausen-Zimmermann-Wunderlich';

/** Twenty-nine made-up owners, each name exactly as long as a name may be. */
export const DEMO_OWNERS: readonly string[] = FIRST_NAMES.split(' ').map((first) =>
  `${first} ${SURNAME}`.slice(0, NAME_MAX),
);

export type DemoPhase = 'idle' | 'registration' | 'stage' | 'play' | 'ceremony';

/** How long each part stands, ms. */
export const DEMO_TIMES = {
  claim: 250,
  registration: 20_000,
  stage: 12_000,
  begin: 4000,
  select: 2500,
  open: 4500,
  owner: 4500,
  back: 3500,
  // How often a part held for a watcher looks again.
  hold: 1000,
} as const;

// A watcher (the played match asks for the state) has the demo stay in a part until it has asked twice
// during it: its round of pictures over twelve windows can take over a minute, longer than a part. Who
// only looks on never asks, so nothing waits.
const READS_PER_PART = 2;

// The cases the director opens, the player's among them (its owner step shows their badge).
const OPENED = [3, 8, DEMO_PLAYER_CASE, 14, 19, 22] as const;

interface Cue {
  readonly after: number;
  readonly run: () => Outcome | null;
  readonly phase?: DemoPhase;
  // The last step of what is seen now: a watcher is waited for before it (the board, the stage, the play).
  readonly ends?: true;
}

const actorOf = (name: string): Actor => ({ id: `demo-${name}`, name });

function registrationCues(shows: ShowService, id: string, by: Actor, seed: string): Cue[] {
  const claim = (name: string, caseNumber: number, after: number): Cue => ({
    after,
    run: () => shows.claim(id, actorOf(name), caseNumber % 6, caseNumber),
  });
  const owners = DEMO_OWNERS.map((name, i) => claim(name, i + 1, DEMO_TIMES.claim));
  const lastOne: Cue = {
    after: DEMO_TIMES.registration,
    ends: true,
    run: () => {
      // A player holds one claim, the latest: who moved on to another case left this one free.
      const held = new Map(shows.get(id)?.claims.map((c) => [c.player.id, c.caseNumber]));
      return [...held.values()].includes(DEMO_PLAYER_CASE)
        ? null
        : shows.claim(id, actorOf(DEMO_PLAYER_NAME), 0, DEMO_PLAYER_CASE);
    },
  };
  return [
    ...owners,
    lastOne,
    { after: 0, run: () => shows.closeRegistration(id, by.id) },
    // Seeded: one seed hides the same prizes in the same cases.
    { after: 0, run: () => shows.seal(id, by.id, seededRandom(seed)) },
    { after: 0, run: () => shows.start(id, by), phase: 'stage' },
  ];
}

function directionCues(shows: ShowService, id: string, by: Actor): Cue[] {
  const opened = OPENED.flatMap((n, i): Cue[] => [
    {
      after: i === 0 ? DEMO_TIMES.begin : DEMO_TIMES.back,
      run: () => shows.select(id, by.id, n),
    },
    {
      after: DEMO_TIMES.select,
      run: () => shows.step(id, by.id, 'open'),
      phase: 'play',
      ...(i === 0 && { ends: true }),
    },
    { after: DEMO_TIMES.open, run: () => shows.step(id, by.id, 'owner') },
    { after: DEMO_TIMES.owner, run: () => shows.step(id, by.id, 'return') },
  ]);
  return [
    { after: DEMO_TIMES.stage, run: () => shows.begin(id, by.id) },
    ...opened,
    { after: DEMO_TIMES.back, run: () => shows.endShow(id, by.id), phase: 'ceremony', ends: true },
  ];
}

export interface DemoShow {
  /** Makes a new demo show with `by` as its organiser and plays it; a running one is left as it is. */
  start(by: Actor): Outcome;
  state(): { readonly phase: DemoPhase; readonly showId: string | null };
  stop(): void;
}

export function demoShow(
  shows: ShowService,
  log: (message: string) => void,
  seed = 'demo-show',
): DemoShow {
  let phase: DemoPhase = 'idle';
  let showId: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  // How often the state was asked for during this part, and whether anybody asked at all.
  let reads = 0;
  let watched = false;

  const stop = (): void => {
    clearTimeout(timer);
  };
  // One cue after the other; a refused step ends the demo where it is.
  const play = (cues: readonly Cue[], at: number, after = cues[at]?.after): void => {
    const cue = cues[at];
    if (cue === undefined) return;
    timer = setTimeout(() => {
      if (cue.ends === true && watched && reads < READS_PER_PART) {
        play(cues, at, DEMO_TIMES.hold);
        return;
      }
      const outcome = cue.run();
      if (outcome !== null && !outcome.ok) {
        log(`demo show stopped: ${outcome.error}`);
        return;
      }
      if (cue.phase !== undefined && cue.phase !== phase) reads = 0;
      phase = cue.phase ?? phase;
      play(cues, at + 1);
    }, after);
  };

  return {
    start(by) {
      stop();
      const made = shows.createShow(by, { cases: DEMO_CASES, winners: 3, labels: [] });
      if (!made.ok) return made;
      const id = made.model.id;
      const opened = shows.openRegistration(id, by.id);
      if (!opened.ok) return opened;
      showId = id;
      phase = 'registration';
      reads = 0;
      watched = false;
      play([...registrationCues(shows, id, by, seed), ...directionCues(shows, id, by)], 0);
      return opened;
    },
    state: () => {
      reads += 1;
      watched = true;
      return { phase, showId };
    },
    stop,
  };
}
