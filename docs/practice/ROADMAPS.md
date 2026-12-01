# Practice: research summary and roadmap outline (decided 1 Dec 2026)

Practice adds hundreds of auto-graded challenges to Sudocode, in the same IDE look, with a roadmap per curriculum.
Status: DECIDED (1 Dec 2026); nothing is built yet. Answers: Q61-Q72 in `docs/review/QUESTIONS.md`.
The rules for the feature are the PRC- rows in `docs/language-spec/practice.md`. Build plan: M12 (platform) and M13 (content).

## 1. Research summary

| Curriculum                                          | What the exam asks for                                                                                                                                                 | Consequence for Practice                                                                                            |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Edexcel International GCSE 4CP0 ("Edexcel O Level") | Paper 2 is a 3-hour practical, 80 marks, 50% of the grade; students write, edit and test code in Python, C# or Java, with the pseudocode command set enclosed          | Two phases: Edexcel pseudocode mastery, then Python. Include "amend this code" and "choose test data" tasks         |
| Cambridge O Level 2210 (same content as IGCSE 0478) | Paper 2 is written. Its last question is a 15-mark unseen scenario answered in pseudocode or in Python, VB or Java. Candidates must use the syllabus pseudocode format | Pseudocode only (your choice). The final section includes 15-mark scenario-style tasks                              |
| Cambridge O Level pseudocode dialect                | Library routines differ from 9618: `SUBSTRING`, `ROUND`, `RANDOM()`, `LCASE`/`UCASE` on strings, `DIV(a, b)`/`MOD(a, b)` function forms                                | Sudocode runs only the 9618 dialect today. It needs an O Level profile (Q62)                                        |
| Cambridge AS & A Level 9618                         | AS Paper 2: pseudocode, algorithms, testing, ADTs, 2 h, 75 marks. A2 Paper 4: practical in Java, Python or VB, 2 h 30, 75 marks, evidence document                     | Phase 1 AS pseudocode, Phase 2 A2 Python (OOP, recursion, ADTs, exceptions, files)                                  |
| 2210 from 2029                                      | Paper 2 is renamed "Algorithms and Programming" in the 2029-2031 syllabus                                                                                              | Tag O Level content with its syllabus years; review in 2028                                                         |
| Past-paper copyright                                | Cambridge does not permit electronic publication of past-paper questions; Pearson papers are copyright too                                                             | The final section is original exam-style questions with marks, each linked to the official paper it resembles (Q61) |

Existing tools looked at:

- **pseudocode.pro** and **coddy.tech** run Cambridge pseudocode in the browser and have worked examples. Neither covers Edexcel, and neither grades against hidden tests along a roadmap.
- **SaveMyExams topic questions** and teacher worksheets (TES, Wayground) are exam-style, but paper-based or multiple choice, not run and graded.
- **LeetCode, HackerRank and Exercism** set the interface pattern: statement panel, editor, "Run" on sample tests, "Submit" on hidden tests, per-test pass/fail, difficulty and tag filters, a solved mark, and (Exercism) a learning track that introduces concepts in order.

Sources: [4CP0 assessment (Save My Exams summary)](https://www.savemyexams.com/learning-hub/exam-specifications/igcse/computer-science/edexcel/), [4CP0 June 2024 Paper 2](https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Past-Papers/Edexcel-IGCSE/Paper-2/June%202024%20QP%20-%20Paper%202%20Edexcel%20Computer%20Science%20IGCSE.pdf), [2210 syllabus 2026-2028](https://www.cambridgeinternational.org/Images/697287-2026-2028-syllabus.pdf), [2210 scenario question languages](https://help.cambridgeinternational.org/hc/en-gb/articles/23009724204690), [0478 pseudocode library routines](https://www.studocu.com/en-us/document/cambridge-college/computer-science/cambridge-igcse-computer-science-0478-pseudocode-guidelines-for-2023-2025/126414361), [2210 2029 specimen Paper 2](https://www.cambridgeinternational.org/Images/763517-2029-specimen-paper-02.pdf), [9618 papers 2026](https://www.tutopiya.com/blog/a-level-past-papers/cambridge-a-level-computer-science-9618-may-june-2026-past-papers/), [9618 Paper 4](https://www.savemyexams.com/a-level/computer-science/cie/19/revision-notes/21-exam-skills/paper-guides/paper-4-practical/), [Cambridge copyright permissions](https://help.cambridgeinternational.org/hc/en-gb/articles/115004418469), [pseudocode.pro help](https://pseudocode.pro/help), [coddy.tech pseudocode examples](https://coddy.tech/pseudocode/basics/pseudocode-examples).

## 2. How content is organised

A **challenge** is one problem written once, with starter code, a reference solution and tests for every language it is tagged with. A **track** (curriculum + language) picks challenges into **units**, in order. The same challenge can sit in several tracks, so about 280 unique challenges give each student a few hundred to work through.

Difficulty (Q67): Starter, Easy, Medium, Hard, Exam.

| Kind     | What the student does                                      | Example                                 |
| -------- | ---------------------------------------------------------- | --------------------------------------- |
| Write    | Writes a program from a description                        | "Read 10 marks and print the highest"   |
| Complete | Fills the gaps in given code                               | Edexcel Paper 2 style                   |
| Fix      | Makes failing code pass                                    | "This search never finds the last item" |
| Predict  | Types the output before running (trace practice)           | Builds the trace-table skill            |
| Exam     | A multi-part exam-style task with mark points (5-20 marks) | 15-mark scenario style                  |

## 3. The shared unit ladder

| Unit | Topic                                                         | Target count |
| ---- | ------------------------------------------------------------- | ------------ |
| U01  | Output and sequence                                           | 6            |
| U02  | Variables, constants, assignment                              | 8            |
| U03  | Input and data types (casting)                                | 8            |
| U04  | Arithmetic: `+ - * /`, `DIV`, `MOD`, powers, rounding         | 10           |
| U05  | Selection: IF / ELSE                                          | 10           |
| U06  | Nested selection, ELSE IF, CASE (Cambridge)                   | 8            |
| U07  | Boolean logic and validation (range, length, presence, type)  | 10           |
| U08  | Count-controlled loops                                        | 10           |
| U09  | Condition-controlled loops (WHILE, REPEAT)                    | 10           |
| U10  | Totalling, counting, minimum, maximum, average                | 10           |
| U11  | Strings: length, substring, case, characters                  | 10           |
| U12  | 1D arrays                                                     | 10           |
| U13  | Linear search and bubble sort                                 | 8            |
| U14  | 2D arrays                                                     | 8            |
| U15  | Procedures, functions, parameters, local and global           | 10           |
| U16  | Text files                                                    | 8            |
| U17  | Tracing and debugging (Predict and Fix kinds)                 | 10           |
| U18  | Records and user-defined types (Cambridge)                    | 6            |
| U19  | Binary search, insertion sort                                 | 6            |
| U20  | Stack, queue, linked list (array based)                       | 10           |
| U21  | BYREF / BYVAL, random files (9618 AS)                         | 6            |
| U22  | Recursion                                                     | 8            |
| U23  | Classes, inheritance, polymorphism                            | 10           |
| U24  | Exceptions                                                    | 6            |
| U25  | Binary trees                                                  | 6            |
| X    | Exam-style final section (20 per curriculum, 5-20 marks each) | 60           |

Inside each unit challenges run Starter to Hard, and each one adds one new idea. U01-U17 is about 160 core challenges (each in two or three languages), U18-U25 about 60, plus 60 exam-style: about 280 unique.

## 4. Roadmaps

### Edexcel International GCSE (4CP0)

1. **Phase 1, Pseudocode Mastery** (Edexcel pseudocode): U01-U17 (no CASE and no records: not in the command set).
2. **Phase 2, Python**: U01-U17 again in Python, shorter (the logic is known, only the syntax is new), plus Complete and Fix tasks in Paper 2 style.
3. **Final: 20 exam-style questions** (5-20 marks): mostly Paper 2 practical style in Python, some pseudocode reading and tracing.

### Cambridge O Level (2210 / IGCSE 0478)

1. **Pseudocode** (O Level dialect, Q62): U01-U17, CASE included.
2. **Final: 20 exam-style questions** (5-20 marks), at least 6 of them 15-mark scenario style.

### Cambridge AS & A Level (9618)

1. **Phase 1, AS Pseudocode** (9618 dialect): U01-U12 as a fast track (fewer, harder challenges), then U13-U21.
2. **Phase 2, A2 Python**: U01-U12 syntax fast track, then U19-U25 in Python (Paper 4 topics).
3. **Final: 20 exam-style questions** (5-20 marks): Paper 2 pseudocode style and Paper 4 Python style.

The roadmap shows "Next challenge" (the first unsolved one in order) and the units around it. Nothing is locked unless Q63 says otherwise.

## 5. What a student sees

- **Practice home:** pick a curriculum and language, or open "All challenges".
- **Challenge list:** filters for curriculum, language, difficulty, unit, kind and status (new, tried, solved); search by title.
- **Challenge view:** a statement panel (description, examples, hints, marks for the Exam kind) on the left; the existing editor, console and debugger on the right. **Run** runs the sample tests, **Submit** runs all tests and shows each one passed or failed. A solved challenge gets a tick everywhere.
- **Roadmap view:** phases and units as a path, progress per unit, the next challenge highlighted.
- **Phone:** tabs Problem / Code / Results. **Tablet:** the statement collapses into a drawer.
- **Progress** stays on the device (Q66), with export and import as a file.
- The startup message's rule still holds: solve on paper first, then check in Sudocode. The challenge view repeats it once per session.
