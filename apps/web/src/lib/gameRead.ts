/**
 * @file   apps/web/src/lib/gameRead.ts
 * @brief  What the page offers the played match's screen recorder: `window.__game` (kit K308, K319).
 *
 * Responsibility: a screen that the bench can draw calls `useRecordedScreen(name, props, state)` while it is shown; the
 *                 page then answers `window.__game.read(name)` with those props as JSON and `window.__game.names()` with
 *                 the real names the page shows, in a fixed order (the kit turns them into "Player 1", "Player 2"). A value
 *                 that is a long token (an id, a hash) is cut to its first twelve characters: the recording holds what a
 *                 screen shows, never a key (the kit refuses a recording with one), and no screen draws more than that.
 *                 A screen that is not shown answers `undefined`. Read-only, no request, no timer.
 * Depends on:     react, @seasonal/kit/testing (types only)
 */
import type { Json, RecordedScreen } from '@seasonal/kit/testing';
import { useEffect } from 'react';

interface Shown {
  readonly screen: RecordedScreen;
  readonly names: readonly string[];
}

/** What a recorded screen is given: JSON values by name (the contracts' views are plain JSON). */
type RecordedProps = { readonly [key: string]: unknown };

const shown = new Map<string, Shown>();
// The name the page's frame offers itself under (../shell/Shell.tsx).
export const FRAME = 'shell';

// The kit's own limit for "a token": thirty-two or more characters of a token's alphabet with no space.
const LONG_TOKEN = /^[A-Za-z0-9+/_=-]{32,}$/;
const KEPT = 12;

/** The JSON of a value with every long token cut to its first characters (undefined fields are left out). */
export function jsonOf(value: unknown): Json {
  if (typeof value === 'string') return LONG_TOKEN.test(value) ? value.slice(0, KEPT) : value;
  if (Array.isArray(value)) return value.map(jsonOf);
  if (typeof value === 'object' && value !== null) {
    const out: Record<string, Json> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (entry !== undefined) out[key] = jsonOf(entry);
    }
    return out;
  }
  return typeof value === 'number' || typeof value === 'boolean' ? value : null;
}

function objectOf(value: RecordedProps): { readonly [key: string]: Json } {
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, entry]) => entry !== undefined)
      .map(([key, entry]) => [key, jsonOf(entry)]),
  );
}

/**
 * Offers a screen to the recorder for as long as it is shown. `name` null: not offered (a window the recording
 * does not cover). `names` are the real names on it.
 */
export function useRecordedScreen(
  name: string | null,
  props: RecordedProps,
  state: RecordedProps,
  names: readonly string[],
): void {
  useEffect(() => {
    if (name === null) return undefined;
    shown.set(name, { screen: { props: objectOf(props), state: objectOf(state) }, names });
    return () => {
      shown.delete(name);
    };
  });
}

/** The names in a list of optional names, once each, in alphabetical order (a fixed order, as the kit asks). */
export function namesOf(...names: readonly (string | null | undefined)[]): string[] {
  const named = names.filter((n): n is string => n !== null && n !== undefined && n !== '');
  return [...new Set(named)].sort();
}

/** The page's answer to the recorder. */
export const GAME_READ = {
  read: (name: string): RecordedScreen | undefined => {
    const screen = shown.get(name)?.screen;
    // The frame the screen sits in (../shell/Shell.tsx) goes with it: the viewer and the mode.
    const frame = name === FRAME ? undefined : shown.get(FRAME)?.screen.state;
    if (screen === undefined || frame === undefined) return screen;
    return { ...screen, state: { ...screen.state, shell: frame } };
  },
  names: (): string[] => namesOf(...[...shown.values()].flatMap((entry) => entry.names)),
};

declare global {
  interface Window {
    __game?: typeof GAME_READ;
  }
}

window.__game = GAME_READ;
