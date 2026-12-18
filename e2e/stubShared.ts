/**
 * @file   e2e/stubShared.ts
 * @brief  What the stand-in website, the website-mode game server and its browser tests share.
 *
 * Responsibility: the website-mode ports and proxy secret (test values, never a real secret), and
 *                 the members the stand-in knows: their website ids, names, hosting rights and
 *                 steps and figure (member 7's figure; member 9: a 32-character name and three steps, for the header's run; members 20
 *                 to 29: the owners of the all-sizes test, ./stageSizes.spec.ts).
 * Depends on:     @seasonal/kit/testing (types), ./ports.ts
 */
import { figureCode, randomFigure } from '@seasonal/kit';
import type { StandInMember } from '@seasonal/kit/testing';

import { E2E_PORTS } from './ports.js';

export const GAME_PORT = E2E_PORTS.websiteServer;
// The website-mode client (Vite), which the stand-in website serves under /games/cases/; the game
// server is told this address as its website's.
const APP_PORT = E2E_PORTS.websiteClient;
export const APP_ORIGIN = `http://127.0.0.1:${String(APP_PORT)}`;
export const STUB_PROXY_SECRET = 'e2e-proxy-secret-not-for-production';

export const STEP_ICON = '/media/step-icons/0123456789abcdef0123456789abcdef.webp';
const icon = (hex: string) => `/media/step-icons/${hex.repeat(32)}.webp`;

// Exactly the longest name a member can have (the game's NAME_MAX).
export const LONG_NAME = 'Wolfgang Amadeus Mozart-Schubert';

// The all-sizes test's owners: website ids from OWNER_FIRST on, each name longer than ten characters.
export const OWNER_FIRST = 20;
export const OWNERS = [
  'Annabel Whitfield',
  'Bartholomew Reyes',
  'Cordelia Hartmann',
  'Dominik Castellano',
  'Evangeline Moreau',
  'Frederika Lindqvist',
  'Gwendolyn Okafor',
  'Hieronymus Baptiste',
  'Isadora Velasquez',
  'Josephine Albrecht',
] as const;

// Member 7's figure as the website sends it (a seed no member id maps to, so the stand-in's own
// per-role figure cannot be mistaken for it).
export const ANA_FIGURE = figureCode(randomFigure('ana-website-figure'));

export const MEMBERS: readonly StandInMember[] = [
  {
    id: 7,
    name: 'Ana',
    role: 'member',
    // A fixed figure of the website's own: journey 4 proves it reaches the board (kit K161).
    figure: ANA_FIGURE,
    steps: [{ ladder: 'holder', name: 'Golden', icon: STEP_ICON }],
  },
  { id: 8, name: 'Olga', role: 'member', canHost: true },
  // The header's longest case (D65): a 32-character name and the three steps a member can have.
  {
    id: 9,
    name: LONG_NAME,
    role: 'member',
    steps: [
      { ladder: 'holder', name: 'Golden', icon: icon('a') },
      { ladder: 'farmer', name: 'Sower', icon: icon('b') },
      { ladder: 'investor', name: 'Backer', icon: icon('c') },
    ],
  },
  // The owners of the all-sizes test (./stageSizes.spec.ts): names longer than ten characters.
  ...OWNERS.map((name, i) => ({ id: OWNER_FIRST + i, name, role: 'member' as const })),
];
