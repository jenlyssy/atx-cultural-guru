# ATX Cultural Guru

A mobile-friendly Austin and Hill Country cultural events guide curated by Celeste Marlowe.

The public site contains only public event information. Personal calendars, attendance history, ratings, preference profiles, and recommendation data must never be committed to this repository.

## Publishing

- `index.html` is the complete standalone site.
- `location-filter.css` and `location-filter.js` provide the public city/ZIP/address search, radius filtering, and event map.
- `rolling-days.js` removes dates that have passed in Central Time, keeps today at the top, and rolls the page forward without requiring a reload.
- Add every newly published venue to `venueLocations` in `location-filter.js`; use the precise public venue location so radius results stay trustworthy. `areaLocations` is only a fallback for known neighborhoods or towns.
- `/Users/jenniferlyssy/.openclaw/workspace-celeste-marlowe/scripts/publish-austin-events-site.sh` injects the location controls, dated week configuration, and asset links whenever it replaces the weekly `index.html`.
- A push to `main` deploys the site from the repository root through GitHub Pages.
- The page remains readable when JavaScript is unavailable; JavaScript adds search and filtering.

## Privacy boundary

Allowed: public venue names, public event details, public ticket links, weather notes, and source coverage.

Prohibited: names of the household, personal schedules, calendar data, contact details, attendance or feedback history, preference weights, credentials, and internal access/error details.

