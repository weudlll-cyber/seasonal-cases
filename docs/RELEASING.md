# Releasing

How a release goes from the branch to a server. A release and its tag wait for the owner's word;
an ordinary merge goes after green CI and the planner's review of the diff (D207).

## 1. Ready

- `pnpm verify` green, the journeys green in Chromium (`pnpm e2e --project=chromium`), CI green
  on the branch's last commit (`gh run list --branch <branch>`).
- [CHANGELOG.md](../CHANGELOG.md) names the release; every `package.json` carries its version
  (they are bumped together by hand). Tags are cut only on the owner's word; [TAGS.md](TAGS.md) lists them.
- [security-pass.md](archive/security-pass.md) has no open confirmed finding.

## 2. Merge (a release's merge with the owner's word; an ordinary merge after green CI and review, D207)

```sh
gh pr create --base master --head <branch> --title "<release>" --body-file <notes>
gh pr merge <number> --merge          # no squash, no rebase: the history stays
gh run list --branch master           # the merge commit's CI, reported
```

## 3. Tag (with the owner's word)

An annotated tag on the merge commit. Its commit exists only after the merge, so it is
registered in [TAGS.md](TAGS.md) afterwards, through a small pull request of its own (branch
`docs/tag-<tag>`), merged once its checks are green:

```sh
git switch master
git pull --ff-only
git tag -a v1.0.0 -m "Seasonal Cases 1.0.0" <merge commit>
git push origin v1.0.0
git switch -c docs/tag-v1.0.0          # TAGS.md gets the tag's row; then a PR as in step 2
```

After green CI on master the merged branch is deleted on origin (`git push origin --delete
<branch>`, proven by `git ls-remote`) and locally; what should remain as evidence stays as the
tag.

## 4. Update a server

On the server, in the clone the installer runs from ([operator-guide.md](operator-guide.md)):

```sh
sudo scases update v1.0.0     # build, back up, switch; the migration service runs first
sudo scases confirm           # it works; or: sudo scases rollback
curl http://127.0.0.1:3970/healthz               # {"status":"ok",…,"version":"1.0.0",…}
```

In website mode the health path is `/games/cases/healthz`.

## Repository settings

The kit handbook's list and the commands: [archive/repository-settings.md](archive/repository-settings.md).
