# Certifications — personal study hub

A small, extensible study site for technical certifications, built as a static
React app and deployed to GitHub Pages. The first certification is
**CCAR-F — Claude Certified Architect, Foundations**.

Live: **https://crajesh1981.github.io/**

## What it does

- **Certifications menu** in the global nav, driven by a registry file, so more
  certifications can be added without touching the layout.
- **Exam blueprint** — domain weightings, exam format, the six scenarios, and a
  diagram of the agentic loop the exam expects you to reason about.
- **Domain study guides** — every objective with a TL;DR, key concepts,
  must-knows, exam traps, trade-offs, and source links. Objectives can be marked
  read.
- **Filterable practice quiz** — filter by domain and difficulty, with immediate
  validation, an explanation, and a rebuttal for every distractor.
- **Timed mock exam** — 60 domain-weighted questions, 120-minute countdown,
  question grid, flag-for-review, exam vs study mode, and a per-domain score
  report with a scaled 720/1000 pass mark.
- **Flashcards**, **cheat sheet**, and **anti-patterns** references.
- **Local progress** — answers, accuracy, objectives read, session history, and
  best mock score in `localStorage`, with a reset.

No accounts, no backend, no telemetry.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router (`HashRouter`).

`base: './'` in `vite.config.ts` plus hash routing means deep links and refreshes
never 404 on Pages, regardless of the repository name.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # vitest: exam engine + content integrity
npm run typecheck
npm run build
```

## Adding a certification

1. Create `src/data/<cert-id>/` exporting the shapes in `src/data/types.ts`
   (`domains`, `exam`, `scenarios`, `notes`, `questions`, `antiPatterns`,
   `cheatSheet`).
2. Append one object to the array in `src/data/certifications.ts`, including its
   `family` (e.g. `"Claude"`).

The nav dropdown and the `/certifications` index both group by `family`, so a
second Claude exam appears as another row under the existing **Claude** heading
rather than reshaping the menu. The landing page (`/`) stays certification-free
by design: no credential is named there, and `src/pages/pages.test.tsx` fails the
build if one reappears.

The nav dropdown, hub cards, routes (`/c/<cert-id>/…`), quiz filters, and
progress tracking all derive from that registry. `src/data/content.test.ts`
enforces the content invariants (weights sum to 100, one correct option per
single-choice question, every distractor rebutted, every objective covered).

## Deploy

`.github/workflows/deploy-pages.yml` runs typecheck, tests, and build on every
push to `main`, then publishes `dist` through `actions/deploy-pages`. Pages is
configured with `build_type: workflow`.

## Note

Independent study material. Exam facts follow Anthropic's public exam guide;
questions are original practice content, not leaked exam items. Not affiliated
with Anthropic.
