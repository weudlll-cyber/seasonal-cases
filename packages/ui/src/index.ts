/**
 * @file   packages/ui/src/index.ts
 * @brief  Public entry of @sc/ui: the client's shared pieces.
 *
 * Responsibility: name what the client may import from @sc/ui. Pieces the kit lacks live under
 *                 ./pending/ until the kit has them (CLAUDE.md "The kit").
 * Depends on:     ./format.js, ./nextFrame.js, ./pending/useLeastRows.js
 */
export { formatTime, shortCommitment } from './format.js';
export { onNextFrame, type NextFrame } from './nextFrame.js';
export { useLeastRows } from './pending/useLeastRows.js';
