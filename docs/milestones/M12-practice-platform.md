# M12: Practice platform (challenges, grading, roadmap)

Build the Practice feature end to end with a small seed set of challenges, so M13 only adds content.

Read first: `CLAUDE.md`, `docs/AUTONOMOUS.md`, `docs/PLAYBOOK.md` (if present), `docs/practice/ROADMAPS.md`, `docs/language-spec/practice.md`, `docs/review/QUESTIONS.md` (Q61-Q68), `docs/PRODUCT.md`, `docs/TEST-PLAN.md`.

Start only when M11 is merged and `main` is green. All Practice decisions are answered (Q61-Q72, 1 Dec 2026); the PRC- rows are DECIDED.

## Checklist

- [ ] Add each PRC- ID to `packages/core/tests/scope.json` in the PR that builds it
- [ ] Cambridge O Level dialect (Q62): `docs/language-spec/cie-olevel.md` (CIO- rows from the 2210/0478 pseudocode section: `SUBSTRING`, `ROUND`, `RANDOM()`, `LCASE`/`UCASE` on strings, `DIV()`/`MOD()` function forms, and every other difference from 9618), then the profile in the Cambridge front end, a language picker entry and a file extension; golden tests per row
- [ ] `packages/practice` (no DOM, no React): challenge and track types, the JSON schema (PRC-04), a loader that lazy-loads one track's content, and the grader (PRC-10 to PRC-19) on top of the existing headless runner
- [ ] Content checks in CI (PRC-20 to PRC-24): a `practice-content` job that validates every challenge, runs every reference solution against its tests in every tagged language, checks starters of Fix and Complete kinds fail, and generates Python expected output with CPython 3.12 (never hand-written). Ask me before making it a required check
- [ ] Progress store (PRC-30, PRC-31): IndexedDB on web, the app data folder on desktop and Android; export and import of `.sudocode-progress.json`; nothing leaves the device
- [ ] UI, challenge list (PRC-40, PRC-41): entry point in the menu bar, compact menu and phone bottom tab; filters and search; status ticks
- [ ] UI, challenge view (PRC-42, PRC-14, PRC-16, PRC-17, PRC-44): statement panel, Run (samples) and Submit (all), per-test results, exam mark score, the key-idea note after a pass (no model answers), Predict input, hints revealed one at a time, the "solve on paper first" reminder once per session
- [ ] UI, roadmap view (PRC-43): curriculum and language picker with exam names (PRC-50), phases, units, per-unit progress, "Next challenge"
- [ ] Phone and tablet: Problem / Code / Results tabs on phone, statement drawer on tablet; touch targets at least 40 px; screenshot baselines at 1440, 834 and 390 px; axe clean; keyboard-only walkthrough test
- [ ] Seed content: 3 challenges per unit for U01-U05 in every track's languages (about 15 challenges) plus 2 exam-style ones, all passing the content checks; the three roadmaps wired with these seeds
- [ ] Size (PRC-33): report the gzipped size of the practice chunk and one track's content; add a budget line; do not raise the main budget without asking me
- [ ] Docs: `docs/FEATURES.md`, `docs/USER-GUIDE.md` (a Practice section with screenshots), `README.md` feature list, `docs/ROADMAP.md` (move Practice from "Coming next" when done); `docs/practice/AUTHORING.md` explaining how to write a challenge, for M13 and for contributors

## Out of scope

Accounts, leaderboards, sharing, teacher dashboards, AI hints, timed contests, the full content set (M13).

## Definition of done (every milestone)

- Every checkbox above is ticked, with the PR that did it.
- All PRs for the milestone are squash-merged with CI green, and none are left open.
- On an up-to-date `main`, `pnpm check` exits 0.
- The `test-reviewer` and `architecture-reviewer` subagents have reviewed the milestone's diff; every MUST FIX is fixed.
- `docs/review/M12.md` is written (template in `docs/review/README.md`) and `docs/PROGRESS.md` is updated.
