/**
 * @file   apps/web/src/stage/ArtifactEmblem.tsx
 * @brief  An artifact as the stage shows it: its image in its season colour, glowing, and its name.
 *
 * Responsibility: one look for an artifact everywhere (stage, image picker, table, result). The image
 *                 is one of the fixed set (D115; its own or the default of its prize slot, `imageOf`),
 *                 a silhouette cut out of the season gradient (./artifactImages.ts). The
 *                 colour comes from the season (`season-<name>` in ./stage.css, the kit's season
 *                 tokens; the main prize's 'all' rotates through the four); the blank is muted.
 *                 The name is in the stage font (CONCEPT §7). `nameHidden` reads the name out and
 *                 does not show it, with the kit's `sk-visually-hidden`: an opened case on the
 *                 half circle shows its image only, so the small case never overflows.
 * Depends on:     @sc/contracts, ./artifactImages.js
 */
import { imageOf, type Artifact } from '@sc/contracts';

import { maskStyle } from './artifactImages.js';

export function ArtifactEmblem({
  artifact,
  size = 'small',
  nameHidden = false,
  imageOnly = false,
}: {
  artifact: Artifact;
  size?: 'small' | 'large' | 'plaque';
  nameHidden?: boolean;
  // Only the image: the caller writes the name itself (../screens/ImagePicker.tsx), so it is read
  // out once.
  imageOnly?: boolean;
}) {
  const blank = artifact.prizeSlot === null;
  const image = imageOf(artifact);
  return (
    <span
      className={`artifact artifact-${size} season-${artifact.season}${blank ? ' artifact-blank' : ''}`}
      data-artifact={artifact.name}
      title={artifact.name}
    >
      <span className="artifact-gem" aria-hidden="true">
        <span className="artifact-shape" data-image={image} style={maskStyle(image)} />
      </span>
      {!imageOnly && (
        <span className={`artifact-name show-font${nameHidden ? ' sk-visually-hidden' : ''}`}>
          {artifact.name}
        </span>
      )}
    </span>
  );
}
