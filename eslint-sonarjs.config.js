/**
 * @file   eslint-sonarjs.config.js
 * @brief  The sonarjs block of the ESLint config: complex and nested code, added only for the gate (kit K272, K300).
 *         Copied from the kit's docs/templates/eslint-sonarjs.config.js.
 *
 * Responsibility: `sonarjsGate` is a list of ESLint flat-config blocks that is empty unless `SK_SONARJS=1` is set (the
 *                 gate, `sk-gate sonarjs`, sets it), so `pnpm lint` runs exactly what it ran before. The gate keeps
 *                 only the `sonarjs/` findings and fails on those that are new against the base branch. In
 *                 `eslint.config.js` it is spread at the end of the exported list. Tests and specs are left out: they
 *                 nest `describe`s and repeat their setup on purpose.
 * A game changes: `files` to where its source is (here the apps, the packages, the tools and the e2e helpers).
 * Depends on:     node:process (this config declares no Node globals), eslint-plugin-sonarjs (devDependency, pinned exactly)
 * Source:         seasonal-kit docs/templates/eslint-sonarjs.config.js (v0.69.0)
 */
import process from 'node:process';

import sonarjs from 'eslint-plugin-sonarjs';

export const sonarjsGate =
  process.env['SK_SONARJS'] === '1'
    ? [
        {
          ...sonarjs.configs.recommended,
          files: [
            'apps/**/src/**/*.{ts,tsx}',
            'packages/**/src/**/*.{ts,tsx}',
            'e2e/**/*.ts',
            'tools/**/*.{ts,mjs}',
          ],
          ignores: ['**/*.test.*', '**/*.spec.*', '**/dist/**'],
        },
      ]
    : [];
