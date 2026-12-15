/**
 * @file   apps/web/src/lib/PlayerName.tsx
 * @brief  A player's name, wherever room may be short: its first ten characters always show (D155).
 *
 * Responsibility: the one rule for every place that shows a name. A short name is one piece and never cut.
 *                 A longer one is two: the first `NAME_HEAD` characters, which never shrink, and the rest,
 *                 which gives way and ends in an ellipsis (./playerName.css). The text is the whole name, so a
 *                 screen reader reads it all, and the whole name is the tooltip. `fullWidth` and `leastWidth` are the
 *                 widths of a drawn name, whole and as short as it gets, for the places that size their room by it.
 * Depends on:     ./playerName.css (imported by the app's main)
 */

export const NAME_HEAD = 10;

export function PlayerName({ name, className }: { name: string; className?: string }) {
  const classes = className === undefined ? 'player-name' : `player-name ${className}`;
  const letters = Array.from(name);
  // One character more than the head is shown whole: an ellipsis would be no shorter.
  if (letters.length <= NAME_HEAD + 1)
    return (
      <span className={classes} title={name}>
        {name}
      </span>
    );
  return (
    <span className={classes} title={name}>
      <span className="player-name-head">{letters.slice(0, NAME_HEAD).join('')}</span>
      <span className="player-name-tail">{letters.slice(NAME_HEAD).join('')}</span>
    </span>
  );
}

/** The width a drawn name (`.player-name`) takes whole, however much of it shows now. */
export function fullWidth(name: HTMLElement): number {
  const head = name.querySelector<HTMLElement>('.player-name-head');
  const tail = name.querySelector<HTMLElement>('.player-name-tail');
  if (head === null || tail === null) return name.scrollWidth;
  return head.offsetWidth + tail.scrollWidth;
}

/** The width a drawn name (`.player-name`) cannot go under: all of a short one, else its first ten
 * characters and the least of the rest. */
export function leastWidth(name: HTMLElement): number {
  const head = name.querySelector<HTMLElement>('.player-name-head');
  const tail = name.querySelector<HTMLElement>('.player-name-tail');
  if (head === null || tail === null) return name.scrollWidth;
  return head.offsetWidth + (parseFloat(getComputedStyle(tail).minWidth) || 0);
}
