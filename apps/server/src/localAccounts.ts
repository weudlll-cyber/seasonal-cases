/**
 * @file   apps/server/src/localAccounts.ts
 * @brief  What the standalone account routes share: the stores and settings they work on.
 *
 * Responsibility: `LocalAccounts`, the credentials, the registrations waiting for their link, the sign-ins' cap per
 *                 address, the mailer, the public origin and the logger. Types only: ./localRoutes.ts, its
 *                 ./registerRoute.ts and ./accountDataRoutes.ts take it, and none imports another for it.
 * Depends on:     ./addressLimit.js, ./auth/credentials.js, ./auth/pending.js, ./mail.js (types)
 */
import type { AddressLimit } from './addressLimit.js';
import type { CredentialStore } from './auth/credentials.js';
import type { PendingStore } from './auth/pending.js';
import type { Mailer } from './mail.js';

export interface LocalAccounts {
  readonly credentials: CredentialStore;
  // Registrations waiting for their link (./auth/pending.ts, D42).
  readonly pending: PendingStore;
  // The sign-ins' cap per address, 20 a minute (./addressLimit.ts, D45), behind the brake.
  readonly perAddress: AddressLimit;
  readonly mailer: Mailer | null;
  readonly publicOrigin: string;
  readonly log: (error: unknown) => void;
}
