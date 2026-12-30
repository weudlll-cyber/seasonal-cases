/**
 * @file   tools/playFolder.test.ts
 * @brief  Pins the folder the play spec gives the kit's playMatch (SC-N109 C1).
 *
 * Responsibility: the played match empties the folder it is given, so it is never the game's folder itself, never one
 *                 above it, and game mode and website mode never share one; the environment's folder is left to the kit.
 * Depends on:     vitest, node:fs, node:path, ../e2e/playFolder.ts, ../package.json
 */
import { readFileSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import { MATCH_FOLDER, playOut, WEBSITE_FOLDER } from '../e2e/playFolder.js';

const FOLDER = (
  JSON.parse(readFileSync('package.json', 'utf8')) as { seasonalKit: { folder: string } }
).seasonalKit.folder;

const insideOnly = (parent: string, child: string): boolean => {
  const way = relative(parent, child);
  return way !== '' && !way.startsWith('..') && !isAbsolute(way);
};

describe('the played match run folder', () => {
  it('is a subfolder of the game folder, a different one for each mode', () => {
    const game = playOut(FOLDER, false, undefined).out as string;
    const website = playOut(FOLDER, true, undefined).out as string;
    const own = resolve(game, '..');
    expect(game.endsWith(`${sep}${MATCH_FOLDER}`)).toBe(true);
    expect(website.endsWith(`${sep}${WEBSITE_FOLDER}`)).toBe(true);
    expect(resolve(website, '..')).toBe(own);
    expect(insideOnly(own, game)).toBe(true);
    expect(insideOnly(own, website)).toBe(true);
    expect(game).not.toBe(website);
    expect(insideOnly(game, website) || insideOnly(website, game)).toBe(false);
  });

  it('lies under the game folder of package.json, which is not itself emptied', () => {
    const game = playOut(FOLDER, false, undefined).out as string;
    expect(resolve(game, '..').endsWith(FOLDER.replace(/\//g, sep))).toBe(true);
  });

  it('is what the play spec gives playMatch as `out`', () => {
    const spec = readFileSync('e2e/play.spec.ts', 'utf8');
    expect(spec).toMatch(
      /playMatch\([\s\S]*?\.\.\.playOut\(GAME_FOLDER, website, process\.env\['SK_PLAY_OUT'\]\)/,
    );
  });

  it('leaves the folder to the kit where SK_PLAY_OUT names one', () => {
    expect(playOut(FOLDER, false, 'C:\\somewhere\\else')).toEqual({});
    expect(playOut(FOLDER, true, '/tmp/sk-play')).toEqual({});
    expect(playOut(FOLDER, true, '').out).toBeDefined();
  });
});
