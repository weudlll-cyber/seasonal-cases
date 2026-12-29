/**
 * @file   e2e/playFolder.ts
 * @brief  The folder one played match writes into: its own subfolder of the game's folder, never the game's folder.
 *
 * Responsibility: `playOut` names the `out` the play spec gives the kit's `playMatch`. The kit empties the folder it
 *                 is given at the start of a run (every file but `history/`, when the folder carries its marker
 *                 `.sk-play`, `src/testing/play.ts` `playFolder`); left to the game's folder from package.json
 *                 ("seasonalKit"), anything else kept there, task pictures among them, was in its reach. Game mode
 *                 and website mode each get a subfolder, so each keeps its own history for the kit's comparison and
 *                 neither can empty the other's. `SK_PLAY_OUT` (the kit's workflow, a one-window run) still wins: the
 *                 kit reads it itself, so nothing is given then. The game's folder is read as the kit reads it
 *                 (`gameConfig`): relative to the home folder on Windows, to the temp folder elsewhere, or absolute.
 *                 No environment read: the spec gives the values.
 * Depends on:     node:os, node:path
 */
import { homedir, platform, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/** The subfolder of game mode's run and of website mode's run. */
export const MATCH_FOLDER = 'match';
export const WEBSITE_FOLDER = 'website';

/** The options that name the run's own folder: none where the environment's `SK_PLAY_OUT` names it. */
export function playOut(
  gameFolder: string,
  website: boolean,
  given: string | undefined,
): { readonly out?: string } {
  if (given !== undefined && given !== '') return {};
  const base = platform() === 'win32' ? homedir() : tmpdir();
  return { out: join(resolve(base, gameFolder), website ? WEBSITE_FOLDER : MATCH_FOLDER) };
}
