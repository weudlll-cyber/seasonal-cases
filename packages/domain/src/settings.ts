/**
 * @file   packages/domain/src/settings.ts
 * @brief  The type of the part of the settings a show copies when it is created.
 *
 * Responsibility: the settings catalogue lives in @sc/contracts (CONCEPT §9, DECISIONS D25);
 *                 the setup reads only the artifact names, their order, seasons and images, and the
 *                 presentation, and copies them into the show's first event, so a later change
 *                 applies to new shows only. The logic never names an artifact itself.
 * Depends on:     @sc/contracts (types)
 */
import type { Settings } from '@sc/contracts';

export type ShowSettings = Pick<
  Settings,
  'prizeArtifacts' | 'relicName' | 'blankName' | 'blankImage' | 'presentation'
>;
