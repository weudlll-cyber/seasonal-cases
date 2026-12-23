# Changelog

What changed, by release. Older releases: [docs/archive/CHANGELOG-1.3.md](docs/archive/CHANGELOG-1.3.md) (1.3.0, SC-N67),
[docs/archive/CHANGELOG-1.2.md](docs/archive/CHANGELOG-1.2.md).

## Unreleased on `master` (SC-N87, D181 to D188)

- **Smaller:** the working rules are the kit's HANDBOOK with a short CLAUDE.md; settled documents moved to
  `docs/archive/`; knip findings cleared; `screens.css` split; `pnpm sheets` (contact sheets) removed.
- **Start page** says "Loading…" while the current show is asked; the account delete form opens with its final fields.
- **Command guard:** read-only chains, pipes and second lines pass (D185).
- **Kit v0.67.0** (K218): "More below" is an overlay and a list shows whole rows with a half row under the sign (D188);
  the game's calls lose `game`, `afterFonts` and `wholeRows`; the registration board declares `useLeastRows(2)`. At
  1280x630 the player's registration board is 14 px taller than before and that page scrolls 5 px (a second "More below"
  over the prize legend): a question for the owner.
- **Kit v0.66.11** (pins only).

## Unreleased on `master` (D171)

- **Nightly runs check the current state:** the kit pins of `ci.yml` and `play.yml` equal the package pin and a test holds every
  workflow pin equal to the package pin; Renovate moves them together in one "seasonal kit" PR. New nightly runs: the
  layout sweep, every CI job (with the dependency audit and the secret scan) and the kit's static analysis.
- **No image pulls from Docker Hub** (D175): same tags and digests from `mirror.gcr.io` (Postgres, Node, ShellCheck,
  lychee) and `ghcr.io` (Mailpit), in the workflows and the dev compose file. The server keeps Docker Hub by default:
  the Dockerfile and `ops/compose.yml` take the registry from a variable, and CI's image job passes the mirror.
- **Journey 1 waits for its states:** the case's flight and the ceremony's last winner are waited for, not timed (the
  two failed on a slow WebKit runner).
