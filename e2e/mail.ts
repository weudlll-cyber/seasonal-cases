/**
 * @file   e2e/mail.ts
 * @brief  The mail the game sends, as the tests read it: Mailpit's API, in one place.
 *
 * Responsibility: search Mailpit for the mails to an address, wait for one, and delete mails again so the
 *                 shared mail server keeps nothing of a run (journey 5, the account journeys of the sweep and
 *                 of the axe check). Mailpit is the mail server of ops/compose.dev.yml and of CI's service
 *                 container; its port is `E2E_SERVICES.mailpit` (./ports.ts).
 * Depends on:     @playwright/test, ./ports.ts
 */
import { expect, type APIRequestContext, type Page } from '@playwright/test';

import { E2E_SERVICES } from './ports.js';

const MAILPIT = `http://127.0.0.1:${String(E2E_SERVICES.mailpit)}/api/v1`;

/** The ids of the mails Mailpit holds for this address (with this subject, where one is given), newest first. */
async function mailIds(
  request: APIRequestContext,
  to: string,
  subject?: string,
): Promise<string[]> {
  const words = subject === undefined ? `to:${to}` : `to:${to} subject:"${subject}"`;
  const found = await request.get(`${MAILPIT}/search?query=${encodeURIComponent(words)}`);
  const { messages } = (await found.json()) as { messages: { ID: string }[] };
  return messages.map((m) => m.ID);
}

/** Deletes mails from Mailpit by id. */
export async function deleteMails(
  request: APIRequestContext,
  ids: readonly string[],
): Promise<void> {
  await request.delete(`${MAILPIT}/messages`, { data: { IDs: ids } });
}

/** The newest mail to `to` with this subject, waited for: its id and text. */
export async function waitForMail(
  request: APIRequestContext,
  to: string,
  subject: string,
): Promise<{ id: string; text: string }> {
  let id = '';
  await expect
    .poll(async () => {
      id = (await mailIds(request, to, subject))[0] ?? '';
      return id;
    })
    .not.toBe('');
  const message = await request.get(`${MAILPIT}/message/${id}`);
  const { Text } = (await message.json()) as { Text: string };
  return { id, text: Text };
}

/** Deletes the mails Mailpit holds for this address, once there are some. */
export async function deleteMailTo(page: Page, to: string): Promise<void> {
  await expect
    .poll(async () => {
      const ids = await mailIds(page.request, to);
      if (ids.length > 0) await deleteMails(page.request, ids);
      return ids.length;
    })
    .toBeGreaterThan(0);
}
