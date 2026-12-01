# M13: Practice content (the full challenge sets and roadmaps)

Write the challenges from `docs/practice/ROADMAPS.md` on the M12 platform: about 280 unique challenges, three roadmaps, and 20 exam-style questions per curriculum.

Read first: `CLAUDE.md`, `docs/AUTONOMOUS.md`, `docs/practice/ROADMAPS.md`, `docs/practice/AUTHORING.md`, `docs/language-spec/practice.md`, the language spec files, and `docs/review/M12.md`.

Start only when M12 is merged. This milestone is mostly writing; run it as several sessions, one batch per session, in the order below.

## Checklist

- [ ] Batch 1: U01-U06 for every track (about 50 challenges)
- [ ] Batch 2: U07-U11 (about 50)
- [ ] Batch 3: U12-U17 (about 55)
- [ ] Batch 4: Cambridge AS extras U18-U21 (about 28)
- [ ] Batch 5: A2 Python U22-U25 (about 30)
- [ ] Batch 6: Edexcel exam-style, 20 questions, 5-20 marks, Paper 2 practical style and pseudocode tracing
- [ ] Batch 7: Cambridge O Level exam-style, 20 questions, at least 6 at 15 marks (scenario style)
- [ ] Batch 8: Cambridge AS & A Level exam-style, 20 questions, Paper 2 pseudocode and Paper 4 Python style
- [ ] Tracks: the three roadmap files final, in the order of `ROADMAPS.md`; PRC-24 (no construct before its unit) passes for every track
- [ ] Review sample: after each batch, list 5 challenges in `docs/review/M13.md` for me to solve by hand before the next batch starts

## Rules for writing content

- Every challenge has a `key-idea.md` (2-4 sentences, no full solution).
- Every challenge passes the `practice-content` checks (PRC-20 to PRC-24) before its PR merges. Python expected output comes from CPython 3.12 only.
- Each challenge adds one idea to the last one in its unit. Statements are short, plain English, at most 120 words, with one worked example.
- Exam-style questions are original (PRC-06). Never copy or closely paraphrase past-paper text, mark schemes or published worksheets. The `resembles` link points to the official paper page only.
- Every program uses only the constructs and built-ins in the language spec for its dialect (no Edexcel helpers that the command set lacks, no 9618 routines in O Level content).
- No real people, schools or brands in scenarios.
- About 30 challenges per PR. One unit or one exam section per PR when possible.

## Out of scope

New platform features (log them as ideas in `docs/ROADMAP.md`), translations.

## Definition of done (every milestone)

- Every checkbox above is ticked, with the PR that did it.
- All PRs for the milestone are squash-merged with CI green, and none are left open.
- On an up-to-date `main`, `pnpm check` exits 0.
- The `test-reviewer` and `architecture-reviewer` subagents have reviewed the milestone's diff; every MUST FIX is fixed.
- `docs/review/M13.md` is written (template in `docs/review/README.md`) and `docs/PROGRESS.md` is updated.
