# Decisions

The decisions that govern Seasonal Cases, as dated facts. Only the owner makes them; a change to
one is a new dated entry here, in the same commit as the work it governs ([CLAUDE.md](../CLAUDE.md)).
Proposals are listed in [CONCEPT.md](CONCEPT.md) §14 and in [HANDOVER.md](HANDOVER.md) until the
Settled decisions D1 to D159 are in [archive/DECISIONS-D1-D159.md](archive/DECISIONS-D1-D159.md), D160 to D180 in
[archive/DECISIONS-D160-D180.md](archive/DECISIONS-D160-D180.md); they still govern.

## 2026-12-22, task SC-N87: fewer rules, smaller project

- **D181 — The kit HANDBOOK is the one shared rule page (owner, 2026-12-22).** Only rules that apply to all projects
  and make sense stay. Cases keeps a pointer to the HANDBOOK and only its own rules in `CLAUDE.md`; the copies of the
  HANDBOOK's rule sections are removed from Cases. Supersedes D132's sheet-per-project in part: `docs/HOW-TO-CHECK.md`
  holds commands only.
- **D182 — Every project gets smaller (owner, 2026-12-22).** Code (without tests) and documents are counted before and
  after a task; Cases ends each night smaller in both. Settled material goes to `docs/archive/`; the live documents
  are `CONCEPT`, `DECISIONS`, `BACKLOG`, `HANDOVER`, `HOW-TO-CHECK`, `RELEASING`, `CONFIG`, `operator-guide`.
- **D183 — All working states live on master (owner, 2026-12-22).** Every working state is merged to master now and
  regularly. A branch lives as long as one task and is merged when it is finished and checked, then deleted. The
  server changes only when the owner runs his update. The owner tests master. Supersedes the long-lived branch that
  the owner tested (SC-N67); the working branch for the kit's review pictures is `master`.
- **D184 — A played match only where it can matter (owner, 2026-12-22).** A played match is needed only where the
  change can have altered what the match shows.
- **D185 — Read-only commands may be chained (owner, 2026-12-22).** A chain, a pipe or a second line passes the
  command guard when every command in it only reads (git status, log, diff, show, grep and similar, ls, cat, rg, wc).
  Anything that changes state stays blocked: one command per call (D102 otherwise unchanged).
  `.claude/hooks/readRules.mjs`, tested in `tools/command-guard.test.ts`.
- **D186 — One decisions file (owner, 2026-12-22).** Decisions stay in `docs/DECISIONS.md`; settled ones move to
  `docs/archive/` (D1 to D180 now). `CLAUDE.md` says where. `docs/OPEN.md` is gone: `docs/BACKLOG.md` is the list
  and `docs/HANDOVER.md` the state.
- **D187 — Cases stays installable standalone with its own accounts (owner, 2026-12-22).** A standalone server keeps
  its accounts (password, 2FA, recovery). They are locked only where Cases runs embedded in the website, where only
  the website's login is reachable (`apps/server/src/websiteRoutes.test.ts`). The development sign-in exists only in
  a development build (D63).
- **D188 — Lists show whole rows (owner, 2026-12-22, with kit v0.67.0).** A list's minimum rows show whole; a half
  row under "More below" is allowed; headings are never cut.
