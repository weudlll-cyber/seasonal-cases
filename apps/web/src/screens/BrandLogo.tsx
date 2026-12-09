/**
 * @file   apps/web/src/screens/BrandLogo.tsx
 * @brief  The Seasonal Entertainment emblem for the start card's round frame (DECISIONS D28).
 *
 * Responsibility: the round emblem, in both themes (the full logo's lettering would run over the circle), sized
 *                 to lie inside the circle (`.sk-start-icon img` in ./screens.css). The page itself shows no
 *                 logo of its own since D136: the shell's header has it.
 * Depends on:     assets/brand/emblem.webp (assets/README.md)
 */
import emblem from '../../../../assets/brand/emblem.webp';

const EMBLEM = { src: emblem, width: 420, height: 374 } as const;

export function BrandLogo() {
  return (
    <img
      className="brand-logo"
      src={EMBLEM.src}
      alt=""
      width={EMBLEM.width}
      height={EMBLEM.height}
      loading="lazy"
    />
  );
}
