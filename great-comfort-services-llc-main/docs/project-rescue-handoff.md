# Great Comfort Services LLC - Project Rescue Handoff

Date: 2026-05-25
Current project path: `/home/asforaa/Work/great-comfort-services-llc`
GitHub repo: `git@github.com:Asforaa/great-comfort-services-llc.git`
Production URL: `https://great-comfort-services-llc.vercel.app`
Current branch: `main`

## Current State

This project started as an exported/static frontend bundle and was rescued into a real Next.js project. It is now a Next.js app with a connected Postgres database, server-side booking/contact APIs, admin authentication, a booking flow, a map/routing experience, GitHub version control, and Vercel production deployment.

The project has been moved from the lowercase folder:

- Old path: `/home/asforaa/work/great-comfort-services-llc`
- New path: `/home/asforaa/Work/great-comfort-services-llc`

The local dev server was stopped before the move. No Next dev server is currently running.

## Safety And Initial Inspection

- The original uploaded project archive was inspected before running it.
- It was treated carefully because it came as a zip export.
- The original project was identified as a frontend/static-style app, not a full backend product.
- The original app had browser-side logic and local persistence patterns, including localStorage-style behavior.
- It did not have the production pieces needed for a real booking business: backend APIs, database persistence, auth-protected admin, payment integration, or deployment wiring.
- The brand name found in the code was `GREAT COMFORT SERVICES LLC`.

## Repository And Deployment Work

- Created a proper Next.js app under `/home/asforaa/work/`, later moved to `/home/asforaa/Work/`.
- Initialized Git.
- Created and connected the private GitHub repo:
  - `git@github.com:Asforaa/great-comfort-services-llc.git`
- Connected the project to Vercel.
- Production deployments were verified through the Vercel CLI.
- Current production alias:
  - `https://great-comfort-services-llc.vercel.app`

Main pushed commits from this rescue:

- `ff60a9c` - Build Next.js booking rescue MVP
- `de6c1ea` - Suppress extension hydration mismatch
- `c31545b` - Replace internal rescue copy with customer-facing text
- `fbcd2bd` - Build booking app with admin and route flow
- `e67356c` - Use CARTO booking map flow
- `d64fceb` - Move map attribution to footer

## App Architecture

The app is now organized as a Next.js app with separated frontend, API routes, shared libraries, and UI components.

Important app routes:

- `/` - landing page
- `/book` - booking flow
- `/booking/[id]` - booking confirmation page
- `/admin/login` - admin login
- `/admin` - admin dashboard
- `/api/bookings` - booking creation API
- `/api/contact-requests` - callback/contact request API
- `/api/places/search` - address search API
- `/api/routes/estimate` - route estimate API

Important shared files:

- `src/lib/db.ts` - database connection layer
- `src/lib/admin-auth.ts` - admin auth/session helpers
- `src/lib/geo.ts` - map/route types and formatting helpers
- `src/lib/pricing.ts` - ride estimate pricing logic
- `src/lib/validation.ts` - server-side validation
- `src/lib/brand.ts` - brand/service/vehicle constants

## Database And Backend

- Connected the project to Neon Postgres using environment variables.
- Added database schema support in `db-schema.sql`.
- Booking submissions now go through a server API instead of localStorage.
- Contact/callback requests now go through a server API.
- Booking data includes structured passenger, trip, vehicle, price, route, and coordinate fields.
- Backend route estimation is used for distance/pricing instead of asking users to manually enter miles.

Secrets were not documented in this handoff. They should stay in `.env.local` locally and Vercel environment variables remotely.

Required env keys are documented in `.env.example`:

- `DATABASE_URL`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_HASH`
- `ADMIN_SESSION_SECRET`

## Admin Area

- Created an admin login page.
- Created an authenticated admin dashboard.
- Admin can view stored bookings and contact/callback requests from the database.
- Admin auth uses environment-configured credentials/session secret.
- Admin credentials should not be written into repo docs or committed files.

Later requested idea:

- Put admin under a subdomain once the real domain is connected.
- For now, admin routes exist under the same domain path.

## Landing Page Work

The landing page was redesigned around the Great Comfort brand instead of internal/developer wording.

Changes included:

- Replaced backend/database/admin wording with user-facing transportation copy.
- Used the provided `logo.png`.
- Used the provided landing car image as a background-style hero visual.
- Removed unwanted nav items and simplified the navbar.
- Kept a direct `Book a ride` CTA.
- Added an Uber-like booking CTA component into the hero.
- The hero inputs carry pickup/drop-off values into the booking page.
- Added trust/benefit components under the hero booking CTA:
  - Reliable and punctual
  - Professional drivers
  - Clean and comfortable
  - Safe and secure
  - Transparent pricing
  - Support 24/7

## Booking Flow Work

The old large form was converted into a cleaner ride-booking flow inspired by Uber-style UX.

Booking flow features now include:

- Pickup location input
- Drop-off location input
- Address suggestions
- Pickup schedule picker
- Passenger count selector
- Route search
- Ride option selection
- Passenger information card
- Cash payment placeholder
- Reserve ride button
- Booking confirmation page

Vehicle options:

- Sedan
- SUV
- Van

Vehicle cards use the transparent car images from `public/` where available, both in the fleet section and booking selection UI.

Passenger information was moved later in the flow so trip details come first and the user is not forced through a giant form immediately.

## Calendar And UI Components

- Added shadcn-style UI primitives where useful.
- Added a calendar/date picker component instead of raw default date input behavior.
- Used componentized UI controls for select, popover, calendar, buttons, inputs, cards, badges, dialogs, tables, tabs, textarea, and related pieces.

Relevant UI component folder:

- `src/components/ui/`

## Map, Address Search, And Routing

The map went through several iterations.

Latest decision:

- The project now supports a proper Google Maps Platform setup because a Google Maps API key became available.
- Geoapify was rejected because the free tier is too limited for this use case.
- The previous CARTO/OSM/OSRM stack was replaced by Google Maps JavaScript API, Google Places, and Google Routes API wiring.

Current map stack:

- Map rendering: Google Maps JavaScript API through `@googlemaps/js-api-loader`
- Address search: Google Places Autocomplete API through server API
- Place coordinate resolution: Google Places Place Details through server API
- Route estimation: Google Routes API `computeRoutes` through server API
- Route display: Google map markers and polyline

Current map behavior:

- Shows pickup and drop-off markers.
- Draws the route line after both addresses/coordinates are selected.
- Fits the map bounds to the selected trip.
- Shows route distance and duration badge.
- Saves pickup/drop-off coordinates into the booking payload.
- Uses server-calculated route distance for pricing.

Google Maps attribution is handled by the Google map itself.

Known map caveat:

- Google Maps needs valid API keys, billing, enabled APIs, and correct key restrictions.
- Use separate restricted browser/server keys in production when possible.

## Text And UX Cleanup

Several user-facing wording issues were fixed:

- Removed internal text about database/admin/backend from hero and forms.
- Replaced developer-ish copy with customer-facing private transport wording.
- Changed CTA text like `See prices` to `Book now` where requested.
- Removed extra scheduling notes/passenger count from landing page CTA.
- Removed benefits cards from areas where they felt too heavy.
- Moved benefit cards under the booking CTA instead.
- Simplified navbar items.
- Removed unwanted buttons and sections from the hero.

## Hydration Error Fix

The original local run showed a hydration mismatch caused by browser-extension-injected attributes, specifically a `cz-shortcut-listen` style mismatch on the body.

Fix:

- Added hydration warning suppression where appropriate in `src/app/layout.tsx`.
- This addressed the dev overlay error without changing app behavior.

## Vercel CLI Issue

The Vercel CLI confusion came from installing with `sudo bun add -g vercel`, which put binaries in root's Bun global bin folder, not the normal user shell path.

Vercel CLI was later available and working as:

- `vercel`
- Version observed: `54.4.1`

The project is linked through `.vercel/project.json`.

## Original Roadmap And Planning Docs

Created/updated planning documentation:

- `docs/feature-roadmap-and-redesign.md`

This includes feature roadmap ideas, form redesign direction, map/routing plans, admin direction, and UI component choices.

Saved visual flow references:

- `flow-to-copy/`

This folder contains visual reference material from the Uber-like booking flow screenshots.

## Current Verification Status

Latest checks run successfully after the final map/footer change:

- `npm run lint`
- `npm run build`
- Local `/book` route smoke test
- Local API route estimate smoke test
- Browser smoke test confirmed:
  - map canvas renders
  - route badge appears
  - old attribution overlay/strip is no longer inside the map component

Vercel production was checked after the last push and reported Ready.

Current latest pushed commit:

- `d64fceb` - Move map attribution to footer

## How To Resume Locally

From the new project folder:

```bash
cd /home/asforaa/Work/great-comfort-services-llc
npm run dev
```

Open:

```text
http://localhost:3000
http://localhost:3000/book
```

Useful verification:

```bash
npm run lint
npm run build
git status --short --branch
```

## Important Current Limitations

- No real payment integration yet.
- Cash is currently the only payment placeholder in the booking UI.
- No customer account system yet.
- Admin auth exists, but admin roles/users are still env-based rather than a full user management system.
- Google Maps keys still need to be added locally and in Vercel before full map/search/routing testing.
- No production domain/subdomain routing has been finalized yet.
- No email/SMS notifications yet.
- No calendar dispatch workflow yet.
- No automated E2E test suite yet.

## Recommended Next Steps

1. Add `NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY` and `GOOGLE_MAPS_SERVER_KEY` locally and in Vercel.
2. Enable Maps JavaScript API, Places API, and Routes API in Google Cloud.
3. Add a proper payments provider once the business has a usable card/payment setup.
4. Add email/SMS booking notifications.
5. Add admin booking status changes and notes.
6. Add admin filtering/search/export.
7. Add production domain and optional admin subdomain routing.
8. Add basic E2E tests for:
   - landing to booking handoff
   - address selection
   - route estimate
   - booking save
   - admin login
   - admin booking visibility
9. Revisit pricing rules with real business requirements.
