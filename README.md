<img src="assets/brand/ripe-mark.svg" alt="Ripe logo" width="88">

# Ripe

[![CI](https://github.com/vernaholmalahti/product-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/vernaholmalahti/product-tracker/actions/workflows/ci.yml)

*Watch what's next in food.*

Follow new foods and supplement ingredients from lab to shop shelf.

Ripe shows where products like **Solein** (Solar Foods' gas-fermented protein) and **NMN** (a supplement ingredient) are in the approval process in each market – EU, US, UK and Singapore – and notifies you when something changes.

A portfolio project: a mobile app, an API, a daily AI-assisted update job and an admin review page, built step by step to learn how each part works.

## Screenshots

| Choose a category | Product timeline | Push notification | Admin review (web) |
|---|---|---|---|
| <img src="docs/screenshots/landing.jpg" width="200" alt="Landing screen with Novel foods and Supplements"> | <img src="docs/screenshots/product.jpg" width="200" alt="Solein's EU timeline with sources"> | <img src="docs/screenshots/notification.jpg" width="260" alt="Notification: Solein – European Union, new status"> | <img src="docs/screenshots/admin.png" width="360" alt="Admin page with a proposed (test) update"> |

## Features

- Product timelines per market: application → safety opinion → authorisation → products in shops
- Follow products and get push notifications when their status changes – no account needed
- Every status shows its official source and the date it was last checked
- Daily update job: checks official regulator pages for changes, then asks Claude (with web search) what changed
- Nothing unverified is published: AI findings become *proposed updates*; only official sources that pass strict checks are published automatically, everything else waits for a person
- Admin review web page: approve or reject proposed updates, see each worker run and its AI cost
- No health claims or dosing advice for supplements – regulatory facts and links only

## How the AI pipeline works

```mermaid
flowchart LR
    A[Daily worker<br/>node-cron] --> B[Check official pages<br/>EFSA, FDA, FSA, SFA…<br/>content hash]
    B -->|page changed, or weekly| C[Claude + web search<br/>report_findings tool]
    C --> D[Validate<br/>zod schema, source URL<br/>must be a page Claude saw]
    D --> E[Diff against<br/>current status]
    E -->|real change| F[PendingUpdate]
    F --> G{7 auto-publish<br/>rules}
    G -->|all pass| H[Publish:<br/>timeline + push]
    G -->|any fail| I[Admin review<br/>approve / reject]
    I -->|approve| H
```

1. **Cheap check first.** Each day the worker downloads the official regulator pages (EU Commission, FDA GRAS notices, UK FSA, Singapore SFA) and compares a hash of their text with yesterday's. This costs nothing.
2. **AI only when it's worth it.** Claude is asked about a product only when one of its official pages changed, or once a week as a full check – at most once a day per product, with a maximum number of AI calls per run.
3. **Structured answer.** Claude searches the web and must reply through a strict `report_findings` tool (stage, date, source URL, exact quote, confidence). Output that doesn't match the [zod](https://zod.dev) schema is logged and thrown away, and a source URL Claude didn't actually visit is rejected.
4. **Only real changes.** Findings are compared with the current status; anything new becomes a `PendingUpdate` – never a published status directly.
5. **Seven rules decide.** A proposed update is published automatically only if *all* pass: official source on the market's own government domain, the quote really found on that page (we fetch it ourselves), high confidence, a normal stage, a forward move, a real date, and no health-claim wording. Otherwise a person reviews it in the admin page, with the reasons shown.
6. **One way to publish.** Both paths go through the same `publishUpdate()` function: it adds a timeline event with its source and date and updates the status in one database transaction, then notifies followers.

More detail: [docs/AI_UPDATE_PIPELINE.md](docs/AI_UPDATE_PIPELINE.md).

## Status

| Part | State |
|---|---|
| App: browse, timelines, market filter, follow | ✅ Works (Android APK and web) |
| Push notifications | ✅ Tested on a real phone |
| Admin review web page | ✅ Works |
| Daily worker: official page checks | ✅ Works |
| AI search with Claude | 🟡 Built and tested end to end with a **fake** Claude (`npm run ai:fake-run`); not yet run with a real API key |
| Tests + CI | ✅ 69 server tests and typechecks on every push |
| AI product discovery, more products, company portal, medicines | 📝 Planned – see [the project plan](docs/PROJECT_PLAN.md) |

Ripe currently runs as a personal setup: a Mac is the server, and the phone reaches it over [Tailscale](https://tailscale.com) – no public hosting yet.

## Tech

Expo (React Native) + Expo Router · TypeScript (strict) · Node.js + Express · PostgreSQL + Prisma · Anthropic API (Claude with web search and web fetch, worker only) · zod · node-cron · Expo Notifications · EAS Build · GitHub Actions

## Getting started

You need Node.js 24, Docker Desktop and (for the phone) the Expo Go app. **No API key is needed** – without one the worker checks the official pages and skips the AI part.

```bash
# 1. Database: PostgreSQL 18 in Docker (from the repo root)
docker compose up -d

# 2. Server: API on http://localhost:4000
cd server
cp .env.example .env          # the defaults work for local development
npm install                   # also generates the Prisma client
npx prisma migrate deploy     # create the tables
npx prisma db seed            # add Solein, NMN, markets and official pages
npm run dev

# 3. App (in a second terminal)
cd apps/mobile
npm install
npx expo start                # scan the QR code with Expo Go, or press w for the web version
```

Then try:

| What | How |
|---|---|
| Admin review page | open `http://localhost:8081/admin`, log in with `ADMIN_TOKEN` from `server/.env` |
| A proposed update to review | `cd server && npm run pending:fake -- solein EU AUTHORISED` |
| The daily worker, once | `cd server && npm run worker` |
| The whole AI pipeline with a fake Claude (free) | `cd server && npm run ai:fake-run`, then `npm run test-data:clean` |
| Tests and typecheck | `cd server && npm test && npm run typecheck` |

Push notifications need a real build of the app (`eas build --profile preview`), not Expo Go. All commands are listed in [CLAUDE.md](CLAUDE.md).

## Documentation

- [Project plan](docs/PROJECT_PLAN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Data model](docs/DATA_MODEL.md)
- [AI update pipeline](docs/AI_UPDATE_PIPELINE.md)
- [Content guidelines](docs/CONTENT_GUIDELINES.md)
- [Company portal (planned)](docs/COMPANY_PORTAL.md)
- [Branding](docs/BRANDING.md)

## Disclaimer

Ripe shows regulatory status information with links to sources. It does not give medical, nutritional or dosing advice.
