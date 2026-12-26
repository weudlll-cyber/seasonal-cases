# CLAUDE.md — Seasonal Cases

Everything in this repository is English: code, comments, commits, docs, UI strings. The owner is addressed in German
by the planning chat, never by files here.

**The shared rules are the kit's HANDBOOK** (`docs/HANDBOOK.md` in the sibling folder `seasonal-kit`, D181): working principles,
the working routine for faults, nightly runs, check tiers, the played match, where a part stops shrinking, where a
check may write, kit findings, security, hygiene. This file keeps only what is Cases's own.

## Product

- [docs/CONCEPT.md](docs/CONCEPT.md) governs what the show is; cite its sections. If it is silent, do not invent a
  rule: list the question under "needs the owner's word" in the report and in [docs/HANDOVER.md](docs/HANDOVER.md).
- [docs/DECISIONS.md](docs/DECISIONS.md) holds the owner's decisions as dated facts (D1 to D180 in
  [DECISIONS-D1-D159.md](docs/DECISIONS-D1-D159.md) and [DECISIONS-D160-D180.md](docs/DECISIONS-D160-D180.md)). Never quote the owner; do not reverse one
  without a task that says so.
- Settings live in one catalogue (`packages/contracts`) with description, limits and a warning on delicate values;
  defaults change only on a task.

## The kit

`@seasonal/kit` is pinned to one tag (`package.json`, the workflows; `tools/kitPins.test.ts` holds them equal). The
version changes on the owner's word; read DELIVERY for the new tag; an adoption has no test of its own (D180). Nothing
the kit has is rebuilt here; a kit fault is reported as a finding (screen, window, branch, commit) and nothing is built
around it (D179). The kit reviews its releases in Cases: working branch **`master`**, command in
[docs/HOW-TO-CHECK.md](docs/HOW-TO-CHECK.md) ("Review pictures"). Keep this line current when the working branch changes.

## Code

- Layers `domain ← application ← apps/server`; the server decides, the client renders and never learns a case's content
  before "Open"; no `Math.random` outside tests. Lint enforces file ≤ 300 lines (tests ≤ 400), function ≤ 60,
  complexity ≤ 12, no default exports, no `any`, no `!`.
- Every source file starts with a header comment (what, what for, depends on). Search for a helper before writing one;
  no dead code in the area you touch; docs and comments change in the commit that changes the code.
- New dependencies: name each with its reason; exact versions.

## Work

- Start every task with the last nightly runs (HOW-TO-CHECK); anything red goes on the fault list.
- Fix a fault at once; if the last change caused it, rework that change. Look at history before repairing a spot.
- After a change: the unit tests of the touched files and the changed part on one screen in one window. Once at the
  end: the touched screens at the owner's three windows (1280x630@1.5, 1279x663@1.5, 390x844), every picture looked at.
  No second runs. A played match only where a change can alter what it shows (D184).
- Commands are in [docs/HOW-TO-CHECK.md](docs/HOW-TO-CHECK.md). Whatever had to be searched goes in it, same commit.
- Servers run hidden. Read `/healthz` for the build badge before measuring. Tests remove their own data and never touch
  the development database. Screenshots stay under `.local/screens/<topic>/`, never in git.
- One command per tool call; read-only commands may be chained (D185). The guard hook `.claude/hooks/command-guard.mjs`
  blocks the rest and the dangerous git commands.

## Git

Work on the branch the task names; a branch lives as long as one task and is merged to master when finished and checked
(D183). Push after every piece. Merge only when the task allows it; after a green merge delete the branch on origin and
locally. Never force-push, rebase, amend or reset; never disable a trigger, constraint or protection. The neighbour
repositories (kit, Mini Games, Bingo Royale, website, Seasonal Party) are read-only. The server changes only when the
owner runs his update.

## Records

[docs/BACKLOG.md](docs/BACKLOG.md) is the list of open work; [docs/HANDOVER.md](docs/HANDOVER.md) is the state for a new
chat; both change in the commit that finishes a piece. Settled material goes to `docs/archive/`. Reports are short:
commits, CI result, what was checked, lines before and after (code without tests, docs), open questions with a proposal.
