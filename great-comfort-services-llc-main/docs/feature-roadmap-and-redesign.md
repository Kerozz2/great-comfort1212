# Great Comfort Services Feature Roadmap and Redesign Notes

This file captures the next product changes discussed after the static HTML rescue. The current app is a real Next.js + Neon MVP, but the booking experience should move from a big manual form into a route-first transport booking flow.

## Full Feature List to Add or Change

### 1. Route-first booking flow

- Replace the current long form order with a simpler customer journey:
  - Pickup address.
  - Drop-off address.
  - Optional stops.
  - Trip date and time.
  - One-way or round-trip.
  - Vehicle choice.
  - Passenger information.
  - Review and submit.
- Keep passenger details near the end so the customer sees the trip shape and estimate before entering personal information.
- Remove customer-facing manual distance entry once routing is live.
- Keep manual distance and price override only for admin use.

### 2. Landing page hero booking starter

- Replace the right-side hero feature cards with a compact booking starter.
- The first visual pass should collect:
  - Booking type: regular trip, short distance, special event.
  - Pickup address.
  - Drop-off address.
  - Pickup date.
  - Pickup time.
  - Passenger count.
  - Vehicle choice.
- The hero starter should continue into `/book` with query params so the main booking form can start prefilled.
- This is the first part of the form redesign, not the final routed booking engine.

### 3. Address search and map view

- Bring back a real map view, but not as a dummy visual.
- Customer should type an address and see address suggestions.
- When an address is selected, save:
  - Display address.
  - Latitude.
  - Longitude.
  - Provider id or metadata if available.
- Show pickup and drop-off markers on the map.
- Show optional stop markers.
- Draw a route line based on real road routing, not a straight line.
- Fit the map bounds to all selected points.
- Store route geometry or encoded polyline if the routing provider returns it.

### 4. Real driving distance and pricing

- Stop relying on customer-entered miles.
- Backend should calculate driving distance and duration from selected coordinates.
- Backend should be the pricing source of truth.
- Pricing should use:
  - Vehicle base price.
  - Included mileage.
  - Extra miles.
  - Included waiting time.
  - Extra waiting time.
  - Round-trip rules.
  - Admin override if needed.
- Save calculated distance, duration, estimate, and price breakdown with the booking.
- Show the customer an estimate with clear wording that final confirmation still comes from the team if needed.

### 5. Provider strategy for geocoding and routing

- Do not use public Nominatim directly for production autocomplete.
- Use one of these production approaches:
  - Paid/provider-hosted geocoding with autocomplete support.
  - Self-hosted Nominatim behind our own API.
  - Server-side proxy with caching only if the policy and volume allow it.
- Use a routing provider for real driving distance:
  - OSRM, Valhalla, GraphHopper, OpenRouteService, Mapbox Directions, or similar.
- Keep provider calls server-side when possible so keys and pricing logic are not exposed.
- Add caching for repeated address and route lookups.

### 6. Database schema expansion

- Add structured route fields to bookings:
  - pickup_address.
  - pickup_lat.
  - pickup_lng.
  - dropoff_address.
  - dropoff_lat.
  - dropoff_lng.
  - stops jsonb.
  - route_distance_miles.
  - route_duration_minutes.
  - route_geometry.
  - pricing_breakdown jsonb.
  - quote_override_cents.
  - quote_notes.
- Keep current `details` jsonb for compatibility during migration, then gradually move important fields into structured columns.

### 7. Admin page

- Create `/admin` now for local/internal use.
- Admin should list bookings and callback requests from Neon.
- Admin should support:
  - Updating booking status.
  - Setting or overriding quote amount.
  - Marking contact requests as new, contacted, booked, or closed.
  - Viewing passenger contact details.
  - Viewing route/trip details.
- Later, when a real domain is connected, route `admin.<domain>` to the same admin page via Next middleware and Vercel domain configuration.
- Before deploying admin publicly, add real authentication.

### 8. Admin authentication and production safety

- Immediate local route can work without auth in development.
- Production should require an admin session login backed by secure env vars or a proper auth provider.
- Better final options:
  - Clerk.
  - Auth.js.
  - Vercel password protection for a temporary stage.
  - Custom admin login with hashed password and session cookie.
- Admin mutations must be protected server-side, not only hidden in the UI.

### 9. Booking confirmation redesign

- Keep the current server-backed confirmation page.
- Improve it into a clean receipt-style view:
  - Trip ID.
  - Passenger info.
  - Pickup/drop-off.
  - Route distance.
  - Vehicle.
  - Estimate.
  - Status.
  - What happens next.
- Add "Book another trip" and "Contact us" actions.

### 10. Visual system and components

- Move customer-facing UI to shadcn/ui primitives.
- Keep brand colors:
  - Navy: `#0A2647`.
  - Gold: `#D4AF37`.
  - Soft background: `#F8F9FA`.
- Use clean booking/product UI, not marketing cards everywhere.
- Use SVG or image-based vehicle visuals for sedan, SUV, and van.
- Use icon buttons and segmented controls where they fit naturally.
- Keep text compact, readable, and mobile-safe.

### 11. Payment integration later

- Add payments only after route pricing and admin quote flow are clear.
- Likely Stripe Checkout or Payment Links.
- Needed decisions:
  - Pay full amount online or deposit only.
  - Capture payment immediately or after admin confirmation.
  - Cancellation/refund policy.
  - Whether short trips remain quote-only.

### 12. Notifications later

- Send admin email/SMS when booking is created.
- Send customer email/SMS confirmation.
- Add status-change notification from admin actions.
- Providers to evaluate:
  - Resend or Postmark for email.
  - Twilio for SMS.

## Quick Run: Current Redesign Changes to Make

### 1. Initialize shadcn/ui

- Add shadcn configuration to the project.
- Add reusable UI primitives:
  - Button.
  - Card.
  - Input.
  - Label.
  - Select.
  - Textarea.
  - Badge.
  - Tabs.
  - Table.
  - Alert.
  - Separator.
  - Dialog.
  - Calendar.
  - Popover.
- Keep using Lucide icons for buttons and controls.

### 2. Replace hero right-side cards

- Remove the three written feature cards from the hero right side.
- Add a compact "Start your trip" booking widget.
- Use shadcn Card, Button, Input, Select, Label, and Badge.
- Make the widget feel like the first step of the booking flow:
  - Pickup.
  - Drop-off.
  - Date.
  - Time.
  - Passengers.
  - Vehicle.
  - Continue button.

### 3. Connect hero widget to booking page

- Submit the hero widget as a GET flow to `/book`.
- Send selected values in query params.
- Prefill the main booking form from those query params.
- Do not use localStorage.

### 4. Create admin route now

- Add `/admin`.
- Add `/admin/login`.
- Protect admin with a signed HttpOnly session cookie.
- Store the admin account in env vars for the first production-safe version.
- Fetch recent bookings and contact requests from Neon.
- Show them in shadcn tables.
- Add forms to update booking/contact statuses.
- Add quote override input for bookings.
- Make it functional locally.
- Redirect unauthenticated users to the login page.

### 5. Keep map/routing as the next implementation phase

- Do not fake route distance in this quick pass.
- Keep manual miles on the full booking form temporarily.
- After visual approval, implement provider-backed address search and route pricing.

## Components and Libraries to Review Visually

### Already added now

- `shadcn/ui` with Radix-based components.
- `lucide-react` icons.
- Tailwind CSS v4.

### shadcn/ui components for the first visual pass

- `Button`: primary CTAs, admin actions, route-start actions.
- `Card`: hero booking widget, booking panels, admin sections.
- `Input`: pickup, drop-off, date, time, quote override.
- `Label`: accessible form labels.
- `Select`: passenger count, vehicle choice, status changes.
- `Badge`: booking type labels, status labels, small state indicators.
- `Tabs`: future booking step sections and admin bookings/contact split.
- `Table`: admin booking and contact request lists.
- `Alert`: admin safety notices and empty states.
- `Separator`: visual grouping inside dense panels.
- `Dialog`: future booking review and admin detail modals.

### Components to add for the real map/search phase

- `Popover` and `Command`: address autocomplete suggestion UI.
- `Skeleton`: route-loading and quote-loading states.
- `Sheet`: mobile trip summary or admin detail drawer.
- `Calendar`: nicer date picking if the native date input feels weak.

### Map and routing libraries to review before implementation

- `react-leaflet` + `leaflet`: map rendering and markers.
- Routing provider options:
  - OSRM for route distance/duration.
  - Valhalla if we want more control.
  - GraphHopper or OpenRouteService for hosted routing.
  - Mapbox Directions if we choose a paid commercial provider.
- Geocoding/autocomplete options:
  - Self-hosted Nominatim.
  - LocationIQ.
  - Mapbox Search.
  - MapTiler Geocoding.

## Current Risk Notes

- Public Nominatim should not be used as direct client-side autocomplete in production.
- Admin must not be deployed publicly without authentication.
- Manual miles are only acceptable as a temporary rescue-stage input.
- Payment should wait until route pricing and admin quote rules are settled.
