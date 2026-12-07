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
 *                 what the case really takes. Nothing is read where there is no layout (a test).
 * Depends on:     ./frontBox.js (type)
 */
import type { FrontParts } from './frontBox.js';

/** One hidden element with the classes of a part of the front case, appended to `host`. */
function ghost(host: HTMLElement, tag: string, className: string, inner = ''): HTMLElement {
  const el = document.createElement(tag);
  el.className = className;
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none';
  el.innerHTML = inner;
  host.append(el);
  return el;
}

/** The heights of the risen gem, the label and one line of the meaning, or null with no layout. */
export function measureFrontParts(host: HTMLElement): FrontParts | null {
  const gem = ghost(host, 'span', 'artifact artifact-large', '<span class="artifact-gem"></span>');
  const label = ghost(host, 'p', 'rise-label', 'Prize');
  const meaning = ghost(host, 'p', 'centre-meaning', 'Prize');
  const parts = {
    gem: gem.querySelector('.artifact-gem')?.getBoundingClientRect().height ?? 0,
    label: label.getBoundingClientRect().height,
    meaning: meaning.getBoundingClientRect().height,
  };
  gem.remove();
  label.remove();
  meaning.remove();
  return parts.gem > 0 && parts.label > 0 && parts.meaning > 0 ? parts : null;
}
