# Dhaka HomeFinder — Directory growth & monetization

## Directory model
Dhaka HomeFinder remains a discovery directory. It does not process bookings, payments, service requests or provider accounts.

## Promotion pricing (launch-test prices; not a guaranteed market rate)
- Free listing: basic public directory entry.
- Featured: proposed BDT 499/month.
- Premium: proposed BDT 999/month.
- Sponsored banner: proposed from BDT 1,500/month.

These are experimental launch prices. Do not promise visitor numbers, leads or sales. Clearly label every paid placement as Sponsored/Paid placement. Never sell a verification badge: verification requires independent evidence and review.

## Activate a paid placement
Open `index.html` and find:
```js
window.DHF_DIRECTORY_CONFIG = { sponsoredIds: [], featuredIds: [] };
```
Add the exact provider IDs from `providers.js` to the relevant array only after payment and an agreed campaign period. Example:
```js
window.DHF_DIRECTORY_CONFIG = {
  sponsoredIds: ["dh-003"],
  featuredIds: ["dh-008"]
};
```
The sponsored array receives the explicit "Sponsored · Paid placement" label. Featured IDs receive "Featured listing". Do not promote an unreviewed listing as verified.

## Analytics limitation
The built-in Directory Insights page stores aggregate interaction counts in localStorage on the visitor's own browser. It is useful for checking the interface during testing, but it is NOT site-wide analytics and cannot tell the owner how many visitors across the internet viewed or clicked listings. It does not transmit visitor data to a server. For real site-wide reports, configure a privacy-noticed analytics provider and insert its own site measurement ID only after the owner creates the account and agrees to its privacy settings.

## SEO included
- Canonical URL, robots meta, Open Graph URL and Twitter card metadata.
- WebSite JSON-LD structured data.
- robots.txt and an XML sitemap for the current homepage.
- Existing category/area filters and internal directory navigation remain client-side; dedicated indexable category/area landing pages are a future SEO expansion.

## Static hosting constraints
This project remains on GitHub Pages. There is no server-side admin account, central analytics database, payment gateway or automatic subscription renewal.
