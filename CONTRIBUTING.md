# Contributing

Everything in this repository is English: code, comments, commit messages and docs. The rules for Claude Code are in
[CLAUDE.md](CLAUDE.md); they apply to human contributors too. Commands are in
[docs/HOW-TO-CHECK.md](docs/HOW-TO-CHECK.md).

## Setup

Node 22 or newer (see `.nvmrc`), pnpm (`corepack enable`), and Docker for the pre-commit secret scan.

```sh
pnpm install   # also installs the git hooks (lefthook)
pnpm verify    # format check, lint, typecheck, tests
```

## Branching and commits

- `master` is protected: every change is a pull request with the required checks `verify`, `security`, `docs` and
  `e2e` green; no force push, no deletion, admins included. One topic, one branch, merged once and deleted.
- Push after every finished piece. Never rewrite published history.
- [Conventional Commits](https://www.conventionalcommits.org/): `feat(stage): …`, `fix(seal): …`, `docs: …`.
  Code, header comments and docs change in the same commit.
- The pre-commit hook formats the staged files with Prettier and scans them with gitleaks (Docker).

[.claude/settings.json](.claude/settings.json) holds the permissions of this project's Claude Code session; it
changes only when a task names the change. `.claude/settings.local.json` is never committed.
