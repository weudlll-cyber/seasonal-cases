/**
 * @file   apps/web/src/stage/CasePicture.tsx
 * @brief  The case as a picture: a body seen a little from above and in front, a handle on its
 *         lid, a lid hinged at the body's back edge, two clasps at the front (DECISIONS D49, D117).
 *
 * Responsibility: one look for a case everywhere: the centre case, the cases on the stage and
 *                 the ceremony. Three states: closed; opening (the clasps flip, the lid swings
 *                 open towards the viewer, the lining's glow grows, then the artifact rises, in
 *                 the phases of ./motion.ts); open (the end state, without motion). The walls,
 *                 the floor and the lid are faces in CSS 3D (./case.css, `perspective`); the
 *                 front is crisp SVG in layers (SC-N31 piece 6): the panel with the light from above and
 *                 the shade below, a sheen, the model's marks, the season trim, an inset frame, four
 *                 corner guards with rivets and the clasps' plates. The artifact is drawn flat after
 *                 the 3D case, clipped at its mouth (./case.css `.cp-riser`). The front's box follows the case's
 *                 height-to-width ratio (`ratio`), so nothing is stretched. The trim and the lining
 *                 take the show's season colour (`--season-tint`). The artifact is the caller's
 *                 child: a caller passes it only once the view carries it (CONCEPT §8), and the
 *                 picture adds nothing of its own about the content. One of ten models (`model`,
 *                 D117), each its own luggage with marks on the front and colours in
 *                 ./caseModels.css; the number sits on a paper tag whose text follows the kit's text
 *                 tokens (./case.css).
 * Depends on:     react (types)
 */
import type { ReactNode } from 'react';

type CaseState = 'closed' | 'opening' | 'open';

// The whole picture's height-to-width ratio less the body's: the open lid, the risen artifact and the
// table's top stand over the body (./case.css `--ch`), so the body is this much shorter than the box.
const FRONT_RATIO_OFFSET = 0.65;
// The picture's height-to-width ratio unless the stage names one (./stagePlan.ts `CASE_RATIO`).
const DEFAULT_RATIO = 1.15;
// The front is drawn in a box 200 wide and `h` high (`h` follows the ratio): every mark is a function of `h`.
const FRONT_W = 200;

export interface CasePictureProps {
  readonly state: CaseState;
  // Which of the case models to draw (./variety.ts `modelOf`), 0 to CASE_MODELS - 1.
  readonly model?: number;
  // The case's number on its front, in the stage font; none for a plain picture.
  readonly number?: number;
  // The artifact, only once the view carries it; risen above the rim, or sitting inside.
  readonly children?: ReactNode;
  // A small sign of what was inside, on the front beside the number (D136): the caller passes it for an opened
  // case in a row only.
  readonly mark?: ReactNode;
  readonly risen?: boolean;
  // The picture's height-to-width ratio (the stage's `--ratio`); the front's drawing follows it.
  readonly ratio?: number;
}

/** A leather strap across the front with its buckle and two rivets. */
function Strap({ x, h }: { x: number; h: number }) {
  return (
    <g>
      <rect className="cp-strap" x={x} y="1" width="14" height={h - 2} />
      <rect className="cp-buckle" x={x + 2} y={h * 0.46} width="10" height="9" rx="1" />
      <circle className="cp-rivet" cx={x + 7} cy={h * 0.2} r="1.8" />
      <circle className="cp-rivet" cx={x + 7} cy={h * 0.8} r="1.8" />
    </g>
  );
}

/**
 * What marks each model on the front, over the panel (colours are the model's own, ./caseModels.css):
 * 0 aluminium with ribs, 1 brown leather with two straps, 2 red hard shell, 3 black briefcase with
 * stitching, 4 turquoise hard shell with ribs, 5 vintage with straps and corners, 6 navy canvas with
 * stripes, 7 sunshine hard shell with bands, 8 forest trunk with slats, 9 rose retro with piping.
 */
function ModelArt({ model, h }: { model: number; h: number }) {
  const rib = (x: number) => (
    <rect key={x} className="cp-rib" x={x} y={h * 0.16} width="3" height={h * 0.68} />
  );
  switch (model) {
    case 0:
      return <>{[30, 52, 74, 96, 118, 140, 162].map(rib)}</>;
    case 1:
    case 5:
      return (
        <>
          {[34, 152].map((x) => (
            <Strap key={x} x={x} h={h} />
          ))}
        </>
      );
    case 2:
    case 7:
      return (
        <>
          <rect className="cp-seam" x="99" y="1" width="2" height={h - 2} />
          <path className="cp-shine" d={`M14 12 H70 L52 ${String(h * 0.4)} H14 Z`} />
        </>
      );
    case 3:
      return (
        <>
          <rect className="cp-stitch" x="8" y="8" width="184" height={h - 16} rx="6" />
          <rect className="cp-buckle" x="48" y="-2" width="22" height="12" rx="2" />
          <rect className="cp-buckle" x="130" y="-2" width="22" height="12" rx="2" />
        </>
      );
    case 4:
      return (
        <>
          {[0.24, 0.4, 0.56, 0.72].map((share) => (
            <rect key={share} className="cp-rib" x="10" y={h * share} width="180" height="3" />
          ))}
        </>
      );
    case 6:
      return (
        <>
          <rect className="cp-rib" x="1" y={h * 0.2} width="198" height="6" />
          <rect className="cp-rib" x="1" y={h * 0.72} width="198" height="6" />
        </>
      );
    case 8:
      return (
        <>
          {[40, 70, 100, 130, 160].map((x) => (
            <rect key={x} className="cp-slat" x={x} y="1" width="6" height={h - 2} />
          ))}
        </>
      );
    default:
      return <rect className="cp-piping" x="6" y="6" width="188" height={h - 12} rx="8" />;
  }
}

/** One corner guard: a metal angle with three rivets, mirrored for the right and the lower corners. */
function Guard(p: { x: number; y: number; flipX: boolean; flipY: boolean }) {
  const move = `translate(${String(p.x)} ${String(p.y)}) scale(${p.flipX ? '-1' : '1'} ${p.flipY ? '-1' : '1'})`;
  return (
    <g transform={move}>
      <path className="cp-guard" d="M0 20 V3 Q0 0 3 0 H22 V8 H8 V20 Z" />
      <path className="cp-guard-edge" d="M0 20 V3 Q0 0 3 0 H22" />
      <circle className="cp-rivet" cx="4.5" cy="4.5" r="1.7" />
      <circle className="cp-rivet" cx="15" cy="4" r="1.3" />
      <circle className="cp-rivet" cx="4" cy="14" r="1.3" />
    </g>
  );
}

/**
 * The body's front, in layers: the panel, its light from above and shade below, a sheen across the
 * upper left, the model's marks, the season trim, an inset frame, four corner guards with rivets
 * and the two clasps' plates.
 */
function FrontArt({ model, ratio }: { model: number; ratio: number }) {
  const h = FRONT_W * Math.max(0.2, ratio - FRONT_RATIO_OFFSET);
  return (
    <svg
      className="cp-art"
      viewBox={`0 0 ${String(FRONT_W)} ${String(h)}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect className="cp-panel" x="1" y="1" width="198" height={h - 2} rx="10" />
      <rect className="cp-light" x="2" y="2" width="196" height={h * 0.3} rx="9" />
      <rect className="cp-shade" x="2" y={h * 0.72} width="196" height={h * 0.27} rx="9" />
      <path className="cp-sheen" d={`M12 4 H92 L58 ${String(h - 4)} H12 Z`} />
      <ModelArt model={model} h={h} />
      <rect className="cp-trim" x="1" y={h * 0.06} width="198" height={h * 0.07} />
      <rect className="cp-trim" x="1" y={h * 0.86} width="198" height={h * 0.05} />
      <rect className="cp-frame" x="5" y="5" width="190" height={h - 10} rx="7" />
      <Guard x={1} y={1} flipX={false} flipY={false} />
      <Guard x={199} y={1} flipX flipY={false} />
      <Guard x={1} y={h - 1} flipX={false} flipY />
      <Guard x={199} y={h - 1} flipX flipY />
      <rect className="cp-clasp-plate" x="34" y={h * 0.02} width="20" height="9" rx="2" />
      <rect className="cp-clasp-plate" x="146" y={h * 0.02} width="20" height="9" rx="2" />
    </svg>
  );
}

/** The handle standing on the lid: an arc with its two feet. */
function HandleArt() {
  return (
    <svg className="cp-handle-art" viewBox="0 0 100 40" aria-hidden="true">
      <path
        className="cp-handle-grip"
        d="M10 40 V22 Q10 6 26 6 H74 Q90 6 90 22 V40 H78 V24 Q78 18 72 18 H28 Q22 18 22 24 V40 Z"
      />
      <path className="cp-guard-edge" d="M10 22 Q10 6 26 6 H74 Q90 6 90 22" />
    </svg>
  );
}

export function CasePicture({
  state,
  model = 0,
  number,
  children,
  mark,
  risen = false,
  ratio = DEFAULT_RATIO,
}: CasePictureProps) {
  const classes = [
    'case-picture',
    `is-${state}`,
    risen ? 'is-risen' : 'is-inside',
    `model-${String(model)}`,
  ];
  return (
    <span className={classes.join(' ')} data-state={state}>
      <span className="cp-scene">
        {/* The inside, seen through the opening: the walls' inner faces and the floor. */}
        <span className="cp-face cp-back" />
        <span className="cp-face cp-left" />
        <span className="cp-face cp-right" />
        <span className="cp-face cp-floor" />
        <span className="cp-glow" />
        <span className="cp-front">
          <FrontArt model={model} ratio={ratio} />
          {number !== undefined && <span className="cp-number show-font">{number}</span>}
          {mark !== undefined && <span className="cp-mark">{mark}</span>}
          <span className="cp-latch cp-latch-left" />
          <span className="cp-latch cp-latch-right" />
        </span>
        {/* The lid: its outer face with the handle, its lined inner face, its front lip. */}
        <span className="cp-lid">
          <span className="cp-lid-outer">
            <span className="cp-handle">
              <HandleArt />
            </span>
          </span>
          <span className="cp-lid-inner" />
          <span className="cp-lid-lip" />
        </span>
      </span>
      {/* The artifact, flat and after the case, never a part of its 3D scene (./case.css `.cp-riser`). */}
      {children !== undefined && (
        <span className="cp-riser">
          <span className="cp-content">{children}</span>
        </span>
      )}
    </span>
  );
}
