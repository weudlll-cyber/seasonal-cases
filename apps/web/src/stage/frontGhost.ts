/**
 * @file   apps/web/src/stage/frontGhost.ts
 * @brief  The sizes of the parts of the case at the front that follow the text, measured from the
 *         page's own CSS.
 *
 * Responsibility: the front case's box is its body (a share of its width) plus the risen artifact over
 *                 it and the label and the meaning under it (D125), which are as high as their fonts make them,
 *                 and the kit's fit scale and a short window change those fonts (./front.css,
 *                 ./artifact.css). `measureFrontParts` puts one hidden copy of each part into the
 *                 stage, reads its height and removes it again, so the plan (./frontBox.ts) reserves
 *                 what the case really takes; so too the owner's badge with the longest name
 *                 (./ownerBadge.css), whose box the PC plan places clear of every case and plate (D129,
 *                 ./ownerTag.ts). Nothing is read where
 *                 there is no layout (a test).
 * Depends on:     ./frontBox.js (type)
 */
import type { FrontParts } from './frontBox.js';

/** One hidden element with the classes of a part of the front case, appended to `host`. Its top is set and
 * its bottom released: a part placed by its bottom (the owner tag's `--tag-bottom`) would otherwise stretch
 * from the stage's top to there; so too its right end and its width's cap (the tag's `--tag-end` and
 * `--tag-width`, which the plan sets from this very measure). */
function ghost(host: HTMLElement, tag: string, className: string, inner = ''): HTMLElement {
  const el = document.createElement(tag);
  el.className = className;
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText =
    'position:absolute;left:-9999px;right:auto;top:0;bottom:auto;max-width:none;' +
    'visibility:hidden;pointer-events:none';
  el.innerHTML = inner;
  host.append(el);
  return el;
}

// The owner's badge as high as the longest name makes it (32 characters, the game's NAME_MAX), so the PC
// plan keeps its band free for every owner (./rowsPlan.ts, D128).
const BADGE =
  '<span class="badge-medal"></span><p class="badge-plate"><span class="badge-case">Case 36 belongs to</span>' +
  '<span class="badge-who"><span class="player-name badge-name">Wolfgang Amadeus Mozart-Schubert</span>' +
  '<span class="rank-badge">Rank 5</span></span></p>';

/** The heights of the risen gem, the label, one line of the meaning and the owner's badge (and its width),
 * or null with no layout. */
export function measureFrontParts(host: HTMLElement): FrontParts | null {
  const gem = ghost(host, 'span', 'artifact artifact-large', '<span class="artifact-gem"></span>');
  const label = ghost(host, 'p', 'rise-label', 'Prize');
  const meaning = ghost(host, 'p', 'centre-meaning', 'Prize');
  const badge = ghost(host, 'div', 'owner-badge', BADGE);
  const tag = badge.getBoundingClientRect();
  const parts = {
    gem: gem.querySelector('.artifact-gem')?.getBoundingClientRect().height ?? 0,
    label: label.getBoundingClientRect().height,
    meaning: meaning.getBoundingClientRect().height,
    badge: tag.height,
    badgeW: tag.width,
  };
  for (const el of [gem, label, meaning, badge]) el.remove();
  return parts.gem > 0 && parts.label > 0 && parts.meaning > 0 ? parts : null;
}
