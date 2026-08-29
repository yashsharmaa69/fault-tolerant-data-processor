# Fault-Tolerant Data Processing System

A small MERN dashboard for receiving inconsistent client events, normalizing them, and reporting reliable totals.

## Setup and run

1. Ensure MongoDB is running locally.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` if needed. Copy `frontend/.env.example` to `frontend/.env` only when the API is not at `http://localhost:5000/api`.
3. From the repository root, run:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Use `npm run server` or `npm run client` to start one side only, `npm test` for backend checks, and `npm run build` for a production frontend build.

## Architecture

The Express API normalizes an event, validates the canonical fields, produces a SHA-256 business fingerprint, and persists the processed event with Mongoose. MongoDB aggregation is isolated in `aggregationService.js`. React uses the API directly and provides submission, failure simulation, filtering, event tables, and per-client totals.

## API summary

| Endpoint | Purpose |
| --- | --- |
| `POST /api/events` | Normalize and persist a raw event; accepts `simulateFailure: true`. |
| `GET /api/events` | List processed events; supports `client`, `from`, `to`, and `status`. |
| `GET /api/events/failed` | List rejected or failed records. |
| `GET /api/events/aggregate` | Return processed totals and per-client totals; supports `client`, `from`, and `to`. |

Submit the default event twice to see the second request return an idempotent duplicate response. Check **Simulate failure**, submit once, then uncheck it and retry: the first request returns 503 before any database write, and the retry succeeds.

## Assignment questions

### What assumptions did you make?

Client identity appears at the top level as `source`, `client`, `client_id`, or `clientId`. Event fields appear in `payload`, `data`, `event`, or the top-level object. Supported dates are `YYYY/MM/DD`, `YYYY-MM-DD`, and ISO timestamps; other formats are rejected rather than guessed.

### How does the system prevent double counting?

It hashes normalized `clientId`, `metric`, `amount`, and timestamp with SHA-256. `eventHash` has a MongoDB unique index, which is the final concurrency-safe guard; duplicate-key errors return the original event as an idempotent result. A trade-off is that two genuinely different events with those same four fields are treated as duplicates.

### What happens if the database fails mid-request?

The API never reports success before `Event.create()` succeeds. A failed write returns a failure response without creating a processed record. On retry, the same fingerprint either writes once or detects the earlier successful write, so aggregation cannot double count it.

### What would break first at scale?

This single-process, request/response design has no queue or retry worker. Large ingestion bursts, expensive aggregation scans, and unbounded event tables would be the first pressure points. The next pragmatic steps would be pagination, stricter indexes and retention, then asynchronous ingestion if requirements justify it.
