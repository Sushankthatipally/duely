-- profiles: one row per user, written by the app at first sign-in
create table public.profiles (
  id          text primary key default auth.uid() references auth."user"(id) on delete cascade,
  full_name   text,
  college     text,
  degree      text,
  branch      text,
  grad_year   int check (grad_year between 2000 and 2100),
  cgpa        numeric(4,2) check (cgpa >= 0 and cgpa <= 10),
  backlogs    int not null default 0 check (backlogs >= 0),
  updated_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
grant select, insert, update on public.profiles to authenticated;

-- notices: each pasted notice, turned into a structured, trackable item
create table public.notices (
  id           bigint generated always as identity primary key,
  owner_id     text not null default auth.uid() references auth."user"(id) on delete cascade,
  kind         text not null default 'other'
               check (kind in ('placement','internship','exam','scholarship','event','fee','admin','other')),
  title        text not null,
  org          text,
  summary      text,
  deadline     timestamptz,
  timeline     jsonb not null default '[]'::jsonb,
  eligibility  jsonb not null default '{}'::jsonb,
  documents    jsonb not null default '[]'::jsonb,
  checklist    jsonb not null default '[]'::jsonb,
  links        jsonb not null default '[]'::jsonb,
  compensation text,
  location     text,
  notes        jsonb not null default '[]'::jsonb,
  status       text not null default 'todo' check (status in ('todo','in_progress','done','skipped')),
  source_text  text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index notices_owner_id_idx on public.notices (owner_id);
create index notices_owner_deadline_idx on public.notices (owner_id, deadline);
alter table public.notices enable row level security;
create policy "notices_select_own" on public.notices for select to authenticated using ((select auth.uid()) = owner_id);
create policy "notices_insert_own" on public.notices for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "notices_update_own" on public.notices for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "notices_delete_own" on public.notices for delete to authenticated using ((select auth.uid()) = owner_id);
grant select, insert, update, delete on public.notices to authenticated;
