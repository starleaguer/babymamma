-- Recipes Table
create table if not exists public.recipes (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  category text not null,
  ingredients jsonb not null default '[]',
  instructions text not null,
  time integer not null default 20,
  difficulty text not null default '쉬움',
  image_url text,
  likes integer not null default 0,
  min_age integer not null default 0,
  created_at timestamp with time zone default now()
);

-- Ensure categories are up to date
alter table public.recipes drop constraint if exists recipes_category_check;
alter table public.recipes add constraint recipes_category_check check (category in ('baby', 'toddler', 'convenience'));

-- Ensure difficulty labels are in Korean
alter table public.recipes drop constraint if exists recipes_difficulty_check;
alter table public.recipes add constraint recipes_difficulty_check check (difficulty in ('쉬움', '보통', '어려움'));

-- Enable RLS
alter table public.recipes enable row level security;

-- Public read access
drop policy if exists "Allow public read access" on public.recipes;
create policy "Allow public read access"
  on public.recipes for select
  using (true);

-- Admin all access (Requires Auth)
drop policy if exists "Allow admin all access" on public.recipes;
create policy "Allow admin all access"
  on public.recipes for all
  using (auth.role() = 'authenticated');

-- Public insert access for User Submissions
drop policy if exists "Allow public insert" on public.recipes;
create policy "Allow public insert" 
  on public.recipes for insert 
  with check (true);

-- Allow public to increment likes
drop policy if exists "Allow public update likes" on public.recipes;
create policy "Allow public update likes"
  on public.recipes for update
  using (true)
  with check (true);
