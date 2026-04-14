# Architecture notes

This document describes how the EduPlatform backend is structured, how security decisions show up in code, and where the money path is guarded. It is written for engineers who will extend or operate the system, not as a marketing overview.

## System shape

The service is a single Node process built on Express 5. State lives in one SQLite file (see `DATABASE_PATH`). The composition root is `bootstrap()`: it builds a shared `DbContext`, constructs feature modules in a fixed order, mounts routes, then installs the global error handler last so thrown errors become JSON.

There is no separate API gateway or BFF in this repo. CORS and JSON body parsing are configured on the raw Express app (`app.ts`). Everything else routes through module routers under `/auth`, `/courses`, `/sessions`, `/payouts`, and a few top-level paths such as `/me/courses` and `/me/enrollments`.

## Module boundaries and dependencies

Each feature area follows the same internal split:

- **Routes** wire HTTP to controllers and attach Zod validation where we mutate or need empty-body discipline.
- **Controllers** are thin: they read `req`, call one service method, return the unified `{ success, data }` envelope via helpers in `shared/`.
- **Services** hold use-case rules (who may do what, state transitions, when to throw `AppError` subclasses).
- **Repositories** talk to SQLite, mostly through Drizzle. A few hot paths use `better-sqlite3` prepared statements or transactions when Drizzle would be awkward or when we already had raw SQL.

**Users** sit at the bottom of the graph. `users` holds credentials and profile fields; other tables reference `users.id`.

**Auth** depends on the user repository for register and lookup, and on `JwtService` for signing and verifying tokens. It does not import courses or payouts.

**Courses** own the `courses` table and expose list, CRUD-style flows for instructors, plus public read of published material. Nothing in courses imports sessions or enrollments at the repository layer; the course service only knows about courses.

**Enrollments** depend on the course repository to ensure a student only enrolls in a course that exists and is published. They own the `enrollments` table.

**Sessions** depend on both **courses** (ownership and existence) and **enrollments** (business rule: you cannot schedule a session until at least one student is enrolled on that course). The sessions module does not call enrollment *services*; it receives the enrollment repository from the factory so we avoid circular imports and keep the rule in one place (`sessions.service`).

**Payouts** depend on the database only. The payout repository runs SQL that joins `sessions`, `courses`, and `enrollments`. It does not take a dependency on the session *service* because payout eligibility is defined as a query over persisted rows, not as a replay of domain events.

**Dependency direction in practice**: infrastructure (`config/`, `lib/`, `middleware/`) is shared. Feature modules point inward toward repositories and types, not sideways except where we deliberately inject another repository (sessions plus enrollments). There is no dependency injection framework; factories (`*.factory.ts`) are manual wiring tables.

## Auth and authorisation

**Authentication** is JWT bearer tokens. `authenticateMiddleware` reads `Authorization`, verifies the token with a shared secret, and attaches `req.user` with `userId`, `role` (`admin` | `user`), and `type` (`student` | `instructor` | `null` for admins). Missing or bad tokens become `401` with `AppError` semantics.

**Authorisation** is not a central policy engine. It is route-level middleware:

- `requireRole('admin')` for payout approval and rejection, because only admins should move money state.
- `requireType('instructor')` for instructor-only write paths (creating courses, completing sessions, requesting payouts).
- `requireType('student')` for student-only paths such as enrollment.

Services repeat some checks (for example, session list: instructors may not pass another instructor's id). That duplication is intentional at this scale: the router blocks obvious mistakes; the service blocks forged queries if someone bypasses the intended client. If this were a public multi-tenant API with hostile clients, we would push more of that into a single authorisation layer and add integration tests for each role matrix.

The JWT payload is small by design. We do not put names or permissions lists in the token; profile data is loaded through `/auth/me` when needed. That keeps tokens stable when profile fields change and avoids stale permission claims.

## Payout and session invariants

Money in this system is not stored as a wallet balance row. **Balance is derived**: sum of eligible teaching sessions that have not yet been attached to a payout request.

**Eligible session** (see `getEligibleSessions` in the payout repository) means all of the following:

- Session belongs to the requesting instructor.
- Session status is `completed` (a taught class happened from the system's point of view).
- Session has no `payout_request_id` yet (not reserved or paid out in a prior request).
- The course has at least one enrollment row. That condition exists both to match product rules ("no students, no money") and as a safety net if old rows were created before stricter session rules.

Each eligible session contributes the **course price** once, not a pro-rated amount per seat. If you need per-head revenue later, you will need schema and pricing rules beyond what we have today.

**Session creation** enforces "at least one enrollment" in `sessions.service.create` before inserting a row. Without that, instructors could complete empty sessions and inflate balances.

**Completing a session** only allows `scheduled` to `completed`, with an ownership check. Nothing pays out at completion time; completion only makes the row eligible for a future payout batch.

**Creating a payout request** runs in a transaction: insert one `payout_requests` row, then set `payout_request_id` on each included session so those sessions cannot be double-counted. Amount is computed as the sum of per-session course prices at request time from the same eligible set.

**Admin approve** marks the request approved and moves included sessions to status `paid`. **Reject** clears the foreign key back off those sessions so they can be requested again.

Nothing here is an idempotency key or external accounting idempotency. Double-submit of "create request" is mitigated by the fact that the first request locks sessions; a second request sees an empty eligible set and fails with conflict. That is enough for a teaching MVP, not enough for a regulated payments rail.

## Trade-offs and what we would change at 10x

**SQLite and one file** keep operations simple and tests fast. At 10x traffic or 10x team size, we would move to a managed Postgres (or similar), add migrations with explicit versioning instead of "run all SQL files in order", introduce connection pooling, and separate read models if dashboards hammer aggregates.

**Monolith** is easy to reason about and deploy. At scale we would split on natural boundaries: identity, catalog, scheduling, payouts, and admin workflows might become services if release cycles or compliance boundaries demanded it. We would not microservice prematurely; the pain here is still in one database and one deploy unit.

**Derived balance** avoids drift between "wallet table" and reality but makes reporting and reconciliation harder. At scale, expect either ledger-style double-entry with explicit postings on session completion, or an outbox table plus a worker that builds payout batches from events so you can replay and audit.

**JWT without server-side session revocation** keeps the server stateless. At 10x security requirements, add refresh tokens, short-lived access tokens, and a blocklist or session store for forced logout.

**Authorisation scattered across routes and services** is cheap today. At 10x we would centralise policy (OPA, Cedar, or a thin internal DSL) and generate tests from a role matrix so new endpoints do not forget a check.

**Course price on the session at completion time** is not captured; we join current `courses.price`. If prices change mid-term, historical economics get fuzzy. A serious evolution would snapshot price on enrollment or on session row insert.

**Raw SQL in payouts** is clear for joins and transactions but splits the mental model from Drizzle. Either commit to one style or isolate payout SQL behind a small interface and test it heavily so ORM refactors do not silently change money math.

The system is built to be correct for a small platform first, explicit about invariants second, and fancy third. That order is deliberate.
