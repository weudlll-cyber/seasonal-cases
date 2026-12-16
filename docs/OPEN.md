# Open

A short page over [BACKLOG.md](BACKLOG.md), which is the authoritative list.

- **Now:** version `1.3.0` on master with kit v0.64.0 (this branch: v0.64.2; PR #8 merged 2026-12-15, D161). SC-N66 fixed the known
  faults at the owner's three windows; what is left there waits for the owner's word (HANDOVER "Needs the
  owner's word") or lies in the kit. The releases between `1.1.0` and here are in
  [CHANGELOG.md](../CHANGELOG.md). The first show on a server is next after it (docs/RELEASING.md).
  Built: website mode, the docked chat, PostgreSQL, standalone accounts with 2FA, roles, ranks,
  lobby, "My matches", the settings catalogue, the chronicle (BACKLOG 1, 2, 3, 5, 6, 8, 9, 17, 18,
  21, 28, closed).
- **SC-N67 (branch `fix/sc-n67`, not merged):** the owner's answers of 2026-12-15 are built (D162 to D166: equal result cells,
  "Loading…", the guest's sign-in box whole) and SC-N68 closes the glide's stand-still (BACKLOG 137: the stage's
  flight trail made the kit shrink the screen) and the front case over case 18 (138, D167); D168: no card beside the
  board for a guest. SC-N69 closes the back glide's stutter (146), the floating lid (147) and the upside-down case (148); D169 and D170
  close 143 and 144. SC-N71 adopts kit v0.64.2 and closes 139, 140 (the game bar), 142 and 149. Open: three kit measurements (145, 150, 151) and Renovate's Node 26 and TypeScript 7 (141).
- **The website's side:** the slug `cases` on the website (BACKLOG 27).
- **The owner's word:** viewer participation beyond the applause (BACKLOG 10); `e2e` is a
  required check since 2026-11-22 (BACKLOG 22, closed); the security review's questions are decided and built (BACKLOG 29, 30, 37, closed). Decided 2026-11-22: the gem, the logo
  per theme, the phone menu and the website-mode rank (BACKLOG 12, 38, 39, 4, closed).
- **Sign-in's brake:** per account and address (D55, BACKLOG 54, closed).
- **Show polish:** the applause button is built (D39); tips and next-case suggestions wait
  (BACKLOG 10); sound is built (BACKLOG 7, closed).
- **Release:** the installer is built (BACKLOG 11, closed); it installs the Docker stack, and `scases` runs it (D83); a
  first run on a real VPS (BACKLOG 34). The open-rounds listing
  and the member summary are built (BACKLOG 25, 26, closed); the website wires the card's origin
  (BACKLOG 33).
- **Kit:** v0.64.0 (current; SC-N42, the route's ten identity headers K154 adopted, D129; SC-N41, the player figure K153; the test rounds of v0.50.0 are not built, planned as the next task, BACKLOG 93) on master (D56, D79, D86, D89, D93, D94, D96, D97, D161). One piece is pending:
  `packages/ui/src/pending/useLeastRows.ts` (BACKLOG 126); the load check comes before production (D79, BACKLOG 64).
- **The kit's handbook (v0.17.0), read against the game on 2026-11-24:** the owner's hand is needed for
  the GitHub settings (59, RELEASING.md); the steps before production (64, waits for the VPS; coverage (63) is decided: no target, D64). Replaced without a visible change: the season
  colours as the kit's tokens, an opened case's hidden name as `sk-visually-hidden`, the arena
  tones as own tokens.
- **The way to production** waits behind Bingo Royale (D92; BACKLOG 64, 86).
- **Browsers:** all six projects passed all six journeys on `kit/v0.17-adoption` (the five nightly
  ones proven on 2026-11-25, run 45702753156); master has the Mailpit service since the merge of
  2026-12-02, and its nightly run of 2026-12-03 was green (BACKLOG 74 closed).
- **The sweep:** the stage scrolls at a large root font (D98, BACKLOG 87 closed); the game's text
  sizes are the kit's scaled tokens since SC-N19 (D100, BACKLOG 88 closed); kit v0.49.2 fixed the
  result's headline and reveal (BACKLOG 90 and 91 closed): the sweep has no finding and no named
  allowance left but the confetti (D30). Kit v0.50.1 (K138 amended) measures the result's first three
  placings by their real height; the game names no size for it any more. Kit v0.52.1 made the result's first part
  follow its scroll box: the sweep of SC-N24 has no finding (BACKLOG 92 closed). By hand, `gh workflow run sweep.yml -f checks=<kind>`
  narrows a re-check.
