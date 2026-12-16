# The phone ceremony's "cut text" (SC-N73, 2026-12-16)

## The finding

`ceremony 480x844 16px light: cut text` on `span.cp-number` "3" {row 4} and "6" {row 7} (the latter "not visible")
and on the two `span.player-name.owner-name` "Unclaimed" of those rows; a show of 6 cases and 3 prizes nobody claimed.
Once it was `ceremony 640x844 16px light`, "Unclaimed" {row 7} alone.

GitHub `sweep.yml` (kit v0.64.0):

| Run         | Ref                    | Result               |
| ----------- | ---------------------- | -------------------- |
| 49686526872 | `ci/nightly-current`   | not listed           |
| 49692674422 | `ci/nightly-current`   | 4 findings (480x844) |
| 49708725958 | `master`, nightly      | the same 4 (480x844) |
| 49748335479 | `fix/sweep-decisions`  | not listed (green)   |
| 49752310704 | `master`, after PR #26 | 1 finding (640x844)  |

## Tries on the PC (master's code, kit v0.64.0)

The sweep's narrowed local run (`SK_SWEEP_CHECKS=probe SK_SWEEP_ONLY=ceremony`) passed once. A scratch spec (not
committed) asked the kit's probe again and again:

- 10 tries each at 480x844, 390x844 and 640x844, the ceremony loaded anew before every look: no cut text.
- The same after 3, 6, 9, 14 and 20 s of ceremony (2 tries each, 20 s once): no cut text.
- 699, 640 and 480 wide in turn, both root fonts and both themes, 3 tries: no cut text.
- As the sweep does it (clock installed, paused, resumed; every size of the sweep in one walk, no reload): **the 4
  findings at 480x844 showed once**; a second such walk passed.
- Read directly after 3 s of rest at every size of that walk, and at 480 wide after a change of the root font from 32
  to 16 px: every case lies inside `.arena`.

## Cause

Not found. It shows only in a walk through many sizes without a reload. Whether the game's plan or the kit's probe
timing is at fault is not decided, so nothing was changed (BACKLOG 153).
