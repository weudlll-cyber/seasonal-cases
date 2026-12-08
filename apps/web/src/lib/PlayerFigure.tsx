/**
 * @file   apps/web/src/lib/PlayerFigure.tsx
 * @brief  A player's figure beside their name (kit K153, D128): the kit's `Figure`, nothing drawn here.
 *
 * Responsibility: the bust in lists (prize-row winners, the players, the registration board, the
 *                 chronicle and the result) and the full figure (the owner tag, the ceremony), from the
 *                 code the server sends with the name; nothing where there is none (a deleted player, no
 *                 owner shown). The name stands beside it everywhere, so it is decorative; without the
 *                 name beside it the accessible name is "<name>'s figure".
 * Depends on:     @seasonal/kit/react
 */
import { Figure } from '@seasonal/kit/react';

export interface PlayerFigureProps {
  // The figure's code as the server sends it; null: none.
  readonly code: string | null;
  // The player's shown name, for the accessible name where the figure stands alone.
  readonly name: string;
  readonly view?: 'bust' | 'full';
  // The height: CSS px or any CSS length; a bust is as high as a line of its text.
  readonly size?: number | string;
  // The name stands beside the figure (the default): the figure says nothing to a screen reader.
  readonly beside?: boolean;
  readonly expression?: 'laugh';
}

export function PlayerFigure({
  code,
  name,
  view = 'bust',
  size = '1.5em',
  beside = true,
  expression,
}: PlayerFigureProps) {
  if (code === null) return null;
  return (
    <Figure
      code={code}
      name={`${name}'s figure`}
      view={view}
      size={size}
      decorative={beside}
      className={`player-figure is-${view}`}
      {...(expression === undefined ? {} : { expression })}
    />
  );
}
