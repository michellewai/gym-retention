# Climbing Gym Retention

Climbing gyms run on thin margins, and when one member leaves, their climbing partners may follow. But it's hard to spot who is about to leave, or why.

This dashboard is for climbing gym owners and staff. It will show which members are at risk of leaving and why, and let staff record a follow-up.

**Status:** early development. All member data is fictional.

## Planned features

- **Member list** with search, filtering and sorting
- **Risk level** for each member, with the reason behind it
- **Member detail page** with visit history
- **Outreach log** to record each follow-up and its outcome
- **Summary** of members by risk level
- **AI analysis of outreach notes** to find common reasons members drift away (after a backend is added)

## Design decisions

- **Explainable risk rules, not machine learning.** Risk will come from changes in how often a member visits, so staff can see why someone was flagged.
- **Frontend first.** The app will start with sample data behind a small API layer, so a real backend can be added later without rewriting the components.
- **Few libraries.** State and data fetching will start with React's built-in tools. A library gets added only when it solves a problem the app actually has.

## Known limitations

- **The risk rule compares averages.** It checks a member's visits in the last 30 days against their 30-day average over the 90 days before. That average hides how the visits were spread out: 12 visits in one month looks the same as 4 visits in each of three. Comparing month by month, or using the median month, would show this.

## Built with

React, TypeScript and Vite. Tested with Vitest and React Testing Library.

## Run it locally

You'll need a recent version of Node.js.

```
npm install
npm run dev
```

Run the tests with `npm test`, or run formatting, lint, type and test checks together with `npm run check`.
