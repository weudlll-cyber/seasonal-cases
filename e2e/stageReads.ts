/**
 * @file   e2e/stageReads.ts
 * @brief  Reads of the stage as the page paints it, for the all-sizes test (D128, D129): whether the plan
 *         has settled, the cases on the stage, the case at the front with the owner badge, the set and the
 *         sizes the template fixes, the arena.
 *
 * Responsibility: each read runs in the page and returns the painted boxes the browser gives (3D faces
 *                 included, as projected); a box of a pixel or less, or a hidden one, is not painted.
 *                 `planSettled` says whether the arena's plan is the one for its box now (`data-plan`,
 *                 ./apps/web/src/stage/useArenaLayout.ts) and no case is gliding. ./stageGeometry.ts judges
 *                 what these reads give.
 * Depends on:     @playwright/test (types)
 */
import type { Page } from '@playwright/test';

export interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

export interface Part {
  what: string;
  box: Box;
}

/** A case on the stage as the page paints it. */
export interface CaseRead {
  n: string;
  back: boolean;
  low: boolean;
  // Which level of its row's stagger its plate stands on (0: the highest, D133).
  level: number;
  parts: Part[];
  picture: Box | null;
  plate: Box | null;
  // The name's box width, and what ten characters of it (with the ellipsis where it is cut) need.
  ten: { has: number; need: number } | null;
}

/** The case at the front, if one is there, with the owner badge, and the stage it stands on. */
export interface FrontRead {
  parts: Part[];
  stage: Box;
}

/** The arena: its box (a PC: the scroller; a phone: the arena), its plates' font and what scrolls, px. */
export interface ArenaRead {
  box: Box;
  plateFont: number;
  over: number[];
}

/** Whether the plan in place is the one for the arena's box and fit now, and no case glides. */
export async function planSettled(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const scroller = document.querySelector<HTMLElement>('.arena-scroll');
    if (scroller === null || scroller.classList.contains('is-gliding')) return false;
    const plan = scroller.dataset['plan'] ?? '';
    const phone = document.documentElement.dataset['skView'] === 'phone';
    const width = scroller.offsetWidth - (phone ? 17 : 0);
    const fit = parseFloat(getComputedStyle(scroller).getPropertyValue('--fit')) || 1;
    const [w, h, f] = plan.split(':');
    const height = phone ? Number(h) : scroller.offsetHeight;
    return Number(w) === width && Number(h) === height && Number(f) === fit;
  });
}

/** The cases on the stage (not the one away at the front): their painted parts (front, lid, latches,
 * handle, the artifact's gem where it shows, the plate), and the room their names have. An opened case in
 * a row keeps its gem out of sight under the ajar lid (D130): a hidden part is not painted. */
export function readCases(page: Page): Promise<CaseRead[]> {
  return page.locator('.case-token:not(.is-away)').evaluateAll((tokens) => {
    const boxOf = (el: Element): Box => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      return { l: left, t: top, r: right, b: bottom };
    };
    const PARTS = {
      case: '.cp-front',
      lid: '.cp-lid',
      latch: '.cp-latch',
      handle: '.cp-handle',
      artifact: '.cp-content .artifact-gem',
      plate: '.case-owner',
    };
    const canvas = document.createElement('canvas').getContext('2d');
    return tokens.map((token) => {
      const parts = Object.entries(PARTS).flatMap(([what, s]) =>
        Array.from(token.querySelectorAll(s))
          .filter((el) => getComputedStyle(el).visibility !== 'hidden')
          .map((el) => ({ what, box: boxOf(el) }))
          .filter((p) => p.box.r - p.box.l > 1 && p.box.b - p.box.t > 1),
      );
      const picture = token.querySelector('.case-picture');
      const plate = token.querySelector('.case-owner');
      const name = token.querySelector<HTMLElement>('.owner-name');
      let ten = null;
      if (plate !== null && name !== null && canvas !== null) {
        canvas.font = getComputedStyle(name).font;
        // A cut name ends in an ellipsis, which takes its own room from the name's box. A long name's cut
        // part is its tail (the shared name rule, D155).
        const tail = name.querySelector('.player-name-tail');
        const cut = tail !== null && tail.scrollWidth > tail.clientWidth + 0.5;
        const text = (plate.getAttribute('title') ?? '').slice(0, 10) + (cut ? '…' : '');
        ten = { has: name.getBoundingClientRect().width, need: canvas.measureText(text).width };
      }
      return {
        n: token.getAttribute('data-case') ?? '?',
        back: token.classList.contains('is-back'),
        low: token.classList.contains('is-low'),
        level: Number(token.getAttribute('data-level') ?? 0),
        parts,
        picture: picture === null ? null : boxOf(picture),
        plate: plate === null ? null : boxOf(plate),
        ten,
      };
    });
  });
}

/** The case at the front: its painted parts, its label, its pill and the owner badge with its figure. */
export function readFront(page: Page): Promise<FrontRead> {
  return page.evaluate(() => {
    const boxOf = (el: Element): Box => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      return { l: left, t: top, r: right, b: bottom };
    };
    const stageEl = document.querySelector('.stage-screen');
    const stage = stageEl === null ? { l: 0, t: 0, r: 0, b: 0 } : boxOf(stageEl);
    const centre = document.querySelector('.centre[data-phase="front"]');
    if (centre === null) return { parts: [], stage };
    const PARTS = {
      case: '.cp-front',
      lid: '.cp-lid',
      latch: '.cp-latch',
      handle: '.cp-handle',
      artifact: '.cp-content',
      label: '.rise-label',
      pill: '.centre-meaning',
    };
    const els = Object.entries(PARTS).flatMap(([what, s]) =>
      Array.from(centre.querySelectorAll(s)).map((el) => ({ what, el })),
    );
    const badge = document.querySelector('.owner-badge');
    if (badge !== null) els.push({ what: 'badge', el: badge });
    // The owner's whole player figure in the badge's medal (D128), drawn once its picture has loaded.
    const figure = badge?.querySelector<HTMLImageElement>('.badge-figure .player-figure.is-full');
    if (figure !== undefined && figure !== null && figure.complete && figure.naturalWidth > 0) {
      els.push({ what: 'figure', el: figure });
    }
    const parts = els
      .filter(({ el }) => getComputedStyle(el).visibility !== 'hidden')
      .map(({ what, el }) => ({ what, box: boxOf(el) }))
      .filter((p) => p.box.r - p.box.l > 1 && p.box.b - p.box.t > 1);
    return { parts, stage };
  });
}

/** The stage set and sizes the template fixes (D129, D130): the screen on the wall, a row case's and the
 * front case's picture widths, the owner tag's name size and the kit's lead size beside it, the front case's
 * label and meaning text sizes, px; and every text shown on the page smaller than the kit's small size. */
export interface SetRead {
  screen: Box | null;
  rowCase: number | null;
  frontCase: number | null;
  name: number | null;
  lead: number | null;
  labelFont: number | null;
  pillFont: number | null;
  small: number;
  tiny: string[];
}

/** The kit's small size (`--sk-font-size-small`, px) and every painted text on the page under it (at most
 * six, each named by its element, its first characters and its size). */
function readTiny(page: Page): Promise<Pick<SetRead, 'small' | 'tiny'>> {
  return page.evaluate(() => {
    const probe = document.createElement('span');
    probe.style.fontSize = 'var(--sk-font-size-small)';
    document.body.append(probe);
    const small = parseFloat(getComputedStyle(probe).fontSize);
    probe.remove();
    // Every element with its own text that is painted: shown, not the kit's read-out-only box.
    const tiny: string[] = [];
    for (const el of Array.from(document.body.querySelectorAll<HTMLElement>('*'))) {
      const text = Array.from(el.childNodes)
        .filter((c) => c.nodeType === Node.TEXT_NODE)
        .map((c) => c.textContent)
        .join('')
        .trim();
      if (text === '' || el.closest('.sk-visually-hidden, [hidden]') !== null) continue;
      const style = getComputedStyle(el);
      const { width, height } = el.getBoundingClientRect();
      if (style.visibility === 'hidden' || width < 1 || height < 1) continue;
      const size = parseFloat(style.fontSize);
      if (size < small - 0.5 && tiny.length < 6)
        tiny.push(
          `${el.tagName.toLowerCase()}.${el.className} "${text.slice(0, 16)}" ${size.toFixed(1)} px`,
        );
    }
    return { small, tiny };
  });
}

export async function readSet(page: Page): Promise<SetRead> {
  const sizes = await readTiny(page);
  const set = await page.evaluate(() => {
    const boxOf = (el: Element): Box => {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      return { l: left, t: top, r: right, b: bottom };
    };
    const widthOf = (selector: string): number | null => {
      const el = document.querySelector(selector);
      return el === null ? null : el.getBoundingClientRect().width;
    };
    const screen = document.querySelector('.sg-screen');
    const name = document.querySelector('.owner-badge .badge-name');
    let lead: number | null = null;
    if (name?.parentElement) {
      // The kit's lead size where the name stands: a probe with that size beside it, then gone again.
      const probe = document.createElement('span');
      probe.style.fontSize = 'var(--sk-fit-font-size-lead, var(--sk-font-size-lead))';
      name.parentElement.append(probe);
      lead = parseFloat(getComputedStyle(probe).fontSize);
      probe.remove();
    }
    const fontOf = (selector: string): number | null => {
      const el = document.querySelector(selector);
      return el === null ? null : parseFloat(getComputedStyle(el).fontSize);
    };
    return {
      labelFont: fontOf('.centre[data-phase="front"] .rise-label:not(.is-held)'),
      pillFont: fontOf('.centre[data-phase="front"] .centre-meaning:not(.is-held)'),
      screen: screen === null ? null : boxOf(screen),
      rowCase: widthOf('.case-token:not(.is-away) .case-picture'),
      frontCase: widthOf('.centre[data-phase="front"] .case-picture'),
      name: name === null ? null : parseFloat(getComputedStyle(name).fontSize),
      lead,
    };
  });
  return { ...set, ...sizes };
}

/** The arena's box, its plates' font and how far the arena and the page scroll. */
export function readArena(page: Page, pc: boolean): Promise<ArenaRead | null> {
  return page.evaluate((onPc) => {
    const el = document.querySelector<HTMLElement>(onPc ? '.arena-scroll' : '.arena');
    const scroller = document.querySelector<HTMLElement>('.arena-scroll');
    if (el === null || scroller === null) return null;
    const { left, top, right, bottom } = el.getBoundingClientRect();
    const plate = document.querySelector('.case-owner');
    const root = document.documentElement;
    return {
      box: { l: left, t: top, r: right, b: bottom },
      plateFont: plate === null ? 14 : parseFloat(getComputedStyle(plate).fontSize),
      over: [
        scroller.scrollWidth - scroller.clientWidth,
        scroller.scrollHeight - scroller.clientHeight,
        root.scrollWidth - root.clientWidth,
        root.scrollHeight - root.clientHeight,
      ],
    };
  }, pc);
}
