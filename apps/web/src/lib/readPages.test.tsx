/**
 * @file   apps/web/src/lib/readPages.test.tsx
 * @brief  Tests the two pages that read once with the kit's `useLoad`: a failed read shows its sentence in an alert with
 *         "Try again", not an empty list that reads as "nothing there" (D210).
 * Depends on: vitest, @testing-library/react, ../account/Matches.js, ../screens/Chronicle.js
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Matches } from '../account/Matches.js';
import { Chronicle } from '../screens/Chronicle.js';
import { MIA } from '../testing/views.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const answer = (status: number, body: unknown): void => {
  vi.stubGlobal('fetch', () => Promise.resolve(Response.json(body, { status })));
};

describe('the pages that read once with useLoad', () => {
  it('My matches: the failure, else the list', async () => {
    answer(500, {});
    const { unmount } = render(<Matches me={MIA} />);
    expect((await screen.findByRole('alert')).textContent).toBe('the server answered 500Try again');
    expect(screen.queryByText('You have not picked a case yet.')).toBeNull();
    unmount();
    answer(200, []);
    render(<Matches me={MIA} />);
    expect(await screen.findByText('You have not picked a case yet.')).toBeDefined();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('Chronicle: the failure, else the entries', async () => {
    answer(500, {});
    const { unmount } = render(<Chronicle />);
    expect((await screen.findByRole('alert')).textContent).toBe('the server answered 500Try again');
    expect(screen.queryByText('No show has ended yet.')).toBeNull();
    unmount();
    answer(200, []);
    render(<Chronicle />);
    expect(await screen.findByText('No show has ended yet.')).toBeDefined();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
