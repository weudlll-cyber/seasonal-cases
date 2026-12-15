/**
 * @file   apps/web/src/screens/ImagePicker.tsx
 * @brief  The admin's picker for an artifact's image: the fixed set as previews, and "default".
 *
 * Responsibility: choose one of `ARTIFACT_IMAGES` (@sc/contracts, D115) for an artifact, each choice a
 *                 radio button showing its image in the artifact's season colour; the first choice
 *                 is the default of the artifact's place (`defaultImage`), which leaves the
 *                 setting unset. Each choice is named by its image, so a screen reader and a
 *                 pointer get the same list. The previews are the stage's own emblem
 *                 (../stage/ArtifactEmblem.tsx), so what is picked is what is shown.
 * Depends on:     @sc/contracts, ../stage/ArtifactEmblem.js
 */
import {
  ARTIFACT_IMAGES,
  defaultImage,
  type ArtifactImage,
  type ArtifactSeason,
} from '@sc/contracts';

import { ArtifactEmblem } from '../stage/ArtifactEmblem.js';

export interface ImagePickerProps {
  // A name for the group of radio buttons (unique on the form).
  readonly name: string;
  readonly label: string;
  // The prize slot the artifact stands for (null: no prize); decides the default image.
  readonly prizeSlot: number | null;
  readonly season: ArtifactSeason;
  readonly value: ArtifactImage | undefined;
  readonly onChange: (image: ArtifactImage | undefined) => void;
}

/** One preview: the image in the artifact's season colour, without a name of its own. */
function Preview(props: { image: ArtifactImage; season: ArtifactSeason }) {
  return (
    <ArtifactEmblem
      artifact={{
        id: `preview-${props.image}`,
        name: props.image,
        season: props.season,
        prizeSlot: 1,
        image: props.image,
      }}
      size="plaque"
      imageOnly
    />
  );
}

export function ImagePicker(props: ImagePickerProps) {
  const { name, label, prizeSlot, season, value, onChange } = props;
  const fallback = defaultImage(prizeSlot);
  return (
    <fieldset className="image-picker">
      <legend>{label}</legend>
      <label className="image-choice" title={`The default: ${fallback}`}>
        <input
          type="radio"
          name={name}
          checked={value === undefined}
          onChange={() => {
            onChange(undefined);
          }}
        />
        <Preview image={fallback} season={season} />
        <span>Default</span>
      </label>
      {ARTIFACT_IMAGES.map((image) => (
        <label key={image} className="image-choice" title={image}>
          <input
            type="radio"
            name={name}
            checked={value === image}
            onChange={() => {
              onChange(image);
            }}
          />
          <Preview image={image} season={season} />
          <span className="sk-visually-hidden">{image}</span>
        </label>
      ))}
    </fieldset>
  );
}
