/**
 * @file   apps/web/src/screens/SettingsAdmin.test.tsx
 * @brief  Tests the settings form: every number of the catalogue is a field with the catalogue's
 *         words and limits, and a changed number is what the save sends (audit webscreens-07).
 */
import { DEFAULT_SETTINGS, SETTINGS_CATALOGUE, type Settings } from '@sc/contracts';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SettingsAdmin } from './SettingsAdmin.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const NUMBERS = [
  'defaultCases',
  'defaultWinners',
  'presentation.travelMs',
  'presentation.openMs',
  'presentation.autoSeconds',
  'presentation.volume',
];

function stubServer(): { sent: Settings[] } {
  const sent: Settings[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        const body = typeof init.body === 'string' ? init.body : '';
        sent.push(JSON.parse(body) as Settings);
        return Promise.resolve(new Response(body, { status: 200 }));
      }
      return Promise.resolve(new Response(JSON.stringify(DEFAULT_SETTINGS), { status: 200 }));
    }),
  );
  return { sent };
}

describe('the settings form', () => {
  it('shows each number with the catalogue label, limits and description', async () => {
    stubServer();
    render(<SettingsAdmin />);
    for (const key of NUMBERS) {
      const entry = SETTINGS_CATALOGUE.find((e) => e.key === key);
      expect(entry).toBeDefined();
      const input = await screen.findByLabelText(entry?.label ?? '');
      expect(input.getAttribute('min')).toBe(String(entry?.min));
      expect(input.getAttribute('max')).toBe(String(entry?.max));
      expect(screen.getAllByText(entry?.description ?? '').length).toBeGreaterThan(0);
    }
  });

  it('shows the failure of the read, and no form (D210)', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('{}', { status: 500 })));
    render(<SettingsAdmin />);
    expect((await screen.findByRole('alert')).textContent).toBe('the server answered 500Try again');
    expect(screen.queryByRole('form', { name: 'Settings' })).toBeNull();
  });

  it('saves a changed number of the show and one of the motion', async () => {
    const server = stubServer();
    render(<SettingsAdmin />);
    fireEvent.change(await screen.findByLabelText('Travel (ms)'), { target: { value: '900' } });
    fireEvent.change(await screen.findByLabelText('Prizes (default)'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save settings' }));
    expect(await screen.findByText('Saved. New shows use these values.')).toBeDefined();
    expect(server.sent).toEqual([
      {
        ...DEFAULT_SETTINGS,
        defaultWinners: 2,
        presentation: { ...DEFAULT_SETTINGS.presentation, travelMs: 900 },
      },
    ]);
  });
});
