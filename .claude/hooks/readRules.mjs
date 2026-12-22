/**
 * @file   .claude/hooks/readRules.mjs
 * @brief  Which commands only read, for the project's command guard (./command-guard.mjs).
 *
 * Responsibility: a chain, a pipe or a second line is allowed when every command in it only reads
 *                 (DECISIONS D185). A command reads when it is a known reader, has no redirection
 *                 and no output option; a git command reads when its subcommand is a read one; a gh
 *                 command reads when it lists or views. Anything else changes state or is unknown,
 *                 so a chain with it stays blocked.
 * Depends on:     ./gitRules.mjs (the git command in a word list)
 */
import { gitCommand } from './gitRules.mjs';

const READ_COMMANDS = new Set([
  'ls', 'cat', 'rg', 'grep', 'wc', 'head', 'tail', 'sort', 'uniq', 'cut', 'tr', 'echo', 'pwd', 'cd', 'diff',
  'stat', 'file', 'which', 'date', 'basename', 'dirname', 'tree', 'true',
]);
const READ_GIT = new Set([
  'status', 'log', 'diff', 'show', 'grep', 'ls-files', 'ls-remote', 'rev-parse', 'blame', 'describe', 'shortlog',
]);
const READ_GH = new Set(['list', 'view', 'status', 'diff', 'checks']);

/** The rule a chain, a pipe or a second line breaks: it passes only when every command only reads. */
export function chainRule({ segments, chained, lines }) {
  if (!chained && lines <= 1) return null;
  if (segments.every(readsOnly)) return null;
  return chained ? 'separator' : 'lines';
}

/** Whether one command of a chain only reads: a known reader, no redirection, no output option. */
export function readsOnly(words) {
  if (words.some((w) => w.includes('>') || w === '-o' || w.startsWith('--output'))) return false;
  const git = gitCommand(words);
  if (git !== null) return READ_GIT.has(git.sub);
  const name = words[0].split(/[\\/]/).pop();
  if (name === 'gh') return ['run', 'pr', 'issue'].includes(words[1]) && READ_GH.has(words[2]);
  return READ_COMMANDS.has(name);
}
