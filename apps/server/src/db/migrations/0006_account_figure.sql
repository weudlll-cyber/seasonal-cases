-- @file   apps/server/src/db/migrations/0006_account_figure.sql
-- @brief  A website member's player figure (kit K153, DECISIONS D128).
--
-- Responsibility: add `accounts.figure`, the code the website sent with the last sign-in as the kit's
--                 `identityFrom` accepted it; null where none came or it was refused (the screens then
--                 draw the member's random figure, apps/server/src/auth/accounts.ts `figureOf`).
ALTER TABLE accounts ADD COLUMN figure text;
