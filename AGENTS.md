# Repository Guidelines

## Project Structure & Module Organization

The application is a two-workspace JavaScript project. `backend/src/` contains the Express API: routes delegate to controllers, controllers coordinate persistence, and reusable business logic lives in `services/`. The Mongoose model is in `models/Event.js`; shared errors and date parsing are in `utils/`. Backend tests live in `backend/test/`.

`frontend/src/` is the Vite/React dashboard. Keep UI pieces in `components/`, HTTP access in `services/api.js`, and page-level state in `App.jsx`. Global styles belong in `frontend/src/index.css`. Do not place credentials in source files; use the provided `.env.example` files.

## Build, Test, and Development Commands

Run commands from the repository root:

```text
npm install       # Install root and workspace dependencies
npm run dev       # Run the API and Vite client together
npm run server    # Run only the Express API
npm run client    # Run only the React client
npm test          # Run backend node:test checks
npm run build     # Create the frontend production build
```

Set `backend/.env` before starting the API. The expected local MongoDB URL is shown in `backend/.env.example`.

## Coding Style & Naming Conventions

Use ES modules and JavaScript only. Match the existing two-space indentation, single quotes, semicolons, and concise guard clauses. Use PascalCase for React component filenames (for example, `EventTable.jsx`), lower camel case for functions and variables, and descriptive service names such as `normalizationService.js`.

Keep ingestion, normalization, fingerprinting, and aggregation separate. Never include control fields such as `simulateFailure` in normalized business data or its hash.

## Testing Guidelines

Add `node:test` cases in `backend/test/` for every normalization or idempotency regression. Use behavior-focused names such as `rejects an invalid numeric amount`. Before opening a change, run `npm test` and `npm run build`; test API changes against MongoDB when they affect persistence, duplicate-key handling, or aggregation.

## Commit & Pull Request Guidelines

Use short imperative commit subjects, such as `Add aggregate date filter`. Keep commits focused. Pull requests should describe the behavior change, tests run, configuration changes, and any duplicate-processing or operational impact. Include screenshots for material dashboard changes.
