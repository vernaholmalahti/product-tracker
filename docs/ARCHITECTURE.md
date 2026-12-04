# Architecture

## Overview

```mermaid
flowchart TD
    CRON[Daily worker job] --> OFF[Official source checks<br/>plain code: feeds, page hashes]
    CRON --> AI[AI search<br/>Claude + web search tool]
    OFF --> DIFF[Compare with database]
    AI --> DIFF
    DIFF -->|no change| STOP[Log and stop]
    DIFF -->|change| PEND[PendingUpdate]
    PEND -->|official source| AUTO[Auto-publish]
    PEND -->|news / press release| REVIEW[Admin review]
    REVIEW -->|approve| PUB[StatusEvent saved]
    AUTO --> PUB
    PUB --> PUSH[Push notification to followers]
    PUB --> APP[Mobile app shows new status]
```

## Components

### 1. Mobile app (`apps/mobile`)
- Expo + Expo Router + TypeScript.
- Consumer screens: product list, product detail with timelines, followed products, settings.
- Admin web page (Expo for web, same codebase): pending updates and product suggestions, only after admin login. Made for a desktop browser, also works in a phone browser.
- Talks **only** to our own API. Never calls the AI or external sites directly.

**Code layers (clean architecture, kept light – Dec 2026).** Imports only point inward; `npm run lint` enforces it (`eslint.config.js`).

| Layer | Folder | What goes there |
|---|---|---|
| domain | `src/domain/` | Types and business rules as plain TypeScript: stage labels, market/region filter, ingredient groups, My list rules and use cases (`myList.ts`). No React, storage or network – outside things come in through small interfaces (`FollowServer`, `FollowRecordStore`, `PushNotifications`). Tested with `npm test`. |
| data | `src/data/` | The outside world: the Ripe API (`api/`), AsyncStorage (`followStore.ts`, `savedMarketFilter.ts`), device ID, push token, admin token. Implements the domain interfaces. |
| presentation | `src/app/` (routes), `src/components/`, `src/hooks/`, `src/admin/` | Screens and components. Data comes through hooks (`useAsyncData`, `useProducts`, `useFollows`…), never straight from fetch or AsyncStorage. |

**Offline copies (Dec 2026).** The product list and every product page that was opened are saved on the phone (`data/offlineCache.ts`, keys `ripe.cache.v1:…`). When the server can't be reached – e.g. the Mac running it is asleep – the app shows the saved copy with "Can't reach Ripe's server – showing data from …". Following still needs the server (push notifications depend on it).

A use case or interface is added only where there is real logic or a real outside dependency – plain loading (e.g. the product list) goes from a hook straight to `data/api`.

### 2. API server (`server/src/api`)
- Express + TypeScript.
- **Code layers (same idea as the app, Dec 2026):** `api/` route handlers only check the input (zod), call a use case or query and pick the HTTP status; response shaping is in `api/responses.ts`. `useCases/` holds steps with real rules (follow, register device, publish/reject an update, notify followers, the worker run). `domain/` holds pure rules with unit tests (approval rules, stage order, quote matching, AI findings diff/schedule/validation). `data/` talks to the outside world (Prisma queries, web pages, Expo push service, Claude). Routes never call Prisma directly.
- Public routes: products, timelines, follow/unfollow, register push token.
- Admin routes: list/approve/reject pending updates (protected).
- Sends push notifications through the Expo push service.

### 3. Worker (`server/src/worker` starts it; the steps are in `server/src/useCases`)
- Separate process from the API so a slow AI call never slows down the app.
- Runs daily with `node-cron`; can also be run manually with `npm run worker`.
- Steps:
  1. Load all tracked product + market pairs.
  2. Run official source checks (cheap, no AI).
  3. Run AI search for each product (limited number of calls).
  4. Validate AI output with zod.
  5. Compare with the current status in the database.
  6. Create `PendingUpdate`s for real changes.
  7. Apply approval rules (auto-publish official sources, otherwise wait for review).
  8. Write an `UpdateRun` log row.

### 4. Database (PostgreSQL + Prisma)
See `DATA_MODEL.md`.

## Key decisions

| Decision | Why |
|---|---|
| AI only in backend worker | Keeps the API key secret and controls costs (runs once a day, not once per user). |
| AI proposes, rules/humans approve | Language models can misread articles; a wrong "approved!" notification would destroy trust. |
| Official sources checked with plain code first | Cheaper, faster and more reliable than AI for structured sources. |
| Source URL required on every status | Users can verify everything themselves. |
| Anonymous device IDs for consumers | No login needed to follow products; fewer privacy concerns. |

## Environment variables (`server/.env`)

```
DATABASE_URL=postgresql://user:password@localhost:5432/ripe
ANTHROPIC_API_KEY=your-key-here
ANTHROPIC_MODEL=claude-sonnet-5-5
AI_MAX_CALLS_PER_RUN=10
AI_FULL_CHECK_DAYS=7
ADMIN_TOKEN=change-me
WORKER_CRON=0 6 * * *
WORKER_TIMEZONE=Europe/Helsinki
TAILSCALE_ONLY=false   # true = API answers only this computer and Tailscale devices (403 for Wi-Fi/LAN)
```
