# PitchMatch build plan

## What users will get
- A mobile-first cricket community app for finding matches and booking local grounds.
- Public ground pages, available slots, opponent requests, and a date/area-filtered match list.
- Ground-owner sign-in, ground and schedule management, booking overview, and shareable booking links.

## Build steps
1. Set up the requested Cloud data, access rules, photo storage, and owner sign-in. Hold profile-specific setup until the pending owner-profile answer.
2. Build the public home, match list, ground booking, confirmation, and opponent-management pages.
3. Build owner sign-in, ground setup, weekly availability, blocked dates, dashboard, and sharing controls.
4. Verify booking rules and the main flows, then check small-phone and desktop layouts.

## Technical details
- Calculate the next 14 days of availability from weekly rules; only create a slot row when its first team books.
- Enforce one slot per ground, date, and start time; use row-level access rules for owner-only changes and public browsing/booking.
- Keep team booking account-free; use a random management token for opponent decisions.
- Use separate TanStack routes for public and owner pages, the project's semantic design tokens, and no fabricated sample bookings.