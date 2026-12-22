/**
 * @file   .claude/hooks/gitRules.mjs
 * @brief  The git rules of the project's command guard (./command-guard.mjs).
 *
 * Responsibility: find the git command in a word list and say which rule it breaks: `git worktree`;
 *                 `git filter-branch`, `git filter-repo`, `git replace`; a `git push` with `--force`, `-f`,
 *                 `--force-with-lease` or a `+refspec`. CLAUDE.md "Git" and DECISIONS D102.
 * Depends on:     nothing
 */

/** The git command in a word list, with its subcommand and arguments, or null. */
export function gitCommand(words) {
  let i = 0;
  while (i < words.length && (words[i] === '&' || /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i]))) i += 1;
  if (words[i] === undefined || !/(^|[\\/])git(\.exe)?$/.test(words[i])) return null;
  i += 1;
  while (i < words.length && words[i].startsWith('-')) {
    i += ['-C', '-c', '--git-dir', '--work-tree', '--namespace'].includes(words[i]) ? 2 : 1;
  }
  return { sub: words[i], args: words.slice(i + 1) };
}

const forcing = (arg) =>
  arg.startsWith('--force') || /^-[A-Za-z]*f[A-Za-z]*$/.test(arg) || arg.startsWith('+') || arg.includes(':+');

/** The rule any command of a word-list array breaks, or null. */
export function gitRuleOf(segments) {
  for (const words of segments) {
    const git = gitCommand(words);
    const rule = git === null ? null : gitRule(git);
    if (rule !== null) return rule;
  }
  return null;
}

/** The rule a git command breaks, or null. */
function gitRule({ sub, args }) {
  if (sub === 'worktree') return 'worktree';
  if (sub === 'filter-branch' || sub === 'filter-repo' || sub === 'replace') return 'rewrite';
  if (sub === 'push' && args.some(forcing)) return 'force';
  return null;
}
