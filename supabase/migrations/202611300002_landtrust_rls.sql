-- LANDTRUST security policies.
-- No data is imported by this migration. All private tables deny access unless
-- an explicit authenticated policy below grants it.

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_documents enable row level security;
alter table public.ownership_history enable row level security;
alter table public.saved_properties enable row level security;
alter table public.property_reviews enable row level security;
alter table public.enquiries enable row level security;
alter table public.verification_reports enable row level security;
alter table public.verification_report_checks enable row level security;
alter table public.activity_logs enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.prevent_self_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only an authorized admin process can change profile roles';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_self_role_change on public.profiles;
create trigger profiles_prevent_self_role_change
before update on public.profiles
for each row execute function public.prevent_self_role_change();

create policy profiles_select_self_or_admin on public.profiles
for select to authenticated
using (id = (select auth.uid()) or public.is_admin());

create policy profiles_update_self_display_data on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy properties_select_public_demo_or_owner_or_admin on public.properties
for select to anon, authenticated
using (
  (is_demo = true and status = 'Approved')
  or seller_id = (select auth.uid())
  or public.is_admin()
);

create policy properties_insert_as_seller on public.properties
for insert to authenticated
with check (
  seller_id = (select auth.uid())
  and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'seller')
  and status in ('Draft', 'Submitted', 'Under Review')
);

create policy properties_update_own_draft_or_admin on public.properties
for update to authenticated
using (seller_id = (select auth.uid()) or public.is_admin())
with check (
  public.is_admin()
  or (seller_id = (select auth.uid()) and status in ('Draft', 'Submitted', 'Under Review', 'Rejected'))
);

create policy documents_select_owner_or_admin on public.property_documents
for select to authenticated
using (
  public.is_admin()
  or exists (select 1 from public.properties p where p.id = property_id and p.seller_id = (select auth.uid()))
);

create policy documents_insert_owner on public.property_documents
for insert to authenticated
with check (exists (select 1 from public.properties p where p.id = property_id and p.seller_id = (select auth.uid())));

create policy documents_update_owner_or_admin on public.property_documents
for update to authenticated
using (
  public.is_admin()
  or exists (select 1 from public.properties p where p.id = property_id and p.seller_id = (select auth.uid()))
)
with check (public.is_admin() or exists (select 1 from public.properties p where p.id = property_id and p.seller_id = (select auth.uid())));

create policy ownership_history_select_visible_owner_or_admin on public.ownership_history
for select to authenticated
using (
  public.is_admin()
  or exists (select 1 from public.properties p where p.id = property_id and (p.seller_id = (select auth.uid()) or (p.is_demo = true and p.status = 'Approved')))
);

create policy ownership_history_insert_owner_or_admin on public.ownership_history
for insert to authenticated
with check (
  public.is_admin()
  or exists (select 1 from public.properties p where p.id = property_id and p.seller_id = (select auth.uid()))
);

create policy ownership_history_update_owner_or_admin on public.ownership_history
for update to authenticated
using (
  public.is_admin()
  or exists (select 1 from public.properties p where p.id = property_id and p.seller_id = (select auth.uid()))
)
with check (
  public.is_admin()
  or exists (select 1 from public.properties p where p.id = property_id and p.seller_id = (select auth.uid()))
);

create policy saved_properties_own_rows on public.saved_properties
for all to authenticated
using (buyer_id = (select auth.uid()))
with check (buyer_id = (select auth.uid()));

create policy property_reviews_admin_only on public.property_reviews
for all to authenticated
using (public.is_admin())
with check (public.is_admin() and reviewer_id = (select auth.uid()));

create policy enquiries_buyer_or_seller_or_admin on public.enquiries
for select to authenticated
using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid()) or public.is_admin());

create policy enquiries_buyer_insert on public.enquiries
for insert to authenticated
with check (buyer_id = (select auth.uid()));

create policy enquiries_seller_update on public.enquiries
for update to authenticated
using (seller_id = (select auth.uid()) or public.is_admin())
with check (seller_id = (select auth.uid()) or public.is_admin());

create policy reports_requester_owner_or_admin on public.verification_reports
for select to authenticated
using (
  requested_by = (select auth.uid())
  or public.is_admin()
  or exists (select 1 from public.properties p where p.id = property_id and p.seller_id = (select auth.uid()))
);

create policy report_checks_accessible_report on public.verification_report_checks
for select to authenticated
using (exists (select 1 from public.verification_reports r where r.id = report_id and (r.requested_by = (select auth.uid()) or public.is_admin())));

create policy activity_logs_admin_read on public.activity_logs
for select to authenticated
using (public.is_admin());
