/**
 * @file   apps/web/src/stage/stageLook.ts
 * @brief  The picture ratio each stage look uses (SC-N31 piece 7, D120).
 *
 * Responsibility: the three looks of the stage ("steps", "desk", "tables", the show's `stageLook`
 *                 setting) each stand their cases at the picture height-to-width ratio that fitted 30
 *                 cases largest at the narrowest PC size (1024 x 600) in the measured trial of
 *                 ratios 1.0, 1.15, 1.3 and 1.45 (docs/NIGHT-2026-12-03-kit-0.49.2.md, piece 7): the
 *                 rows tie from 1.0 to 1.45 and take the tallest case, D120 allows it; the tables
 *                 are largest at the lowest ratio. A phone has no look: it keeps its rows of cases
 *                 (D118).
 * Depends on:     @sc/contracts (type)
 */
import type { StageLook } from '@sc/contracts';

export const RATIO_OF: Record<StageLook, number> = {
  steps: 1.45,
  desk: 1.45,
  tables: 1.0,
};

/** Whether the look stands the cases in rows (no table under each case). */
export const isRows = (look: StageLook): look is 'steps' | 'desk' => look !== 'tables';
