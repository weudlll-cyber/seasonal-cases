/**
 * @file   apps/server/src/index.ts
 * @brief  Public entry of @sc/server for its tests and its start script.
 *
 * Responsibility: name the server's builder, its settings, and what the browser tests' servers
 *                 need: the memory stores and the password hash for a standalone admin, the
 *                 random source for a seeded seal;
 *                 ./main.ts starts it.
 * Depends on:     ./app.js, ./auth/*, ./config.js
 */
export { buildServer, RANDOM } from './app.js';
export { memoryAccounts } from './auth/accounts.js';
export { memoryCredentials } from './auth/credentials.js';
export { hashPassword } from './auth/passwords.js';
export { configFrom } from './config.js';
