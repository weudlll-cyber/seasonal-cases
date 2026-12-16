/**
 * @file   e2e/sweepKnown.ts
 * @brief  What the sweep may report and the game accepts, each with the decision that says so.
 *
 * Responsibility: the `allow` list of the sweep's screens (./screens.spec.ts): parts of a finding's text. A finding
 *                 that matches none of them fails the run. Every entry names the owner decision or the kit part
 *                 behind it; nothing is allowed without one.
 * Depends on:     nothing
 */

/** The kit's `coveredParts` finding for a part over a case's number, name or control. */
const COVER = 'a part over text or a control: [docked-screen] ';

// What the sweep may report and the game accepts, by part of the finding's text:
export const KNOWN = [
  // A long name may end in an ellipsis past its first ten characters, wherever room is short; the full
  // name stays its text and its title (D155). The kit should let a game declare intended ellipses
  // (BACKLOG 107).
  'cut text: [docked-screen] span.player-name-tail',
  // Confetti falls past the stage's edge, the motion as built (D30); it is decoration. A confetti piece may lie for a
  // moment over a case's number at the end of the ceremony (D173); this entry covers that finding too.
  'span.confetti-piece',
  // The kit's `coveredParts` (since v0.64.0) names a part that lies over a case's number, name or button. The owner
  // decided on 2026-12-15 (D162, D167, D169; their text is in DECISIONS with the merge of `fix/sc-n67`) that these stay:
  // the case that comes to the front, and its artifact and lid while it moves, may stand over another case's number
  // (D167, D169); the prize cards, the owner plate and the lower third may cover a name plate or number (D162, D169);
  // the "See the result" button over a name while it appears (D169). Any other cover is still a finding.
  ...[
    'span.cp-number.show-font "9" lies over', // the front case's own number (the sweep's selected case)
    'span.cp-lid-outer lies over',
    'span.cp-lid-lip lies over',
    'span.cp-latch', // the lid's latch of an opened case (D169)
    'svg.cp-art lies over',
    'svg.cp-art {row', // an opened case's artifact beside its own number at the ceremony (D169)
    'div.lower-third',
    'li "Prize',
    'a.sk-btn.sk-btn--primary "See the result" lies over',
    // The opening card's "Begin" over a case's number (case 18 at 1920x950): the card is a veil that goes away when
    // the show begins (D172).
    'button.sk-btn.sk-btn--primary "Begin" lies over',
  ].map((part) => `${COVER}${part}`),
];

// The start page with registration open and ended shows under "All shows", which the two header screens
// walk: at 1024x600 it scrolls as a whole, D141's last step (owner, 2026-12-14). The kit's `allow` names
// no window, so it is declared on these screens alone.
export const START_SCROLLS = 'fitted screen scrolls in a window it should fit: [start-card]';
