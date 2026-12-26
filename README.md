# Revise

A static, frontend-only study app built from `cau-hoi-on-tap.md` and `new-question.md` (98 questions total). It presents questions by subject, supports single- and multiple-answer practice, explains answers after checking, and stores progress in the current browser.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build and deploy

```bash
npm run build
```

The build regenerates `src/data/questions.json` from both Markdown files and exports a static site to `out/`. There are no API routes, database, login, or environment variables. Push the project to a GitHub repository, import it into Vercel, and deploy with the default Next.js settings. The Vercel Hobby plan is intended for personal, non-commercial projects.

## Question data

`src/data/solutions.json` stores the answer key and option-level explanations for questions 1–50. Questions 51–98 include their answer and explanation blocks in `new-question.md`; the build script parses those together with the question text and choices. Image links are intentionally omitted. Questions 6, 14, 15, and 24 are marked as needing clarification and are excluded from the score until their wording or answer key is resolved.

Progress is stored in `localStorage` on the current browser only. Since the answer key ships in frontend assets, this app is for self-study and is not suitable for secure exams.

## Question bank

Open `/#bank` to practice any subset of 331 questions or generate a timed exam. Filter by topic, subtopic, tag, difficulty, text, latest result or flag. Empty topic and difficulty selections include all values. Timed samples draw without replacement in rounds across available topics. Prioritizing mistakes selects missed items first within each topic.

The seven top-level `question_bank/*_improved.json` files were normalized into `public/question-bank/`. Topic order in `src/data/question-bank/catalog.json` determines the section index. Two disputed keys (ml_0002 and ml_0013) retain a note about the source and are excluded from scores. Per-item progress and flags use `revise-bank-v1`. The journal in `revise-custom-exams-v1` stores attempts and their original choice IDs. Practice counts when checked, timed work only after submission or expiry. The original 98-question dashboard remains separate.

## Exams

Open `/#exams` or use **Exams** in the sidebar. The 37 fixed papers contain 1,444 items. The original 11 international papers have 268 items. Six PDFs in `practice/` add 24 papers, including ten Viettel AI Engineer mocks, ten Data Scientist mocks, AIO Module 4, two HUB papers and the Olympic AI qualifier. The AIO material is condensed into self-contained questions based on the supplied results. The HUB final includes two adapted written problems. Its clustering exercise uses the seven points visible in the source table.

The **Bonus** filter shows two NewGen study sets with 39 and 27 bilingual questions. Their timed modes allow one minute per question. The sets keep the original choice order and original question numbers, include the data tables and code in the question panel, and use suggested solutions by Revise. The question with a clipped sampling argument in Bonus 1 is excluded from scores.

English translations of the new Vietnamese content are offline machine translations with selected manual corrections. Check technical wording against the Vietnamese text in the question panel. Suggested answers for papers without official solutions are editorial. Review notes flag disputed items that do not count toward the score. Solution text can be shared across a question, with additional option-specific explanations when available. The optional answer shuffle stores original option IDs, and keeps diagrams and choices that reference other labels in their original order.

Practice reveals solutions on checking. Timed attempts use the original durations, allow revisions until submission, and use an absolute deadline. A closed browser grades expired attempts when Exams opens again. Each exact match earns one point. Misses and blanks earn zero, including unchecked practice selections when ending a session. This scoring differs from some PDF rubrics. Attempts and history use the separate browser key `revise-exams-v1`.

The manifest lives in `src/data/exams/catalog.json`. Each corresponding `public/exams/<id>.json` is loaded on demand. The JSON files and extracted figures are the maintained content. The local files in `Test/`, `practice/` and `question_bank/` are reference material and are not copied into the static export. Replacing a PDF does not update questions automatically.

Run `npm run exams:check` to validate IDs, bilingual fields, figures, keys and counts. Run `npm test` with Node 22.17 or later for the scoring and selection tests. The production build runs content validation automatically.
