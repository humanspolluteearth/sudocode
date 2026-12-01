# M11: Desktop, Android and the v1 release

Ship v1 on web, desktop and Android.

Read first: `CLAUDE.md`, `docs/AUTONOMOUS.md`, `docs/TEST-PLAN.md`, `docs/DECISIONS.md`, `docs/PROGRESS.md`, and the spec files for this milestone's IDs.

## Checklist

- [x] (#175, #177, #181) `apps/desktop`: Tauri 2 shell around the web app; real files on disk; installers under 100 MB
- [x] (#178) Android: Tauri 2 mobile shell first; if it fails the size or 2 GB-RAM performance targets, write the findings and a Capacitor comparison in `docs/review/M11.md` for my decision instead of switching
- [x] (#180, #189, #190, #195-#199) `.github/workflows/release.yml`: `tauri-action` builds for Windows, macOS, Linux; Android APK build; production web deploy. The mutation check (Stryker) is DEFERRED: it was removed from `release.yml` in #199 because the job ran 2h23m with no output; it moves to its own workflow after v1
- [ ] DEFERRED past v1 (owner decision, 1 Dec; no score yet, no pass mark set; the Stryker config and `vitest.stryker.config.ts` stay in the repo): Run Stryker locally before release on `packages/core`; record the score and set the release threshold in `docs/TEST-PLAN.md` (moved from M5)
- [x] (#179) Size budgets for installers and APK enforced in CI
- [ ] `docs/RELEASE-CHECKLIST.md` (manual checks per platform)
- [x] Nightly green (runs of 30 Nov and 1 Dec); no open `bug` issues. Original: Nightly green on the latest run; all scope IDs covered; no open `bug` issues labelled high
- [x] (#9, release-please; NOT merged, owner's step) Prepare the v1.0.0 release PR via release-please but DO NOT merge it: I merge it after my review

## Out of scope

Code signing, auto-update (after v1).

## Definition of done (every milestone)

- Every checkbox above is ticked, with the PR number that did it.
- All PRs for the milestone are squash-merged with CI green, and none are left open.
- On an up-to-date `main`, `pnpm check` exits 0.
- The `test-reviewer` and `architecture-reviewer` subagents have reviewed the milestone's diff; every MUST FIX is fixed.
- `docs/review/M11.md` is written (template in `docs/review/README.md`) and `docs/PROGRESS.md` is updated.
