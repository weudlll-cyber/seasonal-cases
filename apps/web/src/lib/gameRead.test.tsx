/**
 * @file   apps/web/src/lib/gameRead.test.tsx
 * @brief  Tests what the page offers the played match's recorder: the JSON of a screen, the frame that goes with it, the names.
 *
 * Responsibility: a long token is cut (the kit refuses a recording that holds one), a screen is offered only while it is
 *                 shown, the frame's state (the viewer and the mode) goes with every screen, names come once and in order.
 * Depends on:     vitest, @testing-library/react, ./gameRead.js
 */
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { FRAME, GAME_READ, jsonOf, namesOf, useRecordedScreen } from './gameRead.js';

const TOKEN = 'e9a726a8eb89e9a726a8eb89e9a726a8eb89e9a726a8eb89';

function Offer({ screen, frame }: { screen: string | null; frame: boolean }) {
  useRecordedScreen(screen, { id: TOKEN, name: 'Ana' }, { a: 1 }, ['Ben', 'Ana']);
  useRecordedScreen(frame ? FRAME : null, {}, { route: 'stage' }, ['Cleo']);
  return null;
}

describe('the page offers its recorder', () => {
  it('cuts a long token to its first twelve characters and leaves everything else', () => {
    expect(
      jsonOf({ id: TOKEN, short: 'Ana', n: 3, no: undefined, list: [TOKEN, true, null] }),
    ).toEqual({
      id: TOKEN.slice(0, 12),
      short: 'Ana',
      n: 3,
      list: [TOKEN.slice(0, 12), true, null],
    });
  });

  it('names each person once, in alphabetical order', () => {
    expect(namesOf('Ben', null, 'Ana', undefined, '', 'Ben')).toEqual(['Ana', 'Ben']);
  });

  it('offers a screen while it is shown, with the frame it sits in, and no longer after', () => {
    const { unmount } = render(<Offer screen="stage" frame />);
    expect(GAME_READ.read('stage')).toEqual({
      props: { id: TOKEN.slice(0, 12), name: 'Ana' },
      state: { a: 1, shell: { route: 'stage' } },
    });
    expect(GAME_READ.names()).toEqual(['Ana', 'Ben', 'Cleo']);
    unmount();
    expect(GAME_READ.read('stage')).toBeUndefined();
    expect(GAME_READ.names()).toEqual([]);
  });

  it('offers nothing for a screen that is not offered (null)', () => {
    const { unmount } = render(<Offer screen={null} frame={false} />);
    expect(GAME_READ.read('stage')).toBeUndefined();
    unmount();
  });
});
