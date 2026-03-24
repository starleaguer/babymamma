-- Create a bucket for recipe images
insert into storage.buckets (id, name, public) 
values ('recipe-images', 'recipe-images', true)
on conflict (id) do nothing;

-- Set up RLS for the bucket
drop policy if exists "Public Access" on storage.objects;
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'recipe-images' );

drop policy if exists "Public Upload" on storage.objects;
create policy "Public Upload"
on storage.objects for insert
with check ( bucket_id = 'recipe-images' );

drop policy if exists "Public Update" on storage.objects;
create policy "Public Update"
on storage.objects for update
using ( bucket_id = 'recipe-images' );

drop policy if exists "Public Delete" on storage.objects;
create policy "Public Delete"
on storage.objects for delete
using ( bucket_id = 'recipe-images' );
