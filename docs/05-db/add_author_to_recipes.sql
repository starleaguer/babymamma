-- Add author_id column to recipes to track which user uploaded the recipe (if any)
alter table public.recipes 
add column if not exists author_id uuid references auth.users(id);

-- Add policy to allow authors to update their own recipes
drop policy if exists "Allow author update" on public.recipes;
create policy "Allow author update"
on public.recipes for update
using ( auth.uid() = author_id );

-- Add policy to allow authors to delete their own recipes
drop policy if exists "Allow author delete" on public.recipes;
create policy "Allow author delete"
on public.recipes for delete
using ( auth.uid() = author_id );
