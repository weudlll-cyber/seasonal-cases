/**
 * @file   apps/web/src/screens/startCard.test.ts
 * @brief  Tests the start card's count of taken cases: the picks while registration is open
 *         (the owners are not set yet), the owners after the close.
 */
import { describe, expect, it } from 'vitest';

import { liveView, registrationView } from '../testing/views.js';
import { takenText } from './StartPage.js';

describe('takenText', () => {
  it('counts the held cases on an open board, though no case has an owner yet', () => {
    const open = registrationView();
    expect(open.cases.every((c) => c.ownerName === null)).toBe(true);
    expect(takenText(open)).toBe('2 picked');
  });

  it('counts the owners once there is no board', () => {
    const live = liveView('idle');
    // Counted from the roster: the cases tell only the revealed owners (D103).
    expect(takenText(live)).toBe(`${String(live.players.length)} owners`);
  });

  it('says one owner without the plural', () => {
    const live = liveView('idle');
    expect(takenText({ ...live, players: [{ name: 'Ana', figure: null, caseNumber: null }] })).toBe(
      '1 owner',
    );
  });
});
