/**
 * @file   packages/contracts/src/api.ts
 * @brief  The HTTP shapes: development sign-in, the dev admin API, the player's claim.
 *
 * Responsibility: what the client sends and receives over /api (CONCEPT §9 prototype, §10).
 * Depends on:     zod, ./show.js
 */
import { z } from 'zod';

import { RankSchema, RoleSchema, SeasonSchema, ShowStateSchema, StepSchema } from './show.js';

export const NAME_MAX = 32;
export const LABEL_MAX = 60;
export const SEED_MAX = 64;
// The most characters of a show's own name (D137).
export const SHOW_NAME_MAX = 40;

export const SignInRequestSchema = z.object({
  name: z.string().trim().min(1).max(NAME_MAX),
  role: RoleSchema,
  rank: RankSchema,
});
export type SignInRequest = z.infer<typeof SignInRequestSchema>;

export const MeSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: RoleSchema,
  rank: RankSchema,
  // A website member's steps for the header's chip; absent for a standalone account (D65).
  steps: z.array(StepSchema).optional(),
});
export type Me = z.infer<typeof MeSchema>;

export const CreateShowRequestSchema = z.object({
  // An optional name for the show; empty: the screens name it by its season (D137).
  name: z.string().trim().max(SHOW_NAME_MAX).default(''),
  cases: z.number().int(),
  winners: z.number().int(),
  // One optional label per prize slot, in slot order (CONCEPT §3.1).
  labels: z.array(z.string().max(LABEL_MAX)),
  // Show the open registration on the website's open sign-ups (OPEN-ROUNDS.md); off unless set.
  listed: z.boolean().default(false),
});
export type CreateShowRequest = z.infer<typeof CreateShowRequestSchema>;

export const QuickTestRequestSchema = CreateShowRequestSchema.extend({
  seed: z.string().trim().min(1).max(SEED_MAX),
});
export type QuickTestRequest = z.infer<typeof QuickTestRequestSchema>;

export const ShowSummarySchema = z.object({
  id: z.string(),
  // The show's own name; empty where it has none (D137).
  name: z.string(),
  // The season of the show's creation date: the lobby names a show without a name by it (D138).
  season: SeasonSchema.nullable(),
  state: ShowStateSchema,
  // False once registration is closed, though the state stays 'registration' until sealing.
  registrationOpen: z.boolean(),
  caseCount: z.number().int(),
  winnerCount: z.number().int(),
  createdAt: z.string(),
});
export type ShowSummary = z.infer<typeof ShowSummarySchema>;

export const ClaimRequestSchema = z.object({ caseNumber: z.number().int().min(1) });
export type ClaimRequest = z.infer<typeof ClaimRequestSchema>;

// Every refusal answers with one sentence the client can show.
export const ApiRefusalSchema = z.object({ error: z.string() });
export type ApiRefusal = z.infer<typeof ApiRefusalSchema>;
