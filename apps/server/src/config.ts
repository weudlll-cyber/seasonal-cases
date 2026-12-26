/**
 * @file   apps/server/src/config.ts
 * @brief  The server's settings from the environment, for local and website mode, development
 *         and production: every variable is read here and nowhere else (docs/CONFIG.md).
 *
 * Responsibility: read and check every variable through ./configRead.ts and refuse to start with
 *                 one message naming every missing or malformed value and the mode that needs it.
 *                 - Always: SC_PORT, SC_HOST, SC_MODE (`local` or `website`, GAME-INTEGRATION §1, base
 *                   path `/` or `/games/cases/`), SC_LOG_LEVEL, SC_DATA_DIR, SC_CLIENT_DIR.
 *                 - Development features only with NODE_ENV=development and SC_DEV=1, local mode.
 *                 - Production (NODE_ENV=production): DATABASE_URL, SC_DATA_KEY and
 *                   SC_COOKIE_SECRET (32 characters at least) are required; the built client is
 *                   served from apps/web/dist unless SC_CLIENT_DIR names another folder. SC_DATA_KEY,
 *                   SC_RECOVERY_KEY and SC_COOKIE_SECRET must not be the development values of
 *                   apps/server/dev.env (D209; by digest, one repeated byte for the data key).
 *                 - DATABASE_URL needs SC_DATA_KEY (secrets at rest) and SC_RECOVERY_KEY (the
 *                   recovery codes' HMAC key); production needs both too.
 *                 - Website mode: SC_PROXY_SECRET, SC_WEBSITE_ORIGIN, SC_TRUSTED_PROXIES; the
 *                   feed's SC_WEBSITE_LOCAL_ORIGIN and SC_GAMES_SYNC_TOKEN both or neither.
 *                 - Local mode: SC_CHAT_ORIGIN (development), the SMTP relay (SC_SMTP_HOST,
 *                   SC_SMTP_PORT, SC_MAIL_FROM), SC_PUBLIC_ORIGIN (required in production and by
 *                   a server that mails outside development), SC_TRUSTED_PROXIES (default this
 *                   machine).
 *                 - Tests only: SC_TEST_PLAIN_COOKIE=1 with NODE_ENV=test, refused otherwise.
 *                 The build badge is read here too: the package version and the checkout's commit.
 * Depends on:     node:child_process, node:crypto, node:fs, node:url, ./configRead.js, ./mail.js (types)
 */
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { EnvReader } from './configRead.js';
import type { SmtpConfig } from './mail.js';

type Mode = 'local' | 'website';
const LOG_LEVELS = ['fatal', 'error', 'warn', 'info', 'debug'] as const;
type LogLevel = (typeof LOG_LEVELS)[number];

export interface WebsiteConfig {
  readonly trustedProxies: readonly string[];
  readonly proxySecret: string;
  readonly origin: string;
  // The website's login, with this game's sign-in route as `next` (AUTH.md "Embedded games").
  readonly loginPath: string;
  // The account-changes feed (AUTH.md); null when not set up: no polling.
  readonly feed: { readonly localOrigin: string; readonly syncToken: string } | null;
}

// The privacy page's contact line is a sentence or an address, not a page of text.
const PRIVACY_CONTACT_MAX = 200;

export interface ServerConfig {
  readonly port: number;
  // The address it listens on: 127.0.0.1, or the Docker bridge for a website proxy in a container.
  readonly host: string;
  readonly mode: Mode;
  readonly basePath: string;
  readonly dev: boolean;
  readonly production: boolean;
  readonly version: string;
  // The checkout's commit at the start, for /healthz; `unknown` where there is no git (the built image).
  readonly commit: string;
  readonly logLevel: LogLevel;
  readonly dataDir: string;
  readonly database: { readonly url: string; readonly keyHex: string } | null;
  readonly cookieSecret: string;
  // The recovery codes' HMAC key (the kit's recoveryHash, kit DECISIONS K20), 32 bytes.
  readonly recoveryKey: Buffer;
  readonly website: WebsiteConfig | null;
  readonly chatOrigin: string | null;
  readonly smtp: SmtpConfig | null;
  readonly publicOrigin: string;
  // Whom the privacy page names as the contact (SC_PRIVACY_CONTACT, D61); empty: the placeholder.
  readonly privacyContact: string;
  // Whose X-Forwarded-For names the visitor, so rate limits count visitors, not the proxy.
  readonly proxies: readonly string[];
  // The built client this process serves under the base path; null: Vite serves it.
  readonly clientDir: string | null;
  // Tests only: the session cookie without Secure, for the browser tests' plain-http stand-in
  // website (WebKit drops a Secure cookie there). Refused outside NODE_ENV=test.
  readonly plainCookie: boolean;
}

// apps/server/src → the repository root.
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
export const GAME_SLUG = 'cases';
export const PROXY_SECRET_HEADER = 'x-sc-proxy-secret';
const DEV_CLIENT = 'http://localhost:5470';
const COOKIE_SECRET_MIN = 32;

const version = (): string =>
  (JSON.parse(readFileSync(`${ROOT}package.json`, 'utf8')) as { version: string }).version;

function commit(): string {
  try {
    const found = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, stdio: 'pipe' });
    return found.toString().trim();
  } catch {
    return 'unknown';
  }
}

function websiteFrom(read: EnvReader): WebsiteConfig {
  const need = 'website mode';
  const proxySecret = read.text('SC_PROXY_SECRET', need);
  const origin = read.origin('SC_WEBSITE_ORIGIN', need);
  const trustedProxies = read.list('SC_TRUSTED_PROXIES', need);
  const localOrigin = read.origin('SC_WEBSITE_LOCAL_ORIGIN');
  const syncToken = read.text('SC_GAMES_SYNC_TOKEN');
  if ((localOrigin === '') !== (syncToken === '')) {
    read.note('SC_WEBSITE_LOCAL_ORIGIN and SC_GAMES_SYNC_TOKEN go together: set both or neither');
  }
  return {
    trustedProxies,
    proxySecret,
    origin,
    loginPath: '/login?next=',
    feed: localOrigin === '' || syncToken === '' ? null : { localOrigin, syncToken },
  };
}

// A database URL without its data key refuses to start: secrets would have nothing to seal them.
function databaseFrom(read: EnvReader, production: boolean): ServerConfig['database'] {
  const url = read.postgres('DATABASE_URL', production ? 'production' : undefined);
  const needKey = production ? 'production' : url === '' ? undefined : 'a run with DATABASE_URL';
  const keyHex = read.hexKey('SC_DATA_KEY', needKey);
  // Only production: the committed apps/server/dev.env holds a placeholder key that a development run uses.
  if (production) read.refuseRepeatedByte('SC_DATA_KEY', keyHex);
  return url === '' || keyHex === '' ? null : { url, keyHex };
}

// SHA-256 digests of the development values committed in apps/server/dev.env (D209): a production
// start refuses them without the server holding the values. production.test.ts reads dev.env and fails
// if a digest here no longer matches it, so a changed dev value needs a new digest.
const PUBLISHED_RECOVERY_KEY = ['c386d8e8d07342f2e39e189c8e6c57bb205bb373fe4e3a6f69404a8bb767b417'];
const PUBLISHED_COOKIE_SECRET = [
  '2235e56fcb44f6943d4112272ae04ce2e67793b1601ee5fcb26bb7ec4b146605',
];

// The recovery codes' key is its own secret, never SC_DATA_KEY, so losing one leaves the other
// working (kit HANDBOOK "Security"). Needed wherever codes outlive the process; a run without a
// database keeps them in memory and takes a new random key per start. The kit refuses a key of
// one repeated byte, so the start does too; production also refuses the published development key.
function recoveryKeyFrom(
  read: EnvReader,
  production: boolean,
  database: ServerConfig['database'],
): Buffer {
  const need = production
    ? 'production'
    : database !== null
      ? 'a run with DATABASE_URL'
      : undefined;
  const hex = read.hexKey('SC_RECOVERY_KEY', need);
  if (hex !== '' && hex.toLowerCase() === database?.keyHex.toLowerCase()) {
    read.note('SC_RECOVERY_KEY must not be SC_DATA_KEY');
  }
  read.refuseRepeatedByte('SC_RECOVERY_KEY', hex);
  if (production)
    read.refusePublished('SC_RECOVERY_KEY', hex.toLowerCase(), PUBLISHED_RECOVERY_KEY);
  return hex === '' ? randomBytes(32) : Buffer.from(hex, 'hex');
}

function cookieSecretFrom(read: EnvReader, production: boolean): string {
  const secret = read.text('SC_COOKIE_SECRET', production ? 'production' : undefined);
  if (secret !== '' && secret.length < COOKIE_SECRET_MIN) {
    read.note(`SC_COOKIE_SECRET must have ${String(COOKIE_SECRET_MIN)} characters at least`);
  }
  if (production) read.refusePublished('SC_COOKIE_SECRET', secret, PUBLISHED_COOKIE_SECRET);
  // Development and tests without one: a new random secret per start.
  return secret === '' ? randomBytes(32).toString('hex') : secret;
}

function smtpFrom(read: EnvReader): SmtpConfig | null {
  const host = read.text('SC_SMTP_HOST');
  const port = read.int('SC_SMTP_PORT', 25, { min: 1, max: 65_535 });
  const from = read.text('SC_MAIL_FROM') || 'Seasonal Cases <cases@localhost>';
  return host === '' ? null : { host, port, from };
}

// The address the reset mail links to (security pass, finding 9), and the cookie's Secure flag.
function publicOriginFrom(read: EnvReader, required: string | undefined): string {
  return read.origin('SC_PUBLIC_ORIGIN', required) || DEV_CLIENT;
}

interface Local {
  readonly chatOrigin: string | null;
  readonly smtp: SmtpConfig | null;
  readonly publicOrigin: string;
  readonly proxies: readonly string[];
}

function localFrom(read: EnvReader, dev: boolean, production: boolean): Local {
  const smtp = smtpFrom(read);
  const required = production
    ? 'production'
    : smtp !== null && !dev
      ? 'a server that sends mail'
      : undefined;
  const proxies = read.list('SC_TRUSTED_PROXIES');
  return {
    chatOrigin: read.origin('SC_CHAT_ORIGIN') || null,
    smtp,
    publicOrigin: publicOriginFrom(read, required),
    proxies: proxies.length > 0 ? proxies : ['127.0.0.1', '::1'],
  };
}

// An IPv4 address of this machine; never a name, so the bind is what the operator wrote.
function hostFrom(read: EnvReader): string {
  const host = read.text('SC_HOST');
  if (host === '') return '127.0.0.1';
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) return host;
  read.note('SC_HOST must be an IPv4 address of this machine, such as 127.0.0.1');
  return '127.0.0.1';
}

/** Whether visitors reach the game over https: always inside the website, else by its address;
 * never in the browser tests' plain-http stand-in website. */
export function servedOverHttps(
  config: Pick<ServerConfig, 'mode' | 'plainCookie' | 'publicOrigin'>,
): boolean {
  if (config.plainCookie) return false;
  return config.mode === 'website' || config.publicOrigin.startsWith('https:');
}

// SC_TEST_PLAIN_COOKIE=1 exists for the browser tests only; anywhere else it stops the start,
// so no deployment can turn the Secure flag off (docs/CONFIG.md).
function plainCookieFrom(read: EnvReader): boolean {
  if (read.text('SC_TEST_PLAIN_COOKIE') !== '1') return false;
  if (read.text('NODE_ENV') === 'test') return true;
  read.note('SC_TEST_PLAIN_COOKIE is for the browser tests only and needs NODE_ENV=test');
  return false;
}

interface Basics {
  readonly mode: Mode;
  readonly production: boolean;
  readonly dev: boolean;
}

function basicsFrom(read: EnvReader): Basics {
  const mode = read.choice<Mode>('SC_MODE', ['local', 'website'], 'local');
  const nodeEnv = read.text('NODE_ENV');
  const dev = mode === 'local' && nodeEnv === 'development' && read.text('SC_DEV') === '1';
  return { mode, production: nodeEnv === 'production', dev };
}

// Where the process keeps and serves things, and how much it says.
function runtimeFrom(read: EnvReader, { production, dev }: Basics) {
  const clientDir = read.text('SC_CLIENT_DIR') || (production ? `${ROOT}apps/web/dist` : '');
  return {
    // Production and development say what happens; tests and other runs only what fails.
    logLevel: read.choice('SC_LOG_LEVEL', LOG_LEVELS, production || dev ? 'info' : 'error'),
    dataDir: read.text('SC_DATA_DIR') || `${ROOT}.local/data`,
    clientDir: clientDir === '' ? null : clientDir,
  };
}

// The addresses of the mode: the website's in website mode, the local settings otherwise.
function addressesFrom(read: EnvReader, basics: Basics) {
  if (basics.mode === 'website') {
    const website = websiteFrom(read);
    const none = { chatOrigin: null, smtp: null };
    return { website, ...none, publicOrigin: website.origin, proxies: website.trustedProxies };
  }
  return { website: null, ...localFrom(read, basics.dev, basics.production) };
}

export function configFrom(env: NodeJS.ProcessEnv): ServerConfig {
  const read = new EnvReader(env);
  const basics = basicsFrom(read);
  const database = databaseFrom(read, basics.production);
  const config: ServerConfig = {
    ...basics,
    port: read.int('SC_PORT', 3970, { min: 0, max: 65_535 }),
    host: hostFrom(read),
    basePath: basics.mode === 'website' ? `/games/${GAME_SLUG}/` : '/',
    version: version(),
    commit: commit(),
    ...runtimeFrom(read, basics),
    database,
    cookieSecret: cookieSecretFrom(read, basics.production),
    recoveryKey: recoveryKeyFrom(read, basics.production, database),
    plainCookie: plainCookieFrom(read),
    privacyContact: read.text('SC_PRIVACY_CONTACT').slice(0, PRIVACY_CONTACT_MAX),
    ...addressesFrom(read, basics),
  };
  read.finish();
  return config;
}
