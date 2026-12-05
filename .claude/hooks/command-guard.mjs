/**
 * @file   .claude/hooks/command-guard.mjs
 * @brief  The project's PreToolUse hook: it blocks the commands the repository's rules forbid.
 *
 * Responsibility: read the hook's JSON from stdin and either pass (exit 0) or block (exit 2 with
 *                 one line on stderr that says what to do instead). Blocked: a Bash or PowerShell
 *                 command with `&&`, `||`, `;`, a pipe or a second command line outside quotes (a
 *                 heredoc is one command only if it is the only one); `git worktree`; a `git push`
 *                 with `--force`, `-f`, `--force-with-lease` or a `+refspec`; `git filter-branch`,
 *                 `git filter-repo`, `git replace`; the Agent (or Task) tool with
 *                 `isolation: "worktree"`; the EnterWorktree tool; a command whose quotes do not
 *                 balance (it fails closed). The text of a `$(...)` or a pair of backticks is
 *                 judged as a command line of its own (kit v0.53.0), also inside double quotes.
 *                 Everything else passes, an input that is no JSON too.
 *                 Other quoted text is never judged, so `grep "a|b" file` passes. The rules are
 *                 CLAUDE.md "Git" and DECISIONS D102; a session loads the hook at its start.
 * Depends on:     node (no dependencies); runs the same on Windows and Linux.
 */
import { readFileSync } from 'node:fs';
import process from 'node:process';

const NAMES = {
  separator: 'Run one command per tool call: split the steps into separate calls',
  lines: 'Run one command per tool call: a command has one line (a heredoc only if it is the only command)',
  quotes: 'Close every quote: the command has an unbalanced quote, so it cannot be read safely',
  worktree: 'Work in the main checkout: do not use git worktrees',
  force: 'Push without force: never force-push, never use a +refspec',
  rewrite: 'Do not rewrite history: no filter-branch, filter-repo or replace',
  isolation: 'Run the agent in the main checkout: do not use isolation "worktree"',
};

const WORD_END = new Set([' ', '\t', '\r']);
const HEREDOC_STOP = new Set([' ', '\t', '\r', '\n', ';', '|', '&', '<', '>', '(', ')']);

const at = (scan, n) => scan.cmd[scan.i + n];

// What a character starts, in the order they are tried; anything else is part of a word.
const KINDS = [
  [(scan, c) => c === scan.escape, 'escaped'],
  [(_scan, c) => c === "'" || c === '"', 'quoted'],
  [(scan, c) => c === '@' && scan.startsHereString(), 'hereString'],
  [(scan, c) => c === '$' && at(scan, 1) === '(', 'substitutionHere'],
  [(scan, c) => c === '`' && !scan.powershell, 'backtick'],
  [(scan, c) => c === '#' && scan.cur === null, 'comment'],
  [(_scan, c) => c === '\n', 'newline'],
  [(_scan, c) => WORD_END.has(c), 'space'],
  [(scan, c) => c === ';' || c === '|' || (c === '&' && at(scan, 1) === '&'), 'separator'],
  [(scan, c) => c === '<' && at(scan, 1) === '<' && at(scan, 2) !== '<', 'heredoc'],
];

/** One pass over a command line outside and inside quotes; what it found is in its fields. */
class Scanner {
  constructor(command, powershell) {
    this.cmd = command;
    this.escape = powershell ? '`' : '\\';
    this.powershell = powershell;
    this.i = 0;
    this.words = [];
    this.cur = null;
    this.lines = 0;
    this.content = false;
    this.pending = [];
    this.enforce = true;
    this.found = null;
    // The text of every `$(...)` and pair of backticks, each judged as a command line of its own.
    this.inner = [];
  }

  flag(name) {
    this.found ??= name;
  }

  add(text) {
    this.cur = (this.cur ?? '') + text;
    this.content = true;
  }

  endWord() {
    if (this.cur !== null && this.enforce) this.words.push(this.cur);
    this.cur = null;
  }

  endLine() {
    if (this.content && this.enforce) this.lines += 1;
    this.content = false;
  }

  /** Scans to the end, or, inside `$(...)`, to its closing parenthesis (true when it was found). */
  run(inSub) {
    let depth = 0;
    while (this.i < this.cmd.length && this.found !== 'quotes') {
      const c = this.cmd[this.i];
      if (inSub && c === ')' && depth === 0) {
        this.i += 1;
        return true;
      }
      if (c === '(') depth += 1;
      if (c === ')') depth -= 1;
      this.step(c);
    }
    return false;
  }

  step(c) {
    for (const [test, name] of KINDS) {
      if (test(this, c)) {
        this[name](c);
        return;
      }
    }
    this.add(c);
    this.i += 1;
  }

  space() {
    this.endWord();
    this.i += 1;
  }

  escaped() {
    const next = this.cmd[this.i + 1];
    if (next === '\n' || (next === '\r' && this.cmd[this.i + 2] === '\n')) {
      this.i += next === '\n' ? 2 : 3;
      return;
    }
    if (next !== undefined) this.add(next);
    this.i += 2;
  }

  comment() {
    while (this.i < this.cmd.length && this.cmd[this.i] !== '\n') this.i += 1;
  }

  separator(c) {
    if (this.enforce) this.flag('separator');
    this.endWord();
    const double = (c === '|' && at(this, 1) === '|') || c === '&';
    this.i += double ? 2 : 1;
  }

  /** A quoted text: its content is never judged, but a `$(...)` in double quotes is read. */
  quoted(quote) {
    this.i += 1;
    let text = '';
    while (this.i < this.cmd.length) {
      const c = this.cmd[this.i];
      if (c === quote) {
        this.i += 1;
        this.add(text);
        return;
      }
      if (quote === '"' && c === this.escape && this.i + 1 < this.cmd.length) {
        text += this.cmd[this.i + 1];
        this.i += 2;
      } else if (quote === '"' && c === '$' && this.cmd[this.i + 1] === '(') {
        this.substitution(false);
      } else if (quote === '"' && c === '`' && !this.powershell) {
        this.backtick();
      } else {
        text += c;
        this.i += 1;
      }
    }
    this.flag('quotes');
  }

  /** `$( ... )`: scanned with its own quotes and heredocs; judged only outside double quotes. */
  substitution(enforce) {
    const { enforce: outer, cur, content } = this;
    this.i += 2;
    const start = this.i;
    this.enforce = enforce && outer;
    const closed = this.run(true);
    this.inner.push(this.cmd.slice(start, closed ? this.i - 1 : this.i));
    this.enforce = outer;
    this.cur = cur;
    this.content = content;
    if (enforce) this.add('$()');
  }

  substitutionHere() {
    this.substitution(true);
  }

  /** A pair of backticks (bash): its text is a command line of its own; an open one is unbalanced. */
  backtick() {
    let j = this.i + 1;
    while (j < this.cmd.length && this.cmd[j] !== '`') j += this.cmd[j] === '\\' ? 2 : 1;
    if (j >= this.cmd.length) {
      this.flag('quotes');
      this.i = this.cmd.length;
      return;
    }
    this.inner.push(this.cmd.slice(this.i + 1, j));
    this.i = j + 1;
  }

  /** A PowerShell here-string, `@'` or `@"` and a line end: quoted up to its closing line. */
  startsHereString() {
    const quote = at(this, 1);
    if (!this.powershell || (quote !== "'" && quote !== '"')) return false;
    return /^[ \t]*\r?\n/.test(this.cmd.slice(this.i + 2));
  }

  hereString() {
    const end = this.cmd.indexOf(`\n${at(this, 1)}@`, this.i + 2);
    if (end < 0) {
      this.flag('quotes');
      this.i = this.cmd.length;
      return;
    }
    this.add('@');
    this.i = end + 3;
  }

  heredoc() {
    let j = this.i + 2;
    const strip = this.cmd[j] === '-';
    if (strip) j += 1;
    while (this.cmd[j] === ' ' || this.cmd[j] === '\t') j += 1;
    let delim = '';
    while (j < this.cmd.length && !HEREDOC_STOP.has(this.cmd[j])) {
      if (this.cmd[j] !== "'" && this.cmd[j] !== '"') delim += this.cmd[j];
      j += 1;
    }
    this.pending.push({ delim, strip });
    this.i = j;
    this.add('<<');
  }

  newline() {
    this.endWord();
    this.endLine();
    this.i += 1;
    for (const { delim, strip } of this.pending) this.skipBody(delim, strip);
    this.pending = [];
  }

  skipBody(delim, strip) {
    while (this.i < this.cmd.length) {
      let end = this.cmd.indexOf('\n', this.i);
      if (end < 0) end = this.cmd.length;
      const line = this.cmd.slice(this.i, end).replace(/\r$/, '');
      this.i = Math.min(end + 1, this.cmd.length);
      if ((strip ? line.replace(/^\t+/, '') : line) === delim) return;
    }
  }
}

/** The git command in a word list, with its subcommand and arguments, or null. */
function gitCommand(words) {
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

/** The rule a git command breaks, or null. */
function gitRule({ sub, args }) {
  if (sub === 'worktree') return 'worktree';
  if (sub === 'filter-branch' || sub === 'filter-repo' || sub === 'replace') return 'rewrite';
  if (sub === 'push' && args.some(forcing)) return 'force';
  return null;
}

/** The rule a shell command breaks, or null. */
function shellRule(command, powershell, depth = 0) {
  const scan = new Scanner(command, powershell);
  scan.run(false);
  scan.endWord();
  scan.endLine();
  if (scan.found !== null) return scan.found;
  if (scan.lines > 1) return 'lines';
  // What a substitution runs is judged by the same rules (a chain, a worktree, a force-push in it).
  for (const text of depth >= 3 ? [] : scan.inner) {
    const rule = shellRule(text, powershell, depth + 1);
    if (rule !== null) return rule;
  }
  const git = gitCommand(scan.words);
  return git === null ? null : gitRule(git);
}

/** The rule a hook call breaks, or null. */
export function ruleOf(input) {
  const tool = input?.tool_name;
  const args = input?.tool_input ?? {};
  if (tool === 'EnterWorktree') return 'worktree';
  if (tool === 'Bash' || tool === 'PowerShell') {
    return typeof args.command === 'string' ? shellRule(args.command, tool === 'PowerShell') : null;
  }
  if ((tool === 'Agent' || tool === 'Task') && args.isolation === 'worktree') return 'isolation';
  return null;
}

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return 0;
  }
  const rule = ruleOf(input);
  if (rule === null) return 0;
  process.stderr.write(`command-guard: ${NAMES[rule]}\n`);
  return 2;
}

process.exitCode = main();
