/**
 * @file   apps/web/src/stage/artifactImages.ts
 * @brief  The fixed set of artifact images as silhouettes (D115): stone, key, crystal, acorn, blossom,
 *         sun, star, crown, leaf, snowflake, moon, bell.
 *
 * Responsibility: one drawing per name of `ARTIFACT_IMAGES` (@sc/contracts), as SVG path data in a 48
 *                 by 48 box, and the CSS mask that cuts a coloured shape out of them
 *                 (`maskStyle`): the shape takes the artifact's season colour from ./artifact.css, so a
 *                 key is autumn-coloured or all four seasons without a drawing of its own. Holes are
 *                 part of the paths (even-odd or a reversed sub-path). Pure data and one function; the
 *                 contracts decide which name an artifact has.
 * Depends on:     @sc/contracts (the names)
 */
import type { ArtifactImage } from '@sc/contracts';
import type { CSSProperties } from 'react';

const SHAPES: Record<ArtifactImage, string> = {
  stone:
    '<path fill-rule="evenodd" d="M6 31C5 19 14 9 26 9c10 0 17 8 17 18 0 9-8 14-18 14-10 0-18-1-19-10zM19 21a3 3 0 1 0 6 0 3 3 0 0 0-6 0z"/>',
  key: '<path fill-rule="evenodd" d="M17 5a11 11 0 1 0 6 20l16 17 4-4-3-3 3-3-3-3-3 3-2-2 3-3-3-3-5 5A11 11 0 0 0 17 5zm0 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>',
  crystal: '<path fill-rule="evenodd" d="M24 3 39 17 32 45H16L9 17zM24 13 17 22l7 17 7-17z"/>',
  acorn:
    '<path d="M21 3h6v6h-6zM8 23C8 14 15 9 24 9s16 5 16 14zM11 26h26c0 11-6 19-13 19S11 37 11 26z"/>',
  blossom:
    '<path fill-rule="evenodd" d="M24 4a8 8 0 0 1 7 12 8 8 0 0 1 11 8 8 8 0 0 1-9 9 8 8 0 0 1-4 11 8 8 0 0 1-10 0 8 8 0 0 1-4-11 8 8 0 0 1-9-9 8 8 0 0 1 11-8 8 8 0 0 1 7-12zm0 15a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/>',
  sun: '<g><circle cx="24" cy="24" r="10"/><path d="M22 2h4v8h-4zM22 38h4v8h-4zM2 22h8v4H2zM38 22h8v4h-8zM7 10l3-3 6 6-3 3zM32 35l3-3 6 6-3 3zM7 38l6-6 3 3-6 6zM32 13l6-6 3 3-6 6z"/></g>',
  star: '<path d="M24 3 30 18l16 1-12 10 4 16-14-9-14 9 4-16L2 19l16-1z"/>',
  crown: '<path d="M5 37 3 13l12 10 9-16 9 16 12-10-2 24zM5 40h38v5H5z"/>',
  leaf: '<path fill-rule="evenodd" d="M5 43C4 20 18 5 44 4c0 26-14 40-33 40zM11 39l21-21 2 2-21 21z"/>',
  snowflake:
    '<g><path d="M22 2h4v44h-4z"/><path d="M22 2h4v44h-4z" transform="rotate(60 24 24)"/><path d="M22 2h4v44h-4z" transform="rotate(120 24 24)"/><circle cx="24" cy="24" r="6"/></g>',
  moon: '<path d="M31 4a21 21 0 1 0 13 30 17 17 0 0 1-13-30z"/>',
  bell: '<path d="M21 4a3 3 0 0 1 6 0v2c7 2 11 8 11 16v7l5 5v3H5v-3l5-5v-7c0-8 4-14 11-16zM18 40h12a6 6 0 0 1-12 0z"/>',
};

/** The shape as a data URL for CSS `mask-image`. */
const urlOf = (image: ArtifactImage): string =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${SHAPES[image]}</svg>`,
  )}")`;

/** The style that cuts an element's background into the image's shape. */
export function maskStyle(image: ArtifactImage): CSSProperties {
  const url = urlOf(image);
  return {
    maskImage: url,
    WebkitMaskImage: url,
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: 'center',
    WebkitMaskPosition: 'center',
    maskSize: 'contain',
    WebkitMaskSize: 'contain',
  };
}
