-- LANDTRUST security hardening.
-- Forward-only SQL migration. Do not run from the frontend.

-- Make demo/live classification explicit on records that can be created later.
alter table public.profiles add column if not exists is_demo boolean not null default false;
alter table public.saved_properties add column if not exists is_demo boolean not null default false;
alter table public.property_reviews add column if not exists is_demo boolean not null default false;
alter table public.enquiries add column if not exists is_demo boolean not null default false;
alter table public.verification_report_checks add column if not exists is_demo boolean not null default false;
alter table public.activity_logs add column if not exists is_demo boolean not null default false;

alter table public.properties alter column is_demo set default false;
alter table public.property_documents alter column is_demo set default false;
alter table public.ownership_history alter column is_demo set default false;
alter table public.verification_reports alter column is_demo set default false;

-- Sellers may edit listing content, but review decisions and identity fields are
-- controlled by trusted operations only.
create or replace function public.prevent_seller_review_field_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and old.seller_id = (select auth.uid())
     and not public.is_admin() then
    if new.seller_id is distinct from old.seller_id
       or new.public_id is distinct from old.public_id
       or new.is_demo is distinct from old.is_demo
       or new.status is distinct from old.status
       or new.rejection_reason is distinct from old.rejection_reason
       or new.reviewed_by is distinct from old.reviewed_by
       or new.reviewed_at is distinct from old.reviewed_at
       or new.submitted_at is distinct from old.submitted_at then
      raise exception 'Seller review fields can only be changed by trusted operations';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists properties_prevent_seller_review_field_changes on public.properties;
create trigger properties_prevent_seller_review_field_changes
before update on public.properties
for each row execute function public.prevent_seller_review_field_changes();

-- Remove the broad admin update policy. Admin review changes go through the
-- audited function below; sellers retain editing access to their own records.
drop policy if exists properties_update_own_draft_or_admin on public.properties;
drop policy if exists properties_update_own_non_review_fields on public.properties;
create policy properties_update_own_non_review_fields on public.properties
for update to authenticated
using (seller_id = (select auth.uid()))
with check (
  seller_id = (select auth.uid())
  and status in ('Draft', 'Submitted', 'Under Review', 'Rejected')
);

-- Trusted, atomic admin review operation. It updates the property, review row
-- and activity log together. It does not claim legal or government verification.
create or replace function public.admin_review_property(
  p_property_id uuid,
  p_decision text,
  p_reason text default null
)
returns public.properties
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_property public.properties;
begin
  if not public.is_admin() then
    raise exception 'Only authorized admins may review properties';
  end if;

  if p_decision not in ('Approved', 'Rejected', 'Needs Correction') then
    raise exception 'Invalid property review decision';
  end if;

  if p_decision = 'Rejected' and nullif(trim(coalesce(p_reason, '')), '') is null then
    raise exception 'A rejection reason is required';
  end if;

  update public.properties
  set status = p_decision,
      rejection_reason = case when p_decision = 'Rejected' then nullif(trim(p_reason), '') else null end,
      reviewed_by = (select auth.uid()),
      reviewed_at = now(),
      updated_at = now()
  where id = p_property_id
  returning * into updated_property;

  if not found then
    raise exception 'Property not found';
  end if;

  insert into public.property_reviews (
    property_id, reviewer_id, decision, reason, is_demo
  ) values (
    updated_property.id,
    (select auth.uid()),
    p_decision,
    nullif(trim(p_reason), ''),
    updated_property.is_demo
  );

  insert into public.activity_logs (
    actor_id, action, entity_type, entity_id, details, is_demo
  ) values (
    (select auth.uid()),
    'property_' || lower(replace(p_decision, ' ', '_')),
    'property',
    updated_property.id,
    jsonb_build_object('public_id', updated_property.public_id, 'reason', nullif(trim(p_reason), '')),
    updated_property.is_demo
  );

  return updated_property;
end;
$$;

revoke all on function public.admin_review_property(uuid, text, text) from public;
grant execute on function public.admin_review_property(uuid, text, text) to authenticated;

-- Admin-only role changes. Public users cannot assign themselves admin.
create or replace function public.admin_set_profile_role(
  p_profile_id uuid,
  p_role text
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_profile public.profiles;
begin
  if not public.is_admin() then
    raise exception 'Only authorized admins may change roles';
  end if;
  if p_role not in ('buyer', 'seller', 'admin') then
    raise exception 'Invalid profile role';
  end if;

  update public.profiles
  set role = p_role, updated_at = now()
  where id = p_profile_id
  returning * into updated_profile;

  if not found then
    raise exception 'Profile not found';
  end if;
  return updated_profile;
end;
$$;

revoke all on function public.admin_set_profile_role(uuid, text) from public;
grant execute on function public.admin_set_profile_role(uuid, text) to authenticated;

-- These records are created only by trusted server-side functions or future
-- backend jobs, not by direct browser table writes.
revoke insert, update, delete on public.property_reviews from anon, authenticated;
revoke insert, update, delete on public.verification_reports from anon, authenticated;
revoke insert, update, delete on public.verification_report_checks from anon, authenticated;
revoke insert, update, delete on public.activity_logs from anon, authenticated;
