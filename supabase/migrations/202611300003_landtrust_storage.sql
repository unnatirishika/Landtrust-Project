-- Private document storage foundation. This creates no files and uploads no data.

insert into storage.buckets (id, name, public)
values ('property-documents', 'property-documents', false)
on conflict (id) do update set public = false;

create policy property_documents_storage_select on storage.objects
for select to authenticated
using (
  bucket_id = 'property-documents'
  and (
    public.is_admin()
    or exists (
      select 1 from public.properties p
      where p.id::text = (storage.foldername(name))[1]
      and p.seller_id = (select auth.uid())
    )
  )
);

create policy property_documents_storage_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'property-documents'
  and exists (
    select 1 from public.properties p
    where p.id::text = (storage.foldername(name))[1]
    and p.seller_id = (select auth.uid())
  )
);

create policy property_documents_storage_update on storage.objects
for update to authenticated
using (
  bucket_id = 'property-documents'
  and (
    public.is_admin()
    or exists (
      select 1 from public.properties p
      where p.id::text = (storage.foldername(name))[1]
      and p.seller_id = (select auth.uid())
    )
  )
)
with check (
  bucket_id = 'property-documents'
  and (
    public.is_admin()
    or exists (
      select 1 from public.properties p
      where p.id::text = (storage.foldername(name))[1]
      and p.seller_id = (select auth.uid())
    )
  )
);

create policy property_documents_storage_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'property-documents'
  and (
    public.is_admin()
    or exists (
      select 1 from public.properties p
      where p.id::text = (storage.foldername(name))[1]
      and p.seller_id = (select auth.uid())
    )
  )
);
