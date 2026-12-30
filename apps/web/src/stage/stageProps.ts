/**
 * @file   apps/web/src/stage/stageProps.ts
 * @brief  What the stage is given (the type only), apart from the stage so that the recorder's hook can name it.
 *
 * Responsibility: `StageProps`, the one description of the stage's props: ./Stage.tsx draws from it, ./recordStage.ts reads it
 *                 for the screen recorder, ../testing/StageUnderTest.tsx narrows it.
 * Depends on:     @sc/contracts (types), ./holder.js (type), ./reveal.js (type)
 */
import type { Applause, Me, OrganiserView, PublicShowView } from '@sc/contracts';

import type { Direct } from './holder.js';
import type { Reveal } from './reveal.js';

export interface StageProps {
  readonly show: PublicShowView;
  // The reveal signal over this show (./reveal.ts `useReveal`).
  readonly reveal: Reveal;
  readonly organiser: OrganiserView | null;
  readonly me: Me | null;
  readonly direct: Direct;
  // False on a phone, where the bar sits in the direction panel of the show's row.
  readonly barInline?: boolean;
  // The show's latest applause count (D39); the stage shows it and the confetti grows with it.
  readonly applause?: Applause | null;
  // The shared call's id in website mode while the call is live (the value the result page gets,
  // D101); the ceremony's end offers "Back to the call" with it. Null: no call.
  readonly call?: number | null;
  // The stage's sound; with it a live show gets its row of buttons above the stage (D110).
  readonly sound?: { readonly on: boolean; readonly toggle: () => void };
}
