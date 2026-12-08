# Dhaka HomeFinder

**Every Home Service. Right Around You.**

A mobile-first, bilingual (English/Bangla) home-services discovery directory concept for Dhaka, Bangladesh. Built as a zero-cost static MVP for GitHub Pages.

## Current MVP

- Responsive landing page and nine home-service categories
- Search input and Dhaka area selector
- Interactive Dhaka map using Leaflet + OpenStreetMap
- Map focus for selected areas
- English/Bangla interface toggle
- Provider registration interest via email link
- GitHub Pages deployment workflow

## Important data policy

This first release intentionally contains **no provider listings, phone numbers, ratings, reviews, or verification claims**. The map is an area-exploration map, not a map of available providers. Real provider records should only be added after the source, public contact details, service coverage, and verification status have been reviewed.

A listing must never be described as verified merely because it appears in the directory. Suggested statuses for a future provider database:

- Not Verified
- Pending Review
- Contact Confirmed
- Business Verified
- Rejected

Do not publish private residential addresses. Use public business locations or clearly described service coverage areas.

## Technology

- HTML, CSS and vanilla JavaScript
- [Leaflet](https://leafletjs.com/) map library
- [OpenStreetMap](https://www.openstreetmap.org/) map tiles
- GitHub Pages hosting

External assets are loaded from public CDNs. OpenStreetMap tile usage must follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

## Local preview

Open `index.html` in a browser, or run a simple local server:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deployment

The workflow at `.github/workflows/deploy.yml` builds and publishes the static site to GitHub Pages whenever changes are pushed to `main`.

If Pages has not been enabled for GitHub Actions in the repository, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source.

Expected site URL:

https://mohammadrajon995-sudo.github.io/dhaka-homefinder/

## Roadmap

1. Validate the MVP with Dhaka residents and local providers.
2. Build a reviewed provider dataset with source links and last-reviewed dates.
3. Add directory pages, provider profiles, real map pins, and area/category filters.
4. Add a secure backend for provider submissions, customer requests, moderation, and consent.
5. Add admin tools, analytics, SEO improvements, and service-area coverage management.

## Project

A RAJON NEURAL initiative.