# RescueGrid — Security Documentation

RescueGrid was built for a specific academic requirement: *"Develop any one
idea and incorporate web security techniques to safeguard user/server
data."* This document explains, for each of the three implemented
techniques, the threat it addresses, the attack surface, the mitigation,
and exactly how to test it live.

A note on data storage: the original design brief specified PostgreSQL +
Prisma. This build uses **SQLite via better-sqlite3, with every single
query written as a parameterized prepared statement**, because Prisma's
query-engine binaries could not be downloaded in the sandboxed build
environment used to develop this project (its installer needs
`binaries.prisma.sh`, which was network-blocked). The security property
that matters for this assignment — *no raw, string-concatenated SQL,
ever* — is identical either way. See `server/src/db/repositories.ts`:
every function uses `?` placeholders bound by the driver. The schema
(`server/src/db/schema.sql`) maps 1:1 onto Postgres column types, so
swapping the storage engine later is a mechanical change, not a redesign.

---

## 1. Cross-Site Scripting (XSS) Prevention

**Threat:** RescueGrid displays user-submitted content (report
descriptions, location notes, comments, broadcast messages) to
potentially hundreds of volunteers simultaneously on a live,
auto-refreshing dashboard. A single unsanitized submission could run
arbitrary JavaScript in every connected volunteer's browser at once —
the "blast radius" of one malicious report is the entire active
volunteer network at that moment, not just one user.

**Attack surface (every free-text field, and every place it's rendered):**
- Report description, location/landmark text, contact notes
- Volunteer comments on a request
- Coordinator broadcast messages
- The "paste raw social media text" relay field
- Display name / profile fields
- Rendering surfaces: live feed cards, map marker popups, request detail
  page, "My Missions" cards, moderation queue, broadcast banner,
  notification previews, CSV export

**Mitigation:**
- **Server-side (defense-in-depth, primary layer):** every free-text
  field is passed through `sanitizePlainText()`
  (`server/src/utils/sanitize.ts`) before it is written to the database.
  This uses `sanitize-html` with an **empty allow-list** — all HTML tags
  and attributes are stripped, which neutralizes `<script>`, `on*` event
  handlers, `javascript:` URIs, `<svg onload>`, `<iframe>`, etc. by
  construction, because none of them can survive having every tag
  removed.
- **Client-side (second, independent layer):** React escapes all text
  content by default. `dangerouslySetInnerHTML` is never used anywhere
  in this codebase for user-submitted content — grep the client `src/`
  directory to confirm. Every card, popup, and detail view renders
  request/comment/broadcast text as a plain `{value}` expression.
- **CSV export:** `csvSafeCell()` neutralizes CSV/formula injection by
  prefixing cells that start with `=`, `+`, `-`, `@`, tab, or CR with a
  single quote.
- **API responses:** always served as `application/json`, so browsers
  never sniff and attempt to render JSON as HTML.

**How to test it live:**
1. Go to **Security Center → Security Test Lab → XSS Test**.
2. Click a preset payload (`<script>alert('XSS')</script>`,
   `<img src=x onerror=alert('XSS')>`, `<svg onload=alert('XSS')>`) or
   type your own.
3. Click **Test Secure Rendering**. The response shows the sanitized
   output (empty, since all markup is stripped) and a `✓ SAFE` verdict.
4. To see it in the actual product: go to **Report an Emergency**, paste
   `<img src=x onerror=alert(1)>` into the description field, and submit.
   Open the request on the Live Dashboard — the payload renders as
   plain, inert text, and no alert ever fires.

---

## 2. Input Validation & Injection Prevention

**Threat:** RescueGrid accepts fast, high-volume, often typo-ridden input
from largely unauthenticated sources during a real crisis. Search/filter
parameters and free-text fields all eventually reach the database.

**Attack surface:** every request body field, every query/filter
parameter, every URL path parameter (`:id`).

**Mitigation:**
- **Schema-based validation on every endpoint** using Zod
  (`server/src/validators/*.ts`). Schemas use `.strict()` so unexpected
  extra fields are rejected outright (prevents mass-assignment).
  Malformed input always gets a `400` with a clear message — it is never
  silently coerced.
- **Parameterized queries everywhere.** `server/src/db/repositories.ts`
  is the *only* place SQL is written in the codebase, and every single
  statement uses `?` placeholders. A value like
  `'; DROP TABLE requests; --` is bound as a literal string parameter by
  better-sqlite3's driver — it can never be interpreted as SQL syntax,
  regardless of its contents.
- **IDOR protection:** every `:id` route re-verifies server-side that the
  requesting user is authorized for that specific resource (e.g. status
  updates check claim ownership or coordinator role; contact info is
  reshaped per-viewer in `requestController.ts`'s `shapeForViewer()`), so
  it can't be bypassed by editing the URL.
- **Strict enums** for `type`, `urgency`, `status` — any out-of-enum
  value is rejected at the validation layer, before it reaches the
  database.
- **Bounded numeric ranges:** `peopleCount` (1–500), `latitude`
  (-90..90), `longitude` (-180..180), pagination `page`/`limit`.

**How to test it live:**
1. Go to **Security Center → Security Test Lab → Injection Test**.
2. Click a preset (`' OR '1'='1`, `"; DROP TABLE requests; --`) or type
   your own.
3. Click **Test Safe Query**. The response shows the database row count
   before and after — unchanged — and a `✓ SAFE` verdict.
4. Try submitting a report with `peopleCount: -50000` via the API
   directly — it's rejected with a `400` before touching the database.

---

## 3. Authentication & Rate Limiting

**Threat:** a bad actor (or simply uncoordinated duplication) can flood
the system with fake reports or brute-force login attempts, burying real
emergencies under noise at exactly the moment noise is most dangerous.

**Mitigation:**
- **Password hashing:** bcrypt, cost factor 12. Passwords are never
  stored or logged in plaintext.
- **JWT-based auth**, 2-hour expiry, delivered via both a bearer header
  and an `httpOnly` cookie.
- **Role-based access control:** `reporter` (anonymous/light),
  `volunteer`, `coordinator`. Role checks happen server-side
  (`requireRole` middleware) on every claim/status/coordinator endpoint
  — never enforced only in the UI.
- **Per-endpoint rate limiting** (`server/src/middleware/rateLimit.ts`):
  report submission (6/min), login (8/10min), registration (10/hour),
  comments (20/min), relay parsing (10/min), and a general API limiter
  (120/min) as a baseline.
- **Honeypot + timing bot-check** on the public report form
  (`server/src/middleware/botCheck.ts`) instead of a CAPTCHA — a hidden
  field real users never fill, plus a rejection of submissions completed
  in under 1.2 seconds (faster than a human can type). This keeps the
  emergency-reporting path fast for someone in genuine distress while
  still blocking scripted spam. **Why this trade-off is deliberate:**
  requiring a full signup before reporting an emergency would cost real
  time in a situation where minutes matter, so the security burden is
  shifted onto rate limiting and validation instead of onto the person
  in danger.
- **Race-condition-safe claiming:** the claim check-and-write happens
  inside a single database transaction, so of two near-simultaneous
  claim attempts, exactly one succeeds and the other gets a clean
  "already claimed" response, never a silent double-claim.
- **Full audit trail:** every status change is logged with who changed
  it and when (`status_logs` table), and every moderation action and
  data export is logged separately.

**How to test it live:**
1. Go to **Security Center → Security Test Lab → Rate Limit Test** and
   click **Simulate Rapid Submission** more than 5 times within 10
   seconds — it flips to `⚠ BLOCKED`.
2. In the real API, hammer `POST /api/auth/login` more than 8 times in
   10 minutes with a wrong password — you'll get `429 Too Many Requests`.
3. Log in as `arjun@rescuegrid.demo` and try to hit
   `GET /api/coordinator/overview` — you'll get a `403`, verified role
   enforcement, not just a hidden UI button.

---

## Security headers & CORS

- **Helmet** sets `Content-Security-Policy`, `X-Content-Type-Options:
  nosniff`, a strict `Referrer-Policy`, and `frame-ancestors: 'none'`
  (clickjacking protection). CSP explicitly allows the OpenStreetMap tile
  domain and the app's own origin for WebSocket/XHR — see
  `server/src/app.ts` for the exact directive list.
- **CORS** is restricted to the configured `FRONTEND_URL` — never `*` —
  with credentials enabled only because the auth flow uses a same-site
  cookie in addition to bearer tokens.

## What is genuinely out of scope here

This is a coordination tool, not a certified life-safety system. It does
not claim end-to-end encryption, does not claim "100% security," and
explicitly is not a replacement for official emergency services — that
disclaimer appears on the landing page, the footer, and the report
confirmation screen.
