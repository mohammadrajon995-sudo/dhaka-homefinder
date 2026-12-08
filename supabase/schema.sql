-- Dhaka HomeFinder production database foundation
-- Run in a NEW Supabase project dedicated to Dhaka HomeFinder.
-- Never put the service_role key in browser code.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer','provider','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_bn text not null,
  description_en text,
  description_bn text,
  icon text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.providers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  business_name text not null,
  slug text unique,
  description text,
  public_phone text not null,
  whatsapp_phone text,
  public_email text,
  website_url text,
  address_public text,
  area text not null,
  service_areas text[] not null default '{}',
  latitude double precision,
  longitude double precision,
  verification_status text not null default 'not_verified'
    check (verification_status in ('not_verified','pending_review','contact_confirmed','business_verified','rejected')),
  is_published boolean not null default false,
  featured_until timestamptz,
  source_url text,
  verification_notes text,
  verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (latitude is null or latitude between -90 and 90),
  check (longitude is null or longitude between -180 and 180)
);

create index if not exists providers_area_idx on public.providers (area);
create index if not exists providers_status_idx on public.providers (verification_status, is_published);
create index if not exists providers_owner_idx on public.providers (owner_id);

-- Public views expose only fields intended for visitors.
-- Internal ownership and verification notes remain protected in base tables.
create or replace view public.public_providers
with (security_invoker = true)
as
select id, business_name, slug, description, public_phone, whatsapp_phone,
       public_email, website_url, address_public, area, service_areas,
       latitude, longitude, verification_status, verified_at, source_url,
       created_at, updated_at
from public.providers
where is_published = true and verification_status <> 'rejected';

create table if not exists public.provider_services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  category_id uuid references public.service_categories(id) on delete set null,
  service_name text not null,
  description text,
  price_min_bdt numeric(12,2),
  price_max_bdt numeric(12,2),
  price_note text,
  created_at timestamptz not null default now(),
  check (price_min_bdt is null or price_min_bdt >= 0),
  check (price_max_bdt is null or price_max_bdt >= 0),
  check (price_min_bdt is null or price_max_bdt is null or price_max_bdt >= price_min_bdt)
);
create index if not exists provider_services_provider_idx on public.provider_services (provider_id);
create index if not exists provider_services_category_idx on public.provider_services (category_id);

create or replace view public.public_provider_services
with (security_invoker = true)
as
select s.id, s.provider_id, s.category_id, s.service_name, s.description,
       s.price_min_bdt, s.price_max_bdt, s.price_note, s.created_at
from public.provider_services s
join public.providers p on p.id = s.provider_id
where p.is_published = true and p.verification_status <> 'rejected';

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id) on delete set null,
  provider_id uuid references public.providers(id) on delete set null,
  category_id uuid references public.service_categories(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  area text not null,
  address_details text,
  service_title text not null,
  problem_description text not null,
  preferred_at timestamptz,
  status text not null default 'new'
    check (status in ('new','reviewed','assigned','accepted','completed','cancelled','rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists service_requests_provider_idx on public.service_requests (provider_id, status);
create index if not exists service_requests_customer_idx on public.service_requests (customer_id, created_at desc);
create index if not exists service_requests_created_idx on public.service_requests (created_at desc);

create table if not exists public.provider_reviews (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  service_request_id uuid references public.service_requests(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  review_text text,
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending','approved','rejected')),
  moderator_notes text,
  created_at timestamptz not null default now(),
  unique (customer_id, service_request_id)
);
create index if not exists provider_reviews_provider_idx on public.provider_reviews (provider_id, moderation_status);

create table if not exists public.provider_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider_id uuid not null references public.providers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, provider_id)
);

create table if not exists public.admin_audit_log (
  id bigint generated always as identity primary key,
  admin_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.is_homefinder_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
drop trigger if exists providers_set_updated_at on public.providers;
create trigger providers_set_updated_at before update on public.providers
for each row execute function public.set_updated_at();
drop trigger if exists service_requests_set_updated_at on public.service_requests;
create trigger service_requests_set_updated_at before update on public.service_requests
for each row execute function public.set_updated_at();

create or replace function public.handle_new_homefinder_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_homefinder on auth.users;
create trigger on_auth_user_created_homefinder
after insert on auth.users
for each row execute function public.handle_new_homefinder_user();

alter table public.profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.providers enable row level security;
alter table public.provider_services enable row level security;
alter table public.service_requests enable row level security;
alter table public.provider_reviews enable row level security;
alter table public.provider_favorites enable row level security;
alter table public.admin_audit_log enable row level security;

drop policy if exists "Public reads active categories" on public.service_categories;
create policy "Public reads active categories" on public.service_categories
for select to anon, authenticated using (is_active = true);
drop policy if exists "Admins manage categories" on public.service_categories;
create policy "Admins manage categories" on public.service_categories
for all to authenticated using (public.is_homefinder_admin()) with check (public.is_homefinder_admin());

drop policy if exists "Users read own profile or admins read all" on public.profiles;
create policy "Users read own profile or admins read all" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_homefinder_admin());
drop policy if exists "Users update own basic profile" on public.profiles;
create policy "Users update own basic profile" on public.profiles
for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles" on public.profiles
for all to authenticated using (public.is_homefinder_admin()) with check (public.is_homefinder_admin());

drop policy if exists "Public reads published providers" on public.providers;
create policy "Public reads published providers" on public.providers
for select to anon using (is_published = true and verification_status <> 'rejected');
drop policy if exists "Public reads services of published providers" on public.provider_services;
create policy "Public reads services of published providers" on public.provider_services
for select to anon using (
  exists (select 1 from public.providers p
          where p.id = provider_id and p.is_published = true
            and p.verification_status <> 'rejected')
);
drop policy if exists "Provider reads own profile" on public.providers;
create policy "Provider reads own profile" on public.providers
for select to authenticated using (owner_id = auth.uid());
drop policy if exists "Provider submits own listing" on public.providers;
create policy "Provider submits own listing" on public.providers
for insert to authenticated
with check (owner_id = auth.uid() and is_published = false and verification_status in ('not_verified','pending_review'));
drop policy if exists "Provider edits own unpublished listing" on public.providers;
create policy "Provider edits own unpublished listing" on public.providers
for update to authenticated
using (owner_id = auth.uid() and is_published = false)
with check (owner_id = auth.uid() and is_published = false and verification_status in ('not_verified','pending_review'));
drop policy if exists "Admins manage providers" on public.providers;
create policy "Admins manage providers" on public.providers
for all to authenticated using (public.is_homefinder_admin()) with check (public.is_homefinder_admin());

drop policy if exists "Public reads services of published providers" on public.provider_services;
create policy "Public reads services of published providers" on public.provider_services
for select to anon, authenticated
using (exists (select 1 from public.providers p where p.id = provider_id and p.is_published = true and p.verification_status <> 'rejected'));
drop policy if exists "Providers manage own services" on public.provider_services;
create policy "Providers manage own services" on public.provider_services
for all to authenticated
using (exists (select 1 from public.providers p where p.id = provider_id and p.owner_id = auth.uid() and p.is_published = false))
with check (exists (select 1 from public.providers p where p.id = provider_id and p.owner_id = auth.uid() and p.is_published = false));
drop policy if exists "Admins manage provider services" on public.provider_services;
create policy "Admins manage provider services" on public.provider_services
for all to authenticated using (public.is_homefinder_admin()) with check (public.is_homefinder_admin());

drop policy if exists "Customers create service requests" on public.service_requests;
create policy "Customers create service requests" on public.service_requests
for insert to anon, authenticated
with check (
  status = 'new'
  and (customer_id is null or customer_id = auth.uid())
);
drop policy if exists "Customers read own requests" on public.service_requests;
create policy "Customers read own requests" on public.service_requests
for select to authenticated using (customer_id = auth.uid());
drop policy if exists "Assigned providers read requests" on public.service_requests;
create policy "Assigned providers read requests" on public.service_requests
for select to authenticated
using (exists (select 1 from public.providers p where p.id = provider_id and p.owner_id = auth.uid()));
drop policy if exists "Admins manage service requests" on public.service_requests;
create policy "Admins manage service requests" on public.service_requests
for all to authenticated using (public.is_homefinder_admin()) with check (public.is_homefinder_admin());

drop policy if exists "Public reads approved reviews" on public.provider_reviews;
create policy "Public reads approved reviews" on public.provider_reviews
for select to anon, authenticated using (moderation_status = 'approved');
drop policy if exists "Customers submit pending reviews" on public.provider_reviews;
create policy "Customers submit pending reviews" on public.provider_reviews
for insert to authenticated
with check (customer_id = auth.uid() and moderation_status = 'pending');
drop policy if exists "Customers read own reviews" on public.provider_reviews;
create policy "Customers read own reviews" on public.provider_reviews
for select to authenticated using (customer_id = auth.uid());
drop policy if exists "Admins moderate reviews" on public.provider_reviews;
create policy "Admins moderate reviews" on public.provider_reviews
for all to authenticated using (public.is_homefinder_admin()) with check (public.is_homefinder_admin());

drop policy if exists "Users manage own favorites" on public.provider_favorites;
create policy "Users manage own favorites" on public.provider_favorites
for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Admins read audit log" on public.admin_audit_log;
create policy "Admins read audit log" on public.admin_audit_log
for select to authenticated using (public.is_homefinder_admin());
drop policy if exists "Admins write audit log" on public.admin_audit_log;
create policy "Admins write audit log" on public.admin_audit_log
for insert to authenticated with check (public.is_homefinder_admin());

grant usage on schema public to anon, authenticated;
grant select on public.service_categories to anon, authenticated;
revoke all on public.providers, public.provider_services from anon;
grant select (id, business_name, slug, description, public_phone, whatsapp_phone,
              public_email, website_url, address_public, area, service_areas,
              latitude, longitude, verification_status, verified_at, source_url,
              is_published, created_at, updated_at) on public.providers to anon;
grant select (id, provider_id, category_id, service_name, description,
              price_min_bdt, price_max_bdt, price_note, created_at)
on public.provider_services to anon;
grant select on public.public_providers, public.public_provider_services to anon, authenticated;
grant select on public.providers, public.provider_services to authenticated;
grant select on public.provider_reviews to anon, authenticated;
grant insert on public.service_requests to anon, authenticated;
-- Users may update only basic profile fields; role is intentionally not client-editable.
revoke insert, update on public.profiles from authenticated;
grant update (full_name, phone, updated_at) on public.profiles to authenticated;
grant select, insert, update on public.providers, public.provider_services to authenticated;
grant insert, update, delete on public.service_categories to authenticated;
grant select, insert, update, delete on public.provider_reviews to authenticated;
grant select, insert, update, delete on public.provider_favorites to authenticated;
grant select, insert, update on public.service_requests to authenticated;
grant select, insert on public.admin_audit_log to authenticated;

insert into public.service_categories (slug, name_en, name_bn, description_en, icon, sort_order)
values
 ('ac-appliance','AC & Home Appliance Repair','এসি ও হোম অ্যাপ্লায়েন্স','AC, refrigerator, washing machine and appliance services.','❄',1),
 ('electrical','Electrical Services','ইলেকট্রিক্যাল সার্ভিস','Wiring, switches, lighting and electrical repair.','⚡',2),
 ('plumbing','Plumbing & Water Services','প্লাম্বিং ও পানির কাজ','Leaks, pipes, drains, pumps and sanitary work.','🚰',3),
 ('cleaning-pest','Cleaning & Pest Control','ক্লিনিং ও পেস্ট কন্ট্রোল','Home cleaning, deep cleaning and pest control.','✳',4),
 ('carpentry-furniture','Carpentry & Furniture','কাঠমিস্ত্রি ও ফার্নিচার','Furniture repair, assembly and carpentry.','🪑',5),
 ('moving-installation','Moving & Installation','বাসা বদল ও ইনস্টলেশন','Home shifting, packing and installation.','🚚',6),
 ('painting-renovation','Painting & Renovation','পেইন্টিং ও সংস্কার','Painting, renovation and home repairs.','🖌',7),
 ('security-technology','Security & Technology','সিকিউরিটি ও টেকনোলজি','CCTV, Wi-Fi and smart-home setup.','📷',8),
 ('general-home','General Home Services','অন্যান্য হোম সার্ভিস','Handyman and general home maintenance.','⌂',9)
on conflict (slug) do update set
 name_en = excluded.name_en,
 name_bn = excluded.name_bn,
 description_en = excluded.description_en,
 icon = excluded.icon,
 sort_order = excluded.sort_order;
