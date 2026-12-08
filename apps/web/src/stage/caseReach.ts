/**
 * @file   apps/web/src/stage/caseReach.ts
 * @brief  How far an opened case standing in a row reaches above its foot, drawn from the case's own
 *         geometry: the one source of the room the plans keep over a row case (D129).
 *
 * Responsibility: pure. The picture (./case.css) is a CSS 3D scene: the body `--ratio` less 0.65 widths
 *                 high and 0.5 deep, the lid as deep as the body (and 2 px) hinged at the top's back edge,
 *                 its lip 0.1 widths at the free edge, the handle 0.12 widths on the lid's outer face at 45 %
 *                 from its free edge; the scene tilted by 14 degrees in a perspective of 3.2 widths seen from
 *                 the picture's top, 0.44 widths of room over the body in a row (./stage.css) and 0.09 under
 *                 it. A row case stands with its lid half open (`ROW_LID_DEG`, ./motion.ts) and its gem 1.7 x
 *                 0.26 widths high in the lining (./stage.css, ./artifact.css). `rowReach` projects the lid's
 *                 free edge, the lip, the handle and the gem's top as the browser does and gives the highest
 *                 above the picture's bottom (the case's foot), px. `DRAWING` holds the drawing's numbers; a
 *                 test reads them back out of the style sheets, so the plan and the drawing cannot part.
 * Depends on:     ./motion.js
 */
import { ROW_LID_DEG } from './motion.js';

/** The drawing's numbers, in picture widths unless named otherwise (./case.css, ./stage.css,
 * ./artifact.css). */
export const DRAWING = {
  // The body is the picture's ratio less this high (`--ch`).
  bodyLess: 0.65,
  // The body's depth (`--cd`), the lid's lip (`--ct`), the room under the body (`--below`).
  depth: 0.5,
  lip: 0.1,
  below: 0.09,
  // The room over a row case's body (./stage.css `--above`).
  rowAbove: 0.44,
  // The scene's tilt (deg) and the perspective's distance.
  tilt: 14,
  perspective: 3.2,
  // The handle: its foot this share of the lid from the hinge's far side, its height.
  handleAt: 0.45,
  handle: 0.12,
  // The artifact stands at this share of the body's height; a row case's gem is 1.7 em of 0.26 widths.
  contentAt: 0.45,
  rowGem: 1.7 * 0.26,
  // The lid is this many px deeper than the body.
  lidMore: 2,
} as const;

/** A point of the scene: `y` down from the body's top, `z` towards the viewer from the body's middle. */
interface Point {
  readonly y: number;
  readonly z: number;
}

const rad = (deg: number): number => (deg * Math.PI) / 180;

/** The parts of a row case that may stand highest, in the scene, for a picture `cw` px wide. */
function partsOf(cw: number, ch: number, deg: number): Point[] {
  const d = DRAWING;
  const lid = d.depth * cw + d.lidMore;
  const open = rad(deg);
  // The lid swings about the top's back edge: closed it lies towards the viewer, open it rises.
  const hinge = { y: 0, z: (-d.depth * cw) / 2 };
  const along = (share: number): Point => ({
    y: hinge.y - share * lid * Math.sin(open),
    z: hinge.z + share * lid * Math.cos(open),
  });
  const edge = along(1);
  // The lip hangs from the free edge across the lid; the handle stands out of its outer face.
  const lip = { y: edge.y + d.lip * cw * Math.cos(open), z: edge.z + d.lip * cw * Math.sin(open) };
  const foot = along(1 - d.handleAt);
  const handle = {
    y: foot.y - d.handle * cw * Math.cos(open),
    z: foot.z - d.handle * cw * Math.sin(open),
  };
  // The gem faces the viewer: its own rotation undoes the scene's tilt.
  const gem = d.rowGem * cw;
  const tilt = rad(d.tilt);
  const artifact = { y: ch * (1 - d.contentAt) - gem * Math.cos(tilt), z: -gem * Math.sin(tilt) };
  return [edge, lip, handle, artifact];
}

/**
 * How far (px) an opened case in a row reaches above its foot (the picture's bottom): the highest of its
 * half-open lid, the lid's lip and handle, and the gem in its lining, as the perspective paints them.
 */
export function rowReach(cw: number, ratio: number, deg = ROW_LID_DEG): number {
  const d = DRAWING;
  const ch = (ratio - d.bodyLess) * cw;
  const above = d.rowAbove * cw;
  const high = ch + above + d.below * cw;
  const a = rad(-d.tilt);
  const far = d.perspective * cw;
  // The scene turns about its middle; the perspective looks from the picture's top.
  const tops = partsOf(cw, ch, deg).map(({ y, z }) => {
    const ry = y - ch / 2;
    const Y = ry * Math.cos(a) - z * Math.sin(a);
    const Z = ry * Math.sin(a) + z * Math.cos(a);
    return ((above + ch / 2 + Y) * far) / (far - Z);
  });
  return high - Math.min(...tops);
}
