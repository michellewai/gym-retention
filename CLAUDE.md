# Climbing Gym Retention

A dashboard for climbing gym owners and staff: see which members are at risk of leaving and why, then record a follow-up. All member data is fictional.

## Commands

- `npm run dev`: start the dev server
- `npm test`: run tests once (`npm run test:watch` reruns on save)
- `npm run check`: run formatting, lint, typecheck and tests; do this before each commit
- `npm run format`: fix formatting
- `npm run build`: production build

## Workflow

Issue with acceptance criteria, then branch, code and tests, review, pull request, green CI, merge. Claude never merges, and asks before pushing or publishing anything.

## Conventions

- Write commit messages as Conventional Commits, e.g. `feat: add member search`.
- Test what the user sees and does, using React Testing Library.
- Pass the current date into functions that need it, so tests are repeatable.
- No state or data-fetching libraries until the app has a problem that needs one.
