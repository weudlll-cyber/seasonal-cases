/**
 * @file   tools/kitPins.test.ts
 * @brief  Guards that every kit version a workflow names is the version `package.json` pins (D171, kit K186).
 *
 * Responsibility: nightly runs check the current state, so a workflow that calls one of the kit's reusable
 *                 workflows (`uses: weudlll-cyber/seasonal-kit/.github/workflows/<name>.yml@<tag>`) must name the
 *                 tag the packages pin. The test reads every workflow and the four `package.json` files; a kit
 *                 move that forgets one of them is red here, and Renovate's regex manager (renovate.json) keeps the
 *                 workflow pins current beside the package pin.
 * Depends on:     vitest, node:fs, ../.github/workflows, the package.json files
 */
import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const PACKAGE_FILES = [
  'package.json',
  'apps/server/package.json',
  'apps/web/package.json',
  'packages/ui/package.json',
];
// A pin is a release tag, or the full commit of a release not yet tagged.
const REF = String.raw`(v\d+\.\d+\.\d+|[0-9a-f]{40})`;
const WORKFLOW_PIN = new RegExp(
  String.raw`seasonal-kit\/\.github\/workflows\/[\w-]+\.yml@${REF}`,
  'g',
);
const PACKAGE_PIN = new RegExp(
  String.raw`"@seasonal\/kit":\s*"github:weudlll-cyber\/seasonal-kit#${REF}"`,
);

/** The tag or commit a `package.json` pins the kit at, or '' where it does not. */
const packageTag = (file: string): string => PACKAGE_PIN.exec(read(file))?.[1] ?? '';

describe('the kit pins', () => {
  const tag = packageTag('package.json');

  it('are one tag or commit in every package.json that names the kit', () => {
    expect(tag).toMatch(/^(v\d+\.\d+\.\d+|[0-9a-f]{40})$/);
    for (const file of PACKAGE_FILES) {
      const own = packageTag(file);
      // A package that does not name the kit has no pin to compare.
      if (own !== '') expect(own, file).toBe(tag);
    }
  });

  it('are the same tag in every workflow that calls one of the kit’s workflows', () => {
    const files = readdirSync(new URL('../.github/workflows/', import.meta.url));
    const pins = files.flatMap((file) =>
      [...read(`.github/workflows/${file}`).matchAll(WORKFLOW_PIN)].map((m) => [file, m[1]]),
    );
    // ci.yml calls changes.yml and play.yml calls the kit's play.yml: at least those two.
    expect(pins.length).toBeGreaterThanOrEqual(2);
    for (const [file, pinned] of pins) expect(pinned, file).toBe(tag);
  });
});
