# GREAT COMFORT SERVICES LLC

Rescue MVP for the private passenger transport booking site.

## What This Is

- Next.js App Router project
- Public home page and booking page
- Server API routes for bookings and contact requests
- Neon/Postgres persistence through `DATABASE_URL`
- Server-side price estimate calculation
- Confirmation page that reads booking data from the database

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `DATABASE_URL` in `.env.local` to a Neon/Postgres connection string.

## Database

The API creates the required tables automatically on first write. The same schema is also included in `db-schema.sql`.

Tables:

- `bookings`
- `contact_requests`

## Deploy

Deploy on Vercel and add this environment variable:

```bash
DATABASE_URL=postgresql://...
```

After deploy, submit a test booking and open the returned confirmation page.
