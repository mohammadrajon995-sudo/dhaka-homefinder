# Dhaka HomeFinder

**Every Home Service. Right Around You.**

A bilingual, mobile-first home-services discovery directory for Dhaka, Bangladesh. Built as a zero-cost static MVP for GitHub Pages.

## Current experience

- Responsive homepage with 24 service categories and English/Bangla interface toggle
- Live search suggestions, popular searches, category suggestions and matching public listings
- Service guides for AC/appliances, electrical, plumbing, cleaning/pest, furniture, moving, painting/renovation, security/technology and general home services
- Search using English, Bangla and common Banglish terms from the provider dataset
- Dhaka area selector with expanded neighbourhood coverage and quick area filters
- Category, area, saved-provider and sort filters
- Provider detail panel with category image, published services, address, phone/email where available, source links, status, Google Maps preview and a practical pre-hiring checklist
- Save/favourite provider list (stored locally in the visitor's browser)
- Leaflet + OpenStreetMap with approximate neighbourhood listing clusters and clickable provider names; each provider profile opens a side-by-side map preview
- Service request builder that prepares a message for the selected provider and lets the visitor copy it or open WhatsApp
- Provider listing request guide that prepares a message for RAJON NEURAL
- Responsive layout, empty-search suggestions and a floating service-request shortcut

## Provider data and trust policy

The current dataset contains 101 public listing leads collected from public business websites, public directory entries and public map listings. These are leads for discovery, **not independently verified recommendations**. Every provider is displayed as **Not Verified**. 76 listings have distinct business-specific photos sourced from provider websites or matching public business pages. The remaining 25 profiles use custom, category-matched service illustrations, clearly labelled as illustrations rather than photographs of the businesses or their staff. A small number of listings display third-party public rating snapshots with their source label and review count. These are not Dhaka HomeFinder ratings and may change. Listings without sourced rating data show no rating. The site does not fabricate customer reviews, prices or availability.

Map markers represent approximate neighbourhood centres, not exact business coordinates or a technician's live location. Where a public listing provides only an area rather than a complete street address, that limitation remains visible in the listing. A service category guide describes common job types; it does not claim that every listed provider offers every item in that guide.

Before upgrading any listing to Contact Confirmed or Business Verified, an administrator must independently contact the business and review relevant evidence. Re-check phone numbers, addresses, active status, service coverage and consent before relying on them. Remove or correct inaccurate listings promptly.

## Important limitations — read before launch

- This is a static frontend. Search filters the bundled provider dataset in the visitor's browser; it does not query a live database.
- Provider favourites are stored only in the visitor's browser using local storage.
- Service request and provider registration tools **prepare text only**. They do not submit data to Dhaka HomeFinder, create bookings, notify an admin or save customer details.
- The service request message can be copied or, when a provider phone is available, opened in WhatsApp for the visitor to review and send themselves.
- No real-time availability, service prices, appointment slots, payment, service-quality guarantees or customer support response times are claimed.
- No user location is accessed. Area filters and map clusters are based on manually configured approximate neighbourhood centres.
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

## Next production milestones

1. Independently call and validate public provider leads; obtain permission where needed.
2. Connect a secure backend such as Supabase with row-level security.
3. Build real provider registration, admin approval, service requests and moderation.
4. Add verified provider profiles, service areas, transparent price ranges and moderated reviews only when evidence exists.
5. Add analytics, SEO pages, abuse reporting, privacy policy and support workflow.

## Project

A RAJON NEURAL initiative.


## Directory expansion — 8 December 2026

The directory has been expanded to 101 public listing leads across appliance repair, electrical, plumbing, cleaning, pest control, moving, interior design, renovation, water purifier and tank services. Ratings and review counts are public listing snapshots where available; unrated providers remain unrated. Business information is not verified by Dhaka HomeFinder. Map markers currently indicate approximate neighbourhood clusters, not exact business coordinates. Confirm provider details directly before hiring.


## Expanded service categories and images

The directory currently has 101 public listing leads across 24 home-service categories. Only business-specific images explicitly marked as verified are shown. Other profiles use a clearly marked unavailable-photo placeholder; no generic category or stock image is presented as that provider's work. Clicking a provider card opens its profile beside a Google Maps search preview. Map results may be approximate and must be checked before travelling. Several categories are still awaiting researched local provider listings; the directory is not an exhaustive register of every Dhaka business.


## Latest directory expansion

The public dataset now contains 101 provider leads across 24 service categories, including electronics, mobile/computer support, solar and generator, glass/aluminium, locksmith, flooring, waterproofing, kitchen, curtains/mosquito nets, septic/drainage and gardening. Provider details and rating snapshots are sourced from public business pages, directories and map listings; they remain unverified by Dhaka HomeFinder. Some businesses may be duplicated across third-party directories, have changed contact details, or no longer operate. Check source links and contact the provider before relying on any listing.


## Provider image sourcing — 9 December 2026

Only business-published photos matched to the provider's own website are displayed as provider images. As of this update, 76 provider profiles have distinct, business-published image assets matched to their listed services: Reliable AC Service Ltd., Saifa Plumbing, QFIX, Emergency Electric and Plumbing Service BD, Pro Movers BD, BasaChange, CCL Interior Design, PacknShift, Bangladesh Pest Control Co., Solaric, Capital PowerTech, RMS Water Tank Cleaning Service, Tank Clean BD, Ahmed Facade Technologies Limited, Kitchen Hood Service Dhaka, Hello Sun, Home Touch Curtain, CurtainCraft, Ashraf Furniture, Asiabiz Technology, Dhaka Cleaners, CleaningBD, Metro Repair Service, Clean Action BD, PestoKil Ltd., Xpert Appliance Service, Healthy Tank BD, Clean Source Limited, Scorpion Services, and Ecofacade Ltd., Geometric Architect & Interiors, WAV Interior / WAV Architects, Water Filter Service BD, Update Interior BD Limited, Barnomala Architects & Interior, Bismillah World Technology, Sumash Care, Sunergy Technologies Ltd., Pack N Move, MSS Management Support Service Ltd., US Pest Control, Euro Window Bangladesh, KAI Aluminium, Kalti Engineering, Eco Bondhu, Compliance BD Ltd., AR Raafi Elevator Company, SM Pest Control, the second Pack N Move listing, SKD Construction Service, Bismillah Laundry and Home Service, HANDITECH — Waterproofing Company, Water Tank Cleaning Bangladesh, Clean Force Limited, US Cleaning Service, Sofa Cleaning BD, Lucky Glass & Thai, Lock Repairing Center, HomeFix BD, DWL Architects & Interior, YASA Laundry Home Service, South Enterprise, Bonoya Plant Nursery, Green Savers, Repair City BD, Dhaka AC Solution, Dhaka AC Service & Repair, Society Tank Clean Service, Window Net, Sony Service Center, TV Parts Bangladesh, Truck Nibo, Shomadhan, and Trust Computer. Other profiles intentionally display a clearly marked unavailable placeholder instead of random or unrelated imagery. A business-published service photo represents the company's service work, not necessarily the named individual technician. Expand image coverage only after matching each image to the correct provider and source.


## Current dataset audit — 9 December 2026

The live source dataset contains **101 provider records across 24 service categories**. All 101 records currently carry the **Not Verified** status. The directory is a collection of public listing leads, not an endorsement or independently verified provider register.

Only **76 of 101** records currently have a business-specific image marked `imageVerified: true`. The remaining 25 profiles intentionally use an unavailable-photo placeholder. Do not replace that placeholder with generic stock photography or another provider's image. Add a provider image only after confirming that the image is published by, or clearly attributable to, the exact business and recording its source.

The project is maintained as a static GitHub Pages site. Changes are reviewed on a feature branch before they are merged into the public site.


## Link safety audit — 9 December 2026

The listed BD Servicing domain was found to show an expired-domain parking page, and the listed GPM TEAM domain was found to serve unrelated adult-content spam. Both website links were withheld from the directory; this is a precaution about the domains, not a conclusion about the businesses. The associated public listing records remain Not Verified and require direct confirmation.
