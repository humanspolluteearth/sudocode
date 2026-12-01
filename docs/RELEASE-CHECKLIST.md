# Release checklist

Tick every box before you publish a release. Builds are unsigned for v1 (code signing and auto-update are out of scope),
so Windows and macOS show a "unknown publisher" warning; that is expected.

## Before you start

- [ ] `main` is green: CI, `platforms` (desktop and Android) and CodeQL all pass on the latest commit.
- [ ] `pnpm check` exits 0 on an up-to-date `main`.
- [ ] `docs/review/QUESTIONS.md` has no open question that could teach a student a wrong rule.
- [ ] The release-please token exists (a personal token in the repository secrets), so the `v*` tag starts `release.yml`.
- [ ] (Deferred past v1, may stay unticked) The Stryker score and pass mark in `docs/TEST-PLAN.md` (mutation testing moves to its own workflow after v1).
- [ ] `Cargo.lock` from the `platforms` artifact is committed (the Rust crates are then pinned).

## Web

- [ ] Merge the release-please release PR (a human decision; Claude never does this).
- [ ] The `release` run's web deploy is green and https://sudocode.learnc.xyz loads the new version.
- [ ] The page works offline after one visit (turn the network off and reload).
- [ ] The web size budget passes (`node scripts/size-budget.ts` after `pnpm build`).
- [ ] An Edexcel program, a Cambridge program and a Python program each run and print the right output.

## Desktop

- [ ] The draft release has an installer for Windows, macOS and Linux.
- [ ] Each installer is under the size budget in `scripts/size-budget.json` and under 100 MB.
- [ ] Install and start the app on at least one real computer; the window opens and the editor loads.
- [ ] Shrink the window to its minimum size: nothing is cut off and the editor stays usable.
- [ ] File > Open reads a text file; File > Save writes it; the Edit menu copies and pastes in the editor.
- [ ] Tab reaches every control, and the focus ring is visible on each.

## Android

- [ ] The draft release has `sudocode.apk`, under the APK budget in `scripts/size-budget.json`.
- [ ] Install the APK on a real Android phone (allow installs from this source) and open it.
- [ ] Check a phone-width and a tablet-width screen: nothing overflows sideways.
- [ ] Every button is easy to hit with a finger (at least 40 px).
- [ ] Open and save a file with the phone's file picker.
- [ ] Note the phone model and Android version in the release notes.

## Publish

- [ ] Read the draft release notes (they come from the Conventional Commit titles) and fix any that mislead a student.
- [ ] Publish the draft release.
- [ ] Tell the teachers that the downloads are unsigned and what warning to expect.
