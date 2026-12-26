# Revise

A study app built with Next.js. It presents questions by subject, supports single- and multiple-answer practice, explains answers after checking, and stores progress in the current browser.

## Run locally

Set `REVISE_AUTH_USERNAME` and `REVISE_AUTH_PASSWORD` in `.env.local`. Git ignores local environment files.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The browser prompts for the shared account.

## Build and deploy

```bash
npm run build
npm start
```

The build regenerates `src/data/questions.json` from both Markdown files. Deploy with the default Next.js preset and its default output directory so server middleware can run.

In Vercel project settings, add `REVISE_AUTH_USERNAME` and `REVISE_AUTH_PASSWORD` as **Secret** environment variables for Production. Set them for Preview too if you want to open preview deployments with the shared account. Save the variables before deploying and use the HTTPS site. Missing credentials leave the deployment closed.

Server-side HTTP Basic authentication checks the page, question JSON and asset requests. Anyone with access to the GitHub repository can read its checked-in question data. To restrict earlier Vercel deployment URLs, review the project's Deployment Protection settings.

## Question data

`src/data/solutions.json` stores the answer key and option-level explanations for questions 1–50. Questions 51–98 include their answer and explanation blocks in `new-question.md`; the build script parses those together with the question text and choices. Image links are intentionally omitted. Questions 6, 14, 15, and 24 are marked as needing clarification and are excluded from the score until their wording or answer key is resolved.

Progress is stored in `localStorage` on the current browser only. Since the answer key ships in frontend assets, this app is for self-study and is not suitable for secure exams.

## Question bank

Open `/#bank` to practice any subset of 331 questions or generate a timed exam. Filter by topic, subtopic, tag, difficulty, text, latest result or flag. Empty topic and difficulty selections include all values. Timed samples draw without replacement in rounds across available topics. Prioritizing mistakes selects missed items first within each topic.

The seven top-level `question_bank/*_improved.json` files were normalized into `public/question-bank/`. Topic order in `src/data/question-bank/catalog.json` determines the section index. Two disputed keys (ml_0002 and ml_0013) retain a note about the source and are excluded from scores. Per-item progress and flags use `revise-bank-v1`. The journal in `revise-custom-exams-v1` stores attempts and their original choice IDs. Practice counts when checked, timed work only after submission or expiry. The original 98-question dashboard remains separate.

## Exams

Open `/#exams` or use **Exams** in the sidebar. The 38 fixed papers contain 1,502 items. The original 11 international papers have 268 items. Six PDFs in `practice/` add 24 papers, including ten Viettel AI Engineer mocks, ten Data Scientist mocks, AIO Module 4, two HUB papers and the Olympic AI qualifier. The AIO material is condensed into self-contained questions based on the supplied results. The HUB final includes two adapted written problems. Its clustering exercise uses the seven points visible in the source table.

The **Bonus** filter shows **Special Bonus** (MoMo · TestGorilla, 58 questions), **Bonus 1** and **Bonus 2** (NewGen, 39 and 27 questions). These bilingual sets allow one minute per question in timed mode, keep choices in their original order and use suggested solutions by Revise. The question with a clipped sampling argument in Bonus 1 is excluded from scores.

Special Bonus scores all 58 questions. Its four topics use the same numbering as the local question list. The solutions explain assumptions and transcription uncertainties after checking. Question 36 includes a redrawn scatter plot. Question 48 adds option E, “None of the above”, because none of the four original options equals the probability implied by the log odds. The original photos and input JSON stay outside the deployed assets.

English translations of the new Vietnamese content are offline machine translations with selected manual corrections. Check technical wording against the Vietnamese text in the question panel. Suggested answers for papers without official solutions are editorial. Review notes flag disputed items that do not count toward the score. Solution text can be shared across a question, with additional option-specific explanations when available. The optional answer shuffle stores original option IDs, and keeps diagrams and choices that reference other labels in their original order.

Practice reveals solutions on checking. Timed attempts use the original durations, allow revisions until submission, and use an absolute deadline. A closed browser grades expired attempts when Exams opens again. Each exact match earns one point. Misses and blanks earn zero, including unchecked practice selections when ending a session. This scoring differs from some PDF rubrics. Attempts and history use the separate browser key `revise-exams-v1`.

The manifest lives in `src/data/exams/catalog.json`. Each corresponding `public/exams/<id>.json` is loaded on demand. The JSON files and extracted figures are the maintained content. The local files in `Test/`, `practice/` and `question_bank/` are reference material and stay outside the site's assets. Replacing a PDF does not update questions automatically.

Run `npm run exams:check` to validate IDs, bilingual fields, figures, keys and counts. Run `npm test` with Node 22.17 or later for the scoring and selection tests. The production build runs content validation automatically.
