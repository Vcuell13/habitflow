# HabitFlow

A calm, simple habit tracker. Create habits, check in each day, and watch your streaks grow.

**Live app:** https://habitflow.vcuell13.workers.dev
**Test account:** `test@habitflow.app` / `HabitFlow2026!`

## Features
- Sign up / log in (passwords hashed with PBKDF2, session tokens)
- Create, edit and delete habits (delete asks for confirmation)
- Daily check-in button with streaks that respect frequency (every day, weekdays, once a week)
- Dashboard with daily progress bar and a motivational quote (ZenQuotes)
- Progress history with a monthly calendar, current streak and latest check-in
- Data saved per user in a Cloudflare D1 database

## Tech stack
| Part | Tech |
|---|---|
| Frontend | Vue 3 (Composition API), Vue Router, Tailwind CSS, Vite |
| Backend | Cloudflare Worker (`worker/index.js`) – REST API under `/api` |
| Database | Cloudflare D1 (SQLite) – `db/schema.sql` |
| Hosting | Cloudflare Workers (frontend + API on the same domain, so no CORS issues) |

## Project structure
```
worker/index.js          REST API (auth, habits, check-ins, quote)
db/schema.sql            database tables
db/seed.sql              test account with sample habits
src/api.js               fetch wrapper that adds the login token
src/composables/         useAuth (login state), useHabits (habits + streak logic)
src/components/          HabitCard, StreakCounter, ProgressCard, QuoteCard, CalendarGrid, ConfirmDialog, HabitIcon, BottomNav
src/views/               Login, Signup, Dashboard, HabitForm (add/edit), History, Settings
```

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Create account → `{ token, user }` |
| POST | `/api/auth/login` | Log in → `{ token, user }` |
| POST | `/api/auth/logout` | End session |
| GET | `/api/me` | Current user |
| GET | `/api/habits` | List habits with completion dates |
| POST | `/api/habits` | Create habit |
| PUT | `/api/habits/:id` | Edit habit |
| DELETE | `/api/habits/:id` | Delete habit |
| PUT / DELETE | `/api/habits/:id/checkins/:date` | Check in / undo for a date |
| POST | `/api/habits/sample` | Add sample habits (for new users) |
| GET | `/api/quote` | Quote of the day |

All habit endpoints need `Authorization: Bearer <token>`.

## Run locally
```bash
npm install
npm run db:setup:local   # create local database + test account
npm run build            # the Worker serves the built app
npm run dev:api          # API + app on http://localhost:8787
# optional, for hot reload while editing: npm run dev  (http://localhost:5173, proxies /api to 8787)
```

## Deploy (Cloudflare)
First time: `npm install` then `npm run setup` (creates the database, loads the test account and deploys).

Manual steps:
```bash
npx wrangler d1 create habitflow-db   # once – paste the database_id into wrangler.jsonc
npm run db:setup                      # once – create tables + test account in the live database
npm run deploy
```
