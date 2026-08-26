# RescueGrid

**Every flood report, in one place, in real time.**

A real-time crowdsourcing dashboard for flood rescue coordination among
volunteer networks, built with three layered web security techniques.

---

## The problem

During a flood, rescue requests appear scattered across Twitter/X,
Facebook, WhatsApp groups, Instagram, and word of mouth — unstructured,
duplicated, and impossible to triage quickly. Volunteers waste critical
time cross-checking platforms instead of acting; coordinators have no
single trustworthy picture of what's happening; the same emergency gets
reported (and responded to) multiple times while other streets get no
help at all.

RescueGrid gives reporters, volunteers, and coordinators one live,
structured dashboard: submit a request in under 30 seconds with no
signup, see it appear instantly on a shared map and feed, claim it so
effort isn't duplicated, and track it through to resolution — while
staying resilient to spam and malicious input at the exact moment that
matters most.

**RescueGrid is a community coordination tool. It is not an official
emergency dispatch system and does not replace calling real emergency
services.**

---

## Academic assignment

> "Develop any one idea and incorporate web security techniques to
> safeguard user/server data."

- **Idea:** RescueGrid — Real-Time Crowdsourcing Dashboard for Flood
  Rescue Coordination
- **Security techniques implemented:**
  1. Cross-Site Scripting (XSS) Prevention
  2. Input Validation & Injection Prevention
  3. Authentication & Rate Limiting
- **Why these three:** RescueGrid centralizes urgent, high-volume,
  free-form input from many untrusted sources, rendered live to many
  simultaneous users. That combination makes it uniquely exposed to
  script injection, database manipulation, and abuse-driven denial of
  service — all three techniques directly protect the app's core
  promise of fast, trustworthy, uninterrupted coordination.

Full technical detail, threat models, and live-test instructions for
each technique are in **[SECURITY.md](./SECURITY.md)**. The in-app
**Security Center** (`/security`) also explains all three with an
interactive Test Lab for a live demo.

---

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React + TypeScript + Vite + Tailwind CSS |
| Animation | Framer Motion |
| Map | React-Leaflet + OpenStreetMap tiles (no API key needed) |
| Charts | Recharts |
| Server state | TanStack Query, synced live via Socket.IO |
| Backend | Node.js + Express + TypeScript |
| Real-time | Socket.IO |
| Database | SQLite via better-sqlite3, parameterized prepared statements everywhere (see note below) |
| Auth | JWT + bcrypt |
| Security middleware | Helmet, express-rate-limit, Zod, sanitize-html |

**Note on the database choice:** the reference brief for this project
specified PostgreSQL + Prisma. This build uses SQLite via
`better-sqlite3` instead, because Prisma's query-engine binary download
was blocked by the network policy of the sandbox this project was built
in. The security-relevant property — no raw, string-concatenated SQL,
ever — is implemented identically (every query is a parameterized
prepared statement; see `server/src/db/repositories.ts`). The schema
(`server/src/db/schema.sql`) maps directly onto Postgres column types.
To move to Postgres in production: swap `better-sqlite3` for `pg`,
translate `schema.sql`'s DDL (it's already close to standard SQL), and
update `server/src/db/index.ts`'s connection setup — the repository
function signatures don't need to change.

---

## Project structure

```
rescuegrid/
├── server/                 # Express + TypeScript API
│   ├── src/
│   │   ├── controllers/    # auth, requests, coordinator, security-test-lab
│   │   ├── routes/
│   │   ├── middleware/     # auth, validate, rateLimit, botCheck, errorHandler
│   │   ├── services/       # parsingService, notificationService, duplicateDetectionService
│   │   ├── validators/     # Zod schemas
│   │   ├── db/             # schema.sql + parameterized repository layer
│   │   ├── sockets/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── prisma/seed.ts      # demo data seeder (name kept for familiarity; no Prisma dependency)
│   └── .env.example
├── client/                 # React + Vite + TypeScript frontend
│   └── src/
│       ├── components/     # ui/, layout/, feed/, map/, report/, security/
│       ├── pages/
│       ├── services/       # api.ts, auth.ts, requests.ts, coordinator.ts, security.ts, realtime.ts
│       ├── hooks/          # useAuth, useLiveRequests
│       └── types/
├── README.md
└── SECURITY.md
```

---

## Running it locally

### Prerequisites
- Node.js 18+ and npm

### 1. Backend

```bash
cd server
npm install
cp .env.example .env        # defaults work out of the box for local dev
npm run seed                # creates rescuegrid.db with demo accounts + sample requests
npm run dev                 # starts the API + Socket.IO server on :4000
```

Demo accounts created by the seed script:
- Coordinator: `coordinator@rescuegrid.demo` / `Password123`
- Volunteer: `arjun@rescuegrid.demo` / `Password123`

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
cp .env.example .env        # points at http://localhost:4000 by default
npm run dev                 # starts Vite dev server on :5173
```

Open **http://localhost:5173**.

### 3. Production build

```bash
# backend
cd server && npm run build && npm start

# frontend
cd client && npm run build   # outputs static files to client/dist/
```

Serve `client/dist/` from any static host or CDN, and point
`VITE_API_URL` / `VITE_SOCKET_URL` at your deployed backend.

---

## Environment variables

See `server/.env.example` and `client/.env.example`. No external API key
is required to run the full application — the social-media relay parser
and notification service both ship with working mock implementations
(Section 8 / Section 19 of the original design brief) that can be
swapped for a real provider later without changing their calling code.

---

## Installing on your phone (PWA)

RescueGrid is a Progressive Web App. After deploying the frontend, open
it in a mobile browser and choose **"Add to Home Screen"** — this gives
a real app icon and offline shell caching. This is the practical
equivalent of a native app for this project without requiring an
Android build toolchain.

---

## Testing

Manually verified (see SECURITY.md for exact steps and payloads):
- XSS payloads neutralized on the feed, map popups, request detail,
  and Security Test Lab
- SQL/injection payloads treated as literal text, database unaffected
- Rate limits trigger correctly on rapid submissions and login attempts
- Role-based access control returns 403 for out-of-role requests
- Claim race conditions resolve to exactly one winner
- Contact numbers / precise coordinates hidden from non-claiming viewers

---

## Future roadmap (explicitly out of scope for this build)

- Integration with official emergency-service APIs for verified-critical
  auto-escalation
- SMS-based reporting for feature-phone users
- Public read-only transparency/aggregate-statistics view
- Auto-generated post-incident retrospective reports
- PostGIS-backed geospatial queries at larger scale

---

RescueGrid is a community coordination tool and is not a replacement for
official emergency services. In a life-threatening emergency, always
contact local emergency services directly.
