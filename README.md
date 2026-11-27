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
