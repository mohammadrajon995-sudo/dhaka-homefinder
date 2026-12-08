# Supabase setup — Dhaka HomeFinder

This folder contains the database foundation for the production marketplace.

## Important separation

Create a **new Supabase project dedicated to Dhaka HomeFinder**. Do not reuse the existing `technova-rag-chatbot` project: that database belongs to the TechNova RAG chatbot.

## Setup

1. Create a Supabase project using the free plan.
2. Open **SQL Editor → New query**.
3. Copy all of `schema.sql`, run it, and confirm that the tables and policies were created.
4. Open **Authentication → URL Configuration**.
   - Site URL: `https://mohammadrajon995-sudo.github.io/dhaka-homefinder/`
   - Add the same URL to the redirect URL allow-list.
   - For local testing, also add `http://localhost:8000/**`.
5. Open **Project Settings → API** and copy the Project URL and the publishable/anon key. These are intended for browser use only when Row Level Security is enabled.
6. Never put the `service_role` / secret key in `index.html`, JavaScript, GitHub Pages, or any public repository.
7. After creating your first account, use the SQL Editor to promote that account to admin:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users
  where email = 'YOUR_ADMIN_EMAIL'
);
```

Replace the email with the email used for your first HomeFinder admin account. Run this once, while signed in as the project owner in Supabase.

## Tables included

- `profiles`: customer/provider/admin roles and basic profile details
- `service_categories`: bilingual service category catalogue
- `providers`: business profiles, public service areas and review/verification state
- `provider_services`: services and optional BDT price ranges
- `service_requests`: customer enquiries and workflow status
- `provider_reviews`: moderated reviews
- `provider_favorites`: signed-in customer favourites
- `admin_audit_log`: administrative activity history

## Security model

- Row Level Security is enabled on every application table.
- Anonymous visitors can read active categories and published provider/service information.
- Anonymous visitors can submit a service request, but cannot read customer requests.
- Customers can read their own requests and manage their own favourites.
- Providers can submit their own unpublished listing and edit it while it remains unpublished.
- Provider publication, verification changes, request management and review moderation are admin-controlled.
- User-facing profile updates cannot change the user's role.
- Admin role assignment is intentionally performed through the Supabase SQL Editor by the project owner.

## Current integration status

The live website is still a static GitHub Pages frontend. Adding this SQL file does **not** connect the website to Supabase or make forms persistent. The next implementation step is to add the public Supabase client configuration, authentication screens, real provider submission, service-request submission and a protected admin dashboard.

The browser may contain the Supabase Project URL and publishable/anon key. It must never contain the service-role/secret key.
