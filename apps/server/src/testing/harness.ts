/**
 * @file   apps/server/src/testing/harness.ts
 * @brief  Test harness: a listening server, signed-in users, sockets.
 *
 * Responsibility: start the real server on 127.0.0.1 with a free port and in-memory stores (no
 *                 files, mail kept in a list, nothing to clean up), in local development mode by
 *                 default or with the environment and stores a test gives (website mode, a
 *                 mailbox, say); sign users in through the dev route; register a standalone
 *                 account through its confirmation link (D42) and sign it in with its password
 *                 (`localSignIn`); share the constants the tests copy (`COOKIE_SECRET`, `WEBSITE_ENV`,
 *                 `LOCAL_PASSWORD`) and the requests they make (`post`, `postWith`, `get`, `cookieOf`,
 *                 `cookieIn`); and connect socket.io clients with
 *                 their cookie. Its requests name themselves as a browser's own page's do (the
 *                 CSRF check refuses a write that names nothing, D69). Used by tests only.
 * Depends on:     socket.io-client, @sc/application, @sc/contracts (types), ../app.js,
 *                 ../config.js, ../mail.js
 */
import { memoryStore } from '@sc/application';
import type { Ack, ClientToServerEvents, Me, Role, ServerToClientEvents } from '@sc/contracts';
import type { InjectOptions } from 'fastify';
import { io as connect, type Socket } from 'socket.io-client';

import { buildServer, type BuiltServer, type Stores } from '../app.js';
import type { AccountRole } from '../auth/accounts.js';
import { configFrom } from '../config.js';
import { mailbox } from '../mail.js';

export type Client = Socket<ServerToClientEvents, ClientToServerEvents>;

// What the tests share: the cookie secret of a production-shaped environment, the website-mode environment (the
// stand-in website's proxy secret and origin, one trusted proxy) and the password of a standalone account.
export const COOKIE_SECRET = 'x'.repeat(32);
export const PROXY_SECRET = 'proxy-secret-of-the-test';
export const WEBSITE_ENV = {
  SC_MODE: 'website',
  SC_PROXY_SECRET: PROXY_SECRET,
  SC_WEBSITE_ORIGIN: 'https://site.example',
  SC_TRUSTED_PROXIES: '127.0.0.1',
} as const;
export const LOCAL_PASSWORD = 'a long enough secret';

export type Answer = Awaited<ReturnType<BuiltServer['app']['inject']>>;

/** The session cookie ("name=value") in a `set-cookie` header; empty where there is none. */
export const cookieIn = (set: string | string[] | undefined): string =>
  (Array.isArray(set) ? set[0] : set)?.split(';')[0] ?? '';

/** The session cookie an answer sets. */
export const cookieOf = (answer: Pick<Answer, 'headers'>): string =>
  cookieIn(answer.headers['set-cookie']);

/** A POST with the headers given (a cookie, an origin, a forwarded address). */
export const postWith = (
  h: Pick<Harness, 'server'>,
  url: string,
  payload: object,
  headers: Record<string, string> = {},
) => h.server.app.inject({ method: 'POST', url, payload, headers });

/** A POST as the holder of `cookie` (none: a guest). */
export const post = (h: Pick<Harness, 'server'>, url: string, payload: object = {}, cookie = '') =>
  postWith(h, url, payload, { cookie });

/** A GET as the holder of `cookie` (none: a guest). */
export const get = (h: Pick<Harness, 'server'>, url: string, cookie = '') =>
  h.server.app.inject({ method: 'GET', url, headers: { cookie } });

export interface Harness {
  readonly server: BuiltServer;
  readonly url: string;
  signIn(name: string, role: Role, rank?: number): Promise<{ me: Me; cookie: string }>;
  // A standalone account: registered through its link (the e-mail is the lower-case name at example.org), given
  // `role` and signed in with its password only (no second factor): its id and session cookie.
  localSignIn(name: string, role: AccountRole): Promise<{ id: string; cookie: string }>;
  // Registers the form and uses the link of its mail (D42); answers the confirmation's status.
  register(form: { name: string; email: string; password: string }): Promise<number>;
  socket(cookie?: string, origin?: string): Promise<Client>;
  close(): Promise<void>;
}

const DEV_ENV = { NODE_ENV: 'development', SC_DEV: '1' };

/** A server with the given environment and stores; `dev` false: no development features. */
export async function startHarness(
  dev = true,
  env: NodeJS.ProcessEnv = {},
  stores: Stores = {},
): Promise<Harness> {
  const config = configFrom({
    ...(dev ? DEV_ENV : {}),
    SC_COOKIE_SECRET: 'test-secret-'.repeat(4),
    // A test says only what fails.
    SC_LOG_LEVEL: 'error',
    SC_PORT: '0',
    ...env,
  });
  // The test's own mailer, or a list of the mails, so a registration's link can be followed.
  const own = mailbox();
  const mailer = stores.mailer === undefined ? own : stores.mailer;
  const box = mailer !== null && 'sent' in mailer ? (mailer as typeof own) : own;
  const server = await buildServer(config, { events: memoryStore(), ...stores, mailer });
  asBrowser(server);
  const address = await server.app.listen({ host: '127.0.0.1', port: 0 });
  const sockets: Client[] = [];
  const register = (form: { name: string; email: string; password: string }) =>
    registerThrough(server, config.basePath, box, form);
  return {
    server,
    url: address,
    async signIn(name, role, rank = 0) {
      const response = await server.app.inject({
        method: 'POST',
        url: '/api/dev/sign-in',
        payload: { name, role, rank },
      });
      const cookie = cookieOf(response);
      if (cookie === '') throw new Error(`sign-in failed: ${response.body}`);
      return { me: response.json<Me>(), cookie };
    },
    localSignIn: (name, role) => localSignInThrough(server, register, name, role),
    register,
    socket(cookie, origin = address) {
      const socket: Client = connect(address, {
        path: `${config.basePath}socket.io`,
        transports: ['websocket'],
        extraHeaders: { ...(cookie === undefined ? {} : { cookie }), origin },
        forceNew: true,
      });
      sockets.push(socket);
      return new Promise((resolve, reject) => {
        socket.once('connect', () => {
          resolve(socket);
        });
        socket.once('connect_error', reject);
      });
    },
    async close() {
      for (const s of sockets) s.disconnect();
      await server.app.close();
    },
  };
}

/**
 * A page's own request carries `Sec-Fetch-Site: same-origin` (the server refuses a write that names
 * nothing, D69). This replaces `app.inject` of the server under test, so that every request a test injects through
 * `server.app.inject` (here and in the test files) carries `sec-fetch-site: same-origin`, unless the test names an
 * `origin` or a `sec-fetch-site` itself.
 */
function asBrowser({ app }: BuiltServer): void {
  const inject = app.inject.bind(app) as (options: InjectOptions) => unknown;
  const own = (options: InjectOptions): unknown => {
    const headers = options.headers ?? {};
    const named = 'origin' in headers || 'sec-fetch-site' in headers;
    return inject(
      named ? options : { ...options, headers: { ...headers, 'sec-fetch-site': 'same-origin' } },
    );
  };
  Object.assign(app, { inject: own });
}

/** Registers a standalone account through its link, gives it `role` and signs it in with its password. */
async function localSignInThrough(
  server: BuiltServer,
  register: Harness['register'],
  name: string,
  role: AccountRole,
): Promise<{ id: string; cookie: string }> {
  const login = name.toLowerCase();
  await register({ name, email: `${login}@example.org`, password: LOCAL_PASSWORD });
  const account = (await server.auth.accounts.all()).find((a) => a.name === name);
  if (account === undefined) throw new Error(`no account ${name}`);
  await server.auth.accounts.save({ ...account, role });
  const answer = await postWith({ server }, '/api/auth/sign-in', {
    login,
    password: LOCAL_PASSWORD,
  });
  return { id: account.id, cookie: cookieOf(answer) };
}

/** Registers the form and posts the token of its mail's link; answers the last status. */
async function registerThrough(
  server: BuiltServer,
  base: string,
  box: { readonly sent: { to: string; text: string }[] },
  form: { name: string; email: string; password: string },
): Promise<number> {
  const post = (path: string, payload: object) =>
    server.app.inject({ method: 'POST', url: `${base}api/auth/${path}`, payload });
  const asked = await post('register', form);
  if (asked.statusCode !== 200) return asked.statusCode;
  return (await post('confirm', { token: await linkOf(box, form.email) })).statusCode;
}

/** The token of the newest confirmation link mailed to the address (the mail is sent after the
 *  answer, so it is waited for). */
async function linkOf(box: { readonly sent: { to: string; text: string }[] }, email: string) {
  for (let i = 0; i < 100; i += 1) {
    const mail = box.sent.filter((m) => m.to === email).at(-1);
    const token = mail === undefined ? undefined : /confirm#token=([\w-]+)/.exec(mail.text)?.[1];
    if (token !== undefined) return token;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`no confirmation link for ${email}`);
}

/** Sends one socket message and waits for its ack. */
export function send(
  socket: Client,
  event: keyof ClientToServerEvents,
  payload: unknown,
): Promise<Ack> {
  return new Promise((resolve) => {
    socket.emit(event, payload, resolve);
  });
}
