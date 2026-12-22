/**
 * @file   tools/command-guard.test.ts
 * @brief  Tests the project's PreToolUse hook `.claude/hooks/command-guard.mjs` (DECISIONS D102).
 *
 * Responsibility: run the hook as a child process with the hook's JSON on stdin, as Claude Code
 *                 does, and check its exit code and its one line on stderr: a single command, quoted
 *                 `|`, `;` and `&&` and a lone heredoc pass, and so does a chain, a pipe or a second
 *                 line of read-only commands (D185); each other separator, a second line, a git
 *                 worktree, a forced push, a history rewrite, a worktree-isolated agent and an
 *                 unbalanced quote are blocked.
 * Depends on:     vitest, node:child_process, node:url, ../.claude/hooks/command-guard.mjs
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const HOOK = fileURLToPath(new URL('../.claude/hooks/command-guard.mjs', import.meta.url));

interface Verdict {
  readonly code: number | null;
  readonly stderr: string;
}

/** The hook's answer for one raw stdin text. */
function runRaw(stdin: string): Verdict {
  const run = spawnSync(process.execPath, [HOOK], { input: stdin, encoding: 'utf8' });
  return { code: run.status, stderr: run.stderr };
}

const tool = (name: string, input: Record<string, unknown>): Verdict =>
  runRaw(JSON.stringify({ tool_name: name, tool_input: input }));
const bash = (command: string): Verdict => tool('Bash', { command });
const powershell = (command: string): Verdict => tool('PowerShell', { command });

/** A blocked command: exit 2 and one line that says what to do. */
function expectBlocked(verdict: Verdict, says: RegExp): void {
  expect(verdict.code).toBe(2);
  expect(verdict.stderr.trim().split('\n')).toHaveLength(1);
  expect(verdict.stderr).toMatch(says);
}

const expectPassed = (verdict: Verdict): void => {
  expect(verdict).toEqual({ code: 0, stderr: '' });
};

describe('what passes', () => {
  it.each([
    'git status',
    'pnpm exec vitest run tools --reporter=dot',
    'grep "a|b" file',
    "grep 'a;b && c || d' file",
    'git commit -m "fix: a; b && c | d"',
    'node -e "console.log(1); console.log(2)"',
    'find . -name "*.md" -exec echo {} \\;',
    'pnpm test 2>&1',
    'echo one \\\n  two',
    'echo "line one\nline two"',
    'git push origin chore/command-guard',
    'git push -u origin chore/command-guard',
    'git push origin --delete old-branch',
    'git -C . log --oneline -3',
    'echo # a comment; with && separators',
    'git log\n',
  ])('passes %j', (command) => {
    expectPassed(bash(command));
  });

  it('passes a single heredoc, alone and inside a quoted substitution', () => {
    expectPassed(bash("cat <<'EOF' > note.txt\nsemi; pipe | and && inside\nEOF"));
    expectPassed(bash('git commit -m "$(cat <<\'EOF\'\nfix "quoted"; a | b\n\nEOF\n)"'));
  });

  it('passes the same single commands in PowerShell, and a here-string', () => {
    expectPassed(powershell('Get-ChildItem -Recurse'));
    expectPassed(powershell('Write-Output "a;b|c"'));
    expectPassed(powershell("$text = @'\nit's a; b | c\n'@"));
  });

  it('passes the other tools, and an agent without worktree isolation', () => {
    expectPassed(tool('Read', { file_path: 'a;b|c' }));
    expectPassed(tool('Agent', { prompt: 'look', isolation: 'remote' }));
    expectPassed(tool('Task', { prompt: 'look' }));
  });

  it('passes an input that is no JSON, and a Bash call without a command', () => {
    expectPassed(runRaw('not json'));
    expectPassed(tool('Bash', {}));
  });
});

describe('one command per call', () => {
  it.each([
    ['a && b', /one command per tool call/],
    ['a || b', /one command per tool call/],
    ['a ; b', /one command per tool call/],
    ['a;b', /one command per tool call/],
    ['a | b', /one command per tool call/],
    ['a "x" && b', /one command per tool call/],
    ['echo $(a; b)', /one command per tool call/],
    ['a\nb', /one command per tool call/],
    ['a\n\nb', /one command per tool call/],
    ['git status && git commit -m x', /one command per tool call/],
    ['git log | tee out.txt', /one command per tool call/],
    ['ls && rm -rf build', /one command per tool call/],
    ['cat a > b && ls', /one command per tool call/],
    ["cat <<'EOF'\nbody\nEOF\npnpm test", /one command per tool call/],
  ])('blocks %j', (command, says) => {
    expectBlocked(bash(command), says);
  });

  // D185: a chain, a pipe or a second line is fine when every command in it only reads.
  it.each([
    'git log | head',
    'git status && git log --oneline -3',
    'git diff --stat; git show HEAD',
    'ls docs | wc -l',
    'rg "a" src | head -5',
    'cat a.txt\nls',
    "cat <<'EOF'\nbody\nEOF\nls",
    'cd apps && git grep -n foo',
    'gh run list --limit 3 | head',
    'gh pr view 24 && gh pr list',
  ])('passes the read-only chain %j', (command) => {
    expectPassed(bash(command));
  });

  it('still judges the git rules and a chain that sorts to a file', () => {
    expectBlocked(bash('git log | sort -o out.txt'), /one command per tool call/);
    expectBlocked(bash('git push --force origin x'), /without force/);
  });

  it('blocks the same in PowerShell', () => {
    expectBlocked(powershell('Get-Date; Get-Date'), /one command per tool call/);
    expectBlocked(powershell('Get-Date | Out-Null'), /one command per tool call/);
    expectBlocked(powershell('Get-Date\nGet-Date'), /one command per tool call/);
  });
});

describe('unbalanced quotes', () => {
  it.each(['echo "open', "echo 'open", 'echo "a" "b', 'echo "$(echo "x)"'])(
    'blocks %j and says why',
    (command) => {
      expectBlocked(bash(command), /unbalanced quote/);
    },
  );

  it('blocks an unclosed PowerShell here-string', () => {
    expectBlocked(powershell("$t = @'\nnever closed"), /unbalanced quote/);
  });
});

describe('git', () => {
  it.each([
    'git worktree add ../x',
    'git worktree list',
    'git -C . worktree prune',
    'git.exe worktree add x',
  ])('blocks %j', (command) => {
    expectBlocked(bash(command), /worktrees/);
  });

  it.each([
    'git push --force',
    'git push origin main --force',
    'git push -f',
    'git push origin -f main',
    'git push --force-with-lease origin main',
    'git push --force-with-lease=main origin main',
    'git push origin +main',
    'git push origin HEAD:+main',
    'git push -uf origin main',
    'FOO=1 git push -f',
  ])('blocks the forced push %j', (command) => {
    expectBlocked(bash(command), /force/);
  });

  it.each(['git filter-branch --all', 'git filter-repo --path x', 'git replace a b'])(
    'blocks the rewrite %j',
    (command) => {
      expectBlocked(bash(command), /rewrite history/);
    },
  );

  it('does not read a quoted argument as a subcommand', () => {
    expectPassed(bash('git commit -m "git worktree add; git push -f"'));
    expectPassed(bash('echo git worktree add'));
  });
});

describe('a substitution is a command line of its own (kit v0.53.0)', () => {
  it.each([
    'echo "$(a; b)"',
    'echo "$(git worktree add x)"',
    'echo $(git push -f)',
    'echo `a && b`',
    'echo "`git worktree list`"',
    'echo "$(echo "$(a | b)")"',
  ])('blocks %j', (command) => {
    expect(bash(command).code).toBe(2);
  });

  it('passes a substitution of one plain command, and backticks inside single quotes', () => {
    expectPassed(bash('echo "$(git status)"'));
    expectPassed(bash('echo `date`'));
    expectPassed(bash("echo '`a; b`'"));
  });

  it('blocks an open backtick as an unbalanced quote', () => {
    expectBlocked(bash('echo "`open"'), /unbalanced quote/);
  });

  it('blocks the EnterWorktree tool', () => {
    expectBlocked(tool('EnterWorktree', { name: 'x' }), /worktrees/);
  });
});

describe('the agent tools', () => {
  it.each(['Agent', 'Task'])('blocks %s with isolation "worktree"', (name) => {
    expectBlocked(tool(name, { prompt: 'x', isolation: 'worktree' }), /isolation/);
  });
});
