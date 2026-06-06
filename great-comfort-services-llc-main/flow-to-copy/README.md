# Ride Flow Reference

These screenshots are the interaction reference for the booking redesign.

1. `01-landing-hero-see-prices.png` - landing hero with pickup/drop-off and see prices CTA.
2. `02-pickup-time-menu.png` - pickup now / schedule later menu.
3. `03-pickup-address-suggestions.png` - pickup address suggestions.
4. `04-dropoff-address-suggestions.png` - drop-off address suggestions.
5. `05-booking-map-empty.png` - booking page map view before route search.
6. `06-schedule-step.png` - schedule step card.
7. `07-time-dropdown.png` - time selection list.
8. `08-calendar-overlay.png` - calendar overlay.
9. `09-time-after-date.png` - time list after choosing a date.
10. `10-route-map.png` - map with selected pickup/drop-off route.
11. `11-choose-ride.png` - ride option selection and reserve CTA.

Implementation target:
- Landing hero collects pickup, drop-off, pickup timing, and passenger count.
- Clicking "See prices" sends the selected values to `/book`.
- Booking page starts from the map-first ride flow, not the old long form.
- Address search should use real suggestions.
- Selecting addresses should save coordinates.
- The booking page should calculate driving distance, estimate duration, show vehicle prices, and save the final selected booking to the database.
