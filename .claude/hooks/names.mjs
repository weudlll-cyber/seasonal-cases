/**
 * @file   .claude/hooks/names.mjs
 * @brief  The one line the command guard (./command-guard.mjs) says for each rule it blocks.
 *
 * Responsibility: say what to do instead, in one line per rule (CLAUDE.md "Git", D102, D185).
 * Depends on:     nothing
 */
export const NAMES = {
  separator:
    'Run one command per tool call: split the steps into separate calls (only read-only commands may be chained)',
  lines: 'Run one command per tool call: a command has one line (a heredoc only if it is the only command)',
  quotes: 'Close every quote: the command has an unbalanced quote, so it cannot be read safely',
  worktree: 'Work in the main checkout: do not use git worktrees',
  force: 'Push without force: never force-push, never use a +refspec',
  rewrite: 'Do not rewrite history: no filter-branch, filter-repo or replace',
  isolation: 'Run the agent in the main checkout: do not use isolation "worktree"',
};
