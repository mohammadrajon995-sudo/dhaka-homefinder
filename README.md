# Dhaka HomeFinder

**Every Home Service. Right Around You.**

A bilingual, mobile-first home-services discovery directory for Dhaka, Bangladesh. Built as a zero-cost static MVP for GitHub Pages.

## Current MVP

- Responsive homepage and nine service categories
- Functional service keyword search (English, Bangla and common Banglish aliases)
- Area and category filters
- 13 public business listing leads across AC/appliance repair, electrical, plumbing, cleaning/pest control, furniture repair and security technology
- Provider cards with published phone, address, business website and source links where available
- Leaflet + OpenStreetMap map focused on Dhaka and supported neighbourhoods
- Map clusters grouped by approximate neighbourhood, synchronized with current search filters
- Search-this-area action and map/list navigation
- English/Bangla interface toggle
- GitHub Pages deployment workflow

## Provider data and trust policy

Provider details are transcribed from public business websites, public directory entries, and public map listings. They are leads for discovery, **not independently verified recommendations**. Every provider is displayed as **Not Verified**. The site does not publish ratings or reviews as its own claims.

Map markers represent approximate neighbourhood centres, not exact business coordinates or a technician's live location. Where a public listing provides only an area rather than a complete street address, that limitation is shown in the card.

Before upgrading any listing to Contact Confirmed or Business Verified, an administrator must independently contact the business and review the relevant evidence. Re-check phone numbers, addresses, active status, service coverage and consent before relying on them. Remove or correct inaccurate listings promptly.

## Important limitations

- This is still a static frontend. Search filters the bundled public listing data in the browser; it does not query a live database.
- Provider registration and customer service-request submission are not connected to a backend yet.
- No customer personal data is collected or transmitted by the current forms.
- No real-time availability, service prices, appointment slots, warranties or service-quality guarantees are claimed.
- The map uses OpenStreetMap tiles and requires an internet connection. Follow the [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

## Technology

- HTML, CSS and vanilla JavaScript
- Leaflet 1.9.4
- OpenStreetMap
- Static provider dataset in `providers.js`
- GitHub Pages

## Local preview

Open `index.html` in a browser, or run:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deployment

The workflow at `.github/workflows/deploy.yml` deploys the static site to GitHub Pages when changes are pushed to `main`.

Live site: https://mohammadrajon995-sudo.github.io/dhaka-homefinder/

## Next development steps

1. Manually call and validate each public provider lead.
2. Obtain provider permission before publishing additional business contact details or logos where required.
3. Build a secure backend and admin review workflow (Supabase or another suitable service).
4. Connect provider registration, service requests, duplicate prevention and moderation.
5. Add full provider profiles, SEO pages, analytics and automated data refresh.

## Project

A RAJON NEURAL initiative.
