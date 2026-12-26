# Seasonal Cases

A moderated community live show for the Seasonal Entertainment community. Players register for a
show and each picks a numbered case; the server seals an artifact into every case and publishes a
commitment, and a moderator then opens the cases one at a time: a click brings a case to the
front, then Open, Owner and Back to stage, while the prize plaques show which prizes are still hidden
and which are taken, until the prizes and their owners are found. There is no banker, no
deal and no decision a player makes during the show; nothing of monetary value is won in the game.

**Two modes.** Embedded (`SC_MODE=website`), the show runs inside the Seasonal Entertainment
website under `/games/cases/`, with the website's sign-in and its chat docked under the stage;
standalone (`SC_MODE=local`, the default), it runs on its own domain with its own accounts and
manually assigned ranks. In development the local mode also has a development sign-in (name, role
and rank, no password) for the Quick Test; it exists only with `NODE_ENV=development` and
`SC_DEV=1` (`apps/server/dev.env`).

**Status:** the version is in `package.json`, the tags are in [docs/TAGS.md](docs/TAGS.md); the first show on a server
is next ([docs/CONCEPT.md](docs/CONCEPT.md) §12, [CHANGELOG.md](CHANGELOG.md), [docs/RELEASING.md](docs/RELEASING.md)).

## Run it locally

Node 22 or newer and the pnpm of `package.json` (`corepack enable`).

```sh
pnpm install
pnpm dev       # server on 127.0.0.1:3970, client on 0.0.0.0:5470
```

Open http://localhost:5470 (the game, and `/admin` for the admin area). The client listens
on every interface, so a phone on the same network reaches it at `http://<PC's IPv4>:5470`.

Ports of the development client, the server and the browser tests: [docs/HOW-TO-CHECK.md](docs/HOW-TO-CHECK.md).

## Install on a server

The game runs on a server in Docker only (the game and PostgreSQL, `ops/compose.yml`). On a Debian
or Ubuntu server with Docker, from a clone of this repository:

```sh
sudo ./ops/install.sh               # asks once, remembers
sudo scases update <tag>             # later: back up, switch; then: scases confirm or rollback
```

Step by step, standalone or under the website, with backup, restore and uninstall:
[docs/operator-guide.md](docs/operator-guide.md).

Every setting is in [docs/CONFIG.md](docs/CONFIG.md).

## Accounts and admins (local mode)

Players create their own accounts on the start page. Admins come from the command line: on a
server `sudo scases admin …`, in development `pnpm dev:sc …` (it reads
`apps/server/dev.env`):

```sh
pnpm dev:sc admin promote <name>     # the account becomes an admin; its sessions end
pnpm dev:sc admin reset-2fa <name>   # removes its second factor and recovery codes; sessions end
```

An admin sets up two-factor sign-in in the admin area before the accounts and settings open,
again after a `reset-2fa`. Names are compared without case, accents, width or spaces, so
`Olga` and `ÓLGA` cannot both exist.

## Website mode and the local preview

Website mode needs the settings of [docs/CONFIG.md](docs/CONFIG.md) ("Website mode"); the server refuses to start
without them. The website side (its docs/GAME-INTEGRATION.md §6) has to know the slug `cases`. In development the
client starts the kit's stand-in website on 5380 for the docked chat and the call place; when the real website's
development server runs, approve `http://localhost:5470` once under its Admin → Embedding. The local website-mode
preview (three processes and a database of its own) is in [docs/HOW-TO-CHECK.md](docs/HOW-TO-CHECK.md).

## Docs

- [docs/CONCEPT.md](docs/CONCEPT.md): what the show is and does (the source of truth).
- [docs/DECISIONS.md](docs/DECISIONS.md): the decisions, as dated facts (D1 to D180 in
  [docs/DECISIONS-D1-D159.md](docs/DECISIONS-D1-D159.md) and [docs/DECISIONS-D160-D180.md](docs/DECISIONS-D160-D180.md)).
- [docs/BACKLOG.md](docs/BACKLOG.md): what is open (closed items and older documents: docs/archive/).
- [docs/HANDOVER.md](docs/HANDOVER.md): where things stand.
- [docs/CONFIG.md](docs/CONFIG.md), [docs/operator-guide.md](docs/operator-guide.md) and
  [docs/RELEASING.md](docs/RELEASING.md): settings, running a server, releasing.
- [docs/archive/security-pass.md](docs/archive/security-pass.md): the independent security reviews.
- [CONTRIBUTING.md](CONTRIBUTING.md) and [CLAUDE.md](CLAUDE.md): how work is done here.

## License

Copyright (C) 2026 weudlll-cyber. Licensed under the GNU Affero General Public License v3.0 or
later ([LICENSE](LICENSE)). The font, the logo and the season icons belong to the Seasonal Tokens
project and are not covered by this licence.
