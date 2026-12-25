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

## Exams

Open `/#exams` or use **Exams** in the sidebar. The 11 papers contain 268 bilingual items, including 154 multiple-choice adaptations of written questions. Prompts are condensed for practice. Each item retains the source exercise identifier and the one-based PDF page of the question. Explanations include editorial reasoning and numerical work based on the supplied keys. Nine ambiguous or conflicting items include review notes and are excluded from scoring.

Practice reveals solutions on checking. Timed attempts use the original durations, allow revisions until submission, and use an absolute deadline. A closed browser grades expired attempts when Exams opens again. Each exact match earns one point. Misses and blanks earn zero, including unchecked practice selections when ending a session. This scoring differs from some PDF rubrics. Attempts and history use the separate browser key `revise-exams-v1`.

The manifest lives in `src/data/exams/catalog.json`. Each corresponding `public/exams/<id>.json` is loaded on demand. The JSON files and extracted figures are the maintained content. The local PDFs in `Test/` are reference material and are not copied into the static export. Replacing a PDF does not update questions automatically.

Run `npm run exams:check` to validate IDs, bilingual fields, figures, keys and counts. Run `npm test` with Node 22.17 or later for the scoring and selection tests. The production build runs content validation automatically.
