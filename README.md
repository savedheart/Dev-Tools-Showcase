# Dev Tools Showcase

A developer tools catalog built with Vite, EJS, SCSS,
JavaScript ES modules, Axios, and json-server 0.17.4.

## Run locally

```bash
npm ci
npm start
```

Open the URL printed by Vite and navigate to **Tools**.
The API runs at `http://localhost:3001`.

You can also run `npm run api` and `npm run dev` in separate terminals.

## Data

- `tools` contains 30 developer tools with category, difficulty, likes, and date.
- `categories` contains four tool categories.
- `snippets` contains JavaScript examples linked to tools.
- `suggestions` stores submissions from the About page.

## Features

- Server-side search, category filtering, sorting, and pagination.
- Shareable catalog URLs and hash routes for the catalog and tool details.
- Loading, empty, and error states with a retry action.
- An in-memory cache with a 60-second TTL and invalidation after mutations.
- Accessible form validation and submission to the API.
- Optimistic likes with rollback on API failure.

## Checks and preview

```bash
npm run lint
npm run build
npm run preview
```

Keep the local API running while testing the production preview.
For a remote preview with full functionality, set `VITE_API_URL` to the
reachable API base URL before building.