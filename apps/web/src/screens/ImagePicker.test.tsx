/**
 * @file   apps/web/src/screens/ImagePicker.test.tsx
 * @brief  Tests the admin's image picker: every image of the set and the default as radio buttons,
 *         the checked one follows the value, a click reports the image, "Default" reports none.
 */
import { ARTIFACT_IMAGES } from '@sc/contracts';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ImagePicker } from './ImagePicker.js';

afterEach(cleanup);

const picker = (value: Parameters<typeof ImagePicker>[0]['value'], onChange = vi.fn()) => {
  render(
    <ImagePicker
      name="image"
      label="Image of prize 2"
      prizeSlot={2}
      season="autumn"
      value={value}
      onChange={onChange}
    />,
  );
  return onChange;
};

describe('ImagePicker', () => {
  it('offers the default and every image of the set, with previews', () => {
    picker(undefined);
    expect(screen.getAllByRole('radio')).toHaveLength(ARTIFACT_IMAGES.length + 1);
    expect(document.querySelectorAll('.image-choice .artifact-shape')).toHaveLength(
      ARTIFACT_IMAGES.length + 1,
    );
    expect(screen.getByTitle('The default: key')).toBeDefined();
  });

  it('checks the default while nothing is set, and the image once one is', () => {
    picker(undefined);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Default' }).checked).toBe(true);
    cleanup();
    picker('crown');
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'crown' }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Default' }).checked).toBe(false);
  });

  it('reports the image that is clicked, and none for the default', () => {
    const onChange = picker('crown');
    fireEvent.click(screen.getByRole('radio', { name: 'moon' }));
    expect(onChange).toHaveBeenLastCalledWith('moon');
    fireEvent.click(screen.getByRole('radio', { name: 'Default' }));
    expect(onChange).toHaveBeenLastCalledWith(undefined);
  });
});
