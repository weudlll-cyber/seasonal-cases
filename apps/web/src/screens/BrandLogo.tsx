/**
 * @file   apps/web/src/screens/BrandLogo.tsx
 * @brief  The Seasonal Entertainment logo, one picture per theme (DECISIONS D28).
 *
 * Responsibility: the full logo with its lettering in light theme, the round emblem without it
 *                 in dark theme (the dark lettering vanishes on night blue), as the website's
 *                 FormLogo (its client/src/brand/FormLogo.jsx). Which one shows is CSS on the
 *                 kit's `data-theme` (`.brand-logo` in ./screens.css); the hidden one is lazy, so
 *                 it is not loaded until the theme asks for it. In the start card's round frame
 *                 only the emblem is used, in both themes (`emblemOnly`), sized to lie inside the
 *                 circle (`.sk-start-icon img` in ./screens.css).
 * Depends on:     assets/brand/logo.webp, assets/brand/emblem.webp (assets/README.md)
 */
import emblem from '../../../../assets/brand/emblem.webp';
import logo from '../../../../assets/brand/logo.webp';

const EMBLEM = { src: emblem, width: 420, height: 374 } as const;

export function BrandLogo({
  className,
  emblemOnly = false,
}: {
  className?: string;
  // The emblem in both themes, for a round frame: the lettering of the full logo would run over
  // the circle (the start card's icon).
  emblemOnly?: boolean;
}) {
  const extra = className === undefined ? '' : ` ${className}`;
  if (emblemOnly) {
    return (
      <img
        className={`brand-logo${extra}`}
        src={EMBLEM.src}
        alt=""
        width={EMBLEM.width}
        height={EMBLEM.height}
        loading="lazy"
      />
    );
  }
  return (
    <>
      <img
        className={`brand-logo brand-logo-light${extra}`}
        src={logo}
        alt=""
        width="320"
        height="337"
        loading="lazy"
      />
      <img
        className={`brand-logo brand-logo-dark${extra}`}
        src={EMBLEM.src}
        alt=""
        width={EMBLEM.width}
        height={EMBLEM.height}
        loading="lazy"
      />
    </>
  );
}
