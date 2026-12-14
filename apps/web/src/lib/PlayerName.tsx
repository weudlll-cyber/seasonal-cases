/**
 * @file   apps/web/src/lib/PlayerName.tsx
 * @brief  A player's name, wherever room may be short: its first ten characters always show (D155).
 *
 * Responsibility: the one rule for every place that shows a name. A short name is one piece and never cut.
 *                 A longer one is two: the first `NAME_HEAD` characters, which never shrink, and the rest,
 *                 which gives way and ends in an ellipsis (./playerName.css). The text is the whole name, so a
 *                 screen reader reads it all, and the whole name is the tooltip. `leastWidth` is the width a
 *                 drawn name cannot go under, for the places that size their room by it.
 * Depends on:     ./playerName.css (imported by the app's main)
 */

export const NAME_HEAD = 10;

export function PlayerName({ name }: { name: string }) {
  const letters = Array.from(name);
  // One character more than the head is shown whole: an ellipsis would be no shorter.
  if (letters.length <= NAME_HEAD + 1) return <span className="player-name">{name}</span>;
  return (
    <span className="player-name" title={name}>
      <span className="player-name-head">{letters.slice(0, NAME_HEAD).join('')}</span>
      <span className="player-name-tail">{letters.slice(NAME_HEAD).join('')}</span>
    </span>
  );
}

/** The width a drawn name (`.player-name`) cannot go under: all of a short one, else its first ten
 * characters and the least of the rest. */
export function leastWidth(name: HTMLElement): number {
  const head = name.querySelector<HTMLElement>('.player-name-head');
  const tail = name.querySelector<HTMLElement>('.player-name-tail');
  if (head === null || tail === null) return name.offsetWidth;
  return head.offsetWidth + (parseFloat(getComputedStyle(tail).minWidth) || 0);
}
