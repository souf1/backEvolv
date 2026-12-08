# backEvolv: booking API for a Pilates studio

Back end for **Evolv**, a real Pilates studio (client project). The studio managed members,
class packs and bookings by hand over the phone. This API gives the studio's website a single
source of truth: who the members are, how many sessions each one has left, which coach runs
each class, and who has booked which class.

## Data model

![Database schema](ressources/bddEvolv.png)

| Table | Purpose |
|---|---|
| `users` | Studio members, identified by phone number, with a `sessions_left` balance (class packs) |
| `coaches` | Instructors |
| `sessions` | A class: coach, date and time, capacity |
| `user_sessions` | A booking: member × class, with status `pending` → `confirmed` / `cancelled` |

The schema is defined twice: as raw SQL in [`src/db/schema.sql`](src/db/schema.sql) and as a
Prisma schema in [`prisma/schema.prisma`](prisma/schema.prisma), so it can be versioned and migrated.

## API

| Method | Route | Description |
|---|---|---|
| `GET` | `/health` | Service and database health (returns 503 if the database can't be reached) |
| `POST` | `/register` | Register a member. Input is validated with Zod (name length, E.164 phone number). Returns 400 if the phone number is already registered |
| `GET` | `/users` | List members |

```bash
curl -X POST localhost:3000/register \
  -H 'Content-Type: application/json' \
  -d '{"first_name":"Ada","last_name":"Lovelace","phone_number":"+33612345678"}'
```

## Stack

- **[Bun](https://bun.sh)**: runtime and HTTP server (`Bun.serve`) with a small route table and no framework
- **Supabase / PostgreSQL**: hosted database
- **Prisma**: schema and migrations
- **Zod**: request validation

```
src/
  server.ts          # HTTP server, CORS, routing, error handling
  routes/            # route table per domain
  controllers/       # business logic
  validators/        # Zod schemas
  db/                # Supabase client, health check, SQL schema
```

## Run it locally

```bash
bun install
cp .env.example .env   # fill in DATABASE_URL, DIRECT_URL, SUPABASE_URL, SUPABASE_ANON_KEY
bun run dev            # http://localhost:3000
```

The server refuses to start if a required environment variable is missing.

## Roadmap

- [ ] Booking endpoints: list classes, book or cancel a class, enforce capacity and `sessions_left` in a transaction
- [ ] Coach and admin endpoints
- [ ] Authentication (phone number one-time code)
- [ ] Remove personal data from logs and lock CORS to the studio's domain
- [ ] Tests and a CI pipeline
