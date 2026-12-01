-- LANDTRUST schema foundation.
-- This migration is intentionally not executed by the frontend and imports no data.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'buyer' check (role in ('buyer', 'seller', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique,
  seller_id uuid references public.profiles(id) on delete set null,
  seller_demo_id text,
  title text not null,
  state text not null,
  district text not null,
  city text,
  plot_number text,
  property_type text not null check (property_type in ('Residential', 'Agricultural', 'Commercial', 'Mixed use')),
  plot_area numeric(14, 2),
  area_unit text not null default 'sq. ft.',
  frontage numeric(14, 2),
  depth numeric(14, 2),
  dimension_unit text default 'ft.',
  plot_shape text,
  location_description text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  asking_price numeric(18, 2),
  currency_code text not null default 'INR' check (char_length(currency_code) = 3),
  description text,
  status text not null default 'Draft' check (status in ('Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected')),
  rejection_reason text,
  demo_status_label text,
  is_demo boolean not null default true,
  demo_created_at_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null,
  constraint properties_positive_area check (plot_area is null or plot_area > 0),
  constraint properties_positive_frontage check (frontage is null or frontage > 0),
  constraint properties_positive_depth check (depth is null or depth > 0),
  constraint properties_valid_coordinates check (
    (latitude is null and longitude is null)
    or (latitude between -90 and 90 and longitude between -180 and 180)
  )
);

create table if not exists public.property_documents (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  document_type text not null check (document_type in ('sale_deed', 'land_record', 'tax_receipt', 'survey_map', 'other')),
  storage_path text,
  original_filename text,
  mime_type text,
  file_size bigint,
  status text not null default 'Pending' check (status in ('Pending', 'Reviewed', 'Missing', 'Needs Correction')),
  demo_status_label text,
  review_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  unique (property_id, document_type),
  constraint property_documents_positive_size check (file_size is null or file_size >= 0)
);

create table if not exists public.ownership_history (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  owner_profile_id uuid references public.profiles(id) on delete set null,
  owner_display_name text,
  from_date date,
  to_date date,
  source_document_id uuid references public.property_documents(id) on delete set null,
  source_note text,
  review_status text not null default 'Unreviewed' check (review_status in ('Unreviewed', 'Reviewed', 'Needs Correction')),
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  constraint ownership_history_valid_dates check (to_date is null or from_date is null or to_date >= from_date)
);

create table if not exists public.saved_properties (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (buyer_id, property_id)
);

create table if not exists public.property_reviews (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete restrict,
  decision text not null check (decision in ('Approved', 'Rejected', 'Needs Correction')),
  reason text,
  review_notes text,
  created_at timestamptz not null default now(),
  constraint property_reviews_rejection_reason check (decision <> 'Rejected' or nullif(trim(reason), '') is not null)
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid references public.profiles(id) on delete set null,
  message text not null,
  status text not null default 'New' check (status in ('New', 'Open', 'Replied', 'Closed')),
  seller_response text,
  created_at timestamptz not null default now(),
  responded_at timestamptz
);

create table if not exists public.verification_reports (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  requested_by uuid not null references public.profiles(id) on delete cascade,
  report_number text not null unique,
  status text not null default 'Draft' check (status in ('Draft', 'Generated', 'Needs Review')),
  summary text,
  disclaimer_version text not null default 'demo-v1',
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  generated_at timestamptz
);

create table if not exists public.verification_report_checks (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.verification_reports(id) on delete cascade,
  check_type text not null,
  status text not null check (status in ('Available', 'Missing', 'Needs Review', 'Not Checked')),
  notes text,
  source_document_id uuid references public.property_documents(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (report_id, check_type)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

create index if not exists properties_seller_id_idx on public.properties (seller_id);
create index if not exists properties_location_idx on public.properties (state, district, city);
create index if not exists properties_status_idx on public.properties (status);
create index if not exists property_documents_property_id_idx on public.property_documents (property_id);
create index if not exists ownership_history_property_id_idx on public.ownership_history (property_id);
create index if not exists property_reviews_property_id_idx on public.property_reviews (property_id);
create index if not exists enquiries_property_id_idx on public.enquiries (property_id);
create index if not exists enquiries_buyer_id_idx on public.enquiries (buyer_id);
create index if not exists verification_reports_property_id_idx on public.verification_reports (property_id);
create index if not exists activity_logs_created_at_idx on public.activity_logs (created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists properties_set_updated_at on public.properties;
create trigger properties_set_updated_at
before update on public.properties
for each row execute function public.set_updated_at();
