/**
 * @file   apps/server/src/timeUnits.ts
 * @brief  The time units the rate limiters and the lifetimes of the server are written in.
 *
 * Responsibility: one definition of a minute and an hour in milliseconds, so no route file declares
 *                 its own.
 * Depends on:     nothing
 */
export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
