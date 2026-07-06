insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('menu-images', 'menu-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('gallery-images', 'gallery-images', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars', 'avatars', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('support-attachments', 'support-attachments', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "public restaurant images are readable"
on storage.objects for select
to anon, authenticated
using (bucket_id in ('menu-images', 'gallery-images'));

create policy "admins manage public restaurant images"
on storage.objects for all
to authenticated
using (bucket_id in ('menu-images', 'gallery-images') and public.is_admin_role())
with check (bucket_id in ('menu-images', 'gallery-images') and public.is_admin_role());

create policy "users and internal staff read avatar folders"
on storage.objects for select
to authenticated
using (
  bucket_id = 'avatars'
  and (
    public.is_internal_role()
    or auth.uid()::text = (storage.foldername(name))[1]
  )
);

create policy "users manage their avatar folder"
on storage.objects for all
to authenticated
using (
  bucket_id = 'avatars'
  and auth.uid()::text = (storage.foldername(name))[1]
)
with check (
  bucket_id = 'avatars'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "support attachments are visible to owners and staff"
on storage.objects for select
to authenticated
using (
  bucket_id = 'support-attachments'
  and (
    public.is_ops_role()
    or auth.uid()::text = (storage.foldername(name))[1]
  )
);

create policy "support attachments are uploaded by owners"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'support-attachments'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "staff manage support attachments"
on storage.objects for update
to authenticated
using (bucket_id = 'support-attachments' and public.is_ops_role())
with check (bucket_id = 'support-attachments' and public.is_ops_role());

create policy "staff delete support attachments"
on storage.objects for delete
to authenticated
using (bucket_id = 'support-attachments' and public.is_ops_role());
