-- Run this file in the Supabase SQL Editor as the project owner on a new project.
-- Bootstrap a super admin after replacing the email with their verified Google account:
-- insert into public.admins (email, name, role)
-- values ('replace-with-google-email@example.com', 'Replace with name', 'super_admin');

begin;

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (length(trim(title)) > 0),
  description text not null,
  schedule jsonb not null default '[]' check (jsonb_typeof(schedule) = 'array'),
  speakers jsonb not null default '[]' check (jsonb_typeof(speakers) = 'array'),
  venue text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  cover_path text,
  registration_url text,
  is_published boolean not null default false,
  check (ends_at > starts_at)
);

create table public.event_photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  path text not null,
  alt_text text not null check (length(trim(alt_text)) > 0),
  sort_order integer not null default 0
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  role_group text not null,
  photo_path text,
  socials jsonb not null default '{}' check (jsonb_typeof(socials) = 'object'),
  sort_order integer not null default 0
);

create table public.admins (
  email text primary key check (email = lower(trim(email)) and email ~ '^[^[:space:]@]+@[^[:space:]@]+$'),
  name text not null,
  role text not null check (role in ('super_admin', 'editor'))
);

create index published_events_start_idx on public.events (starts_at) where is_published;
create index published_events_end_idx on public.events (ends_at desc) where is_published;
create index event_photos_event_sort_idx on public.event_photos (event_id, sort_order);
create index team_order_idx on public.team_members (sort_order, id);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where email = lower((select auth.jwt()) ->> 'email'));
$$;
create function public.is_super_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where email = lower((select auth.jwt()) ->> 'email') and role = 'super_admin');
$$;

revoke all on function public.is_admin(), public.is_super_admin() from public;
grant execute on function public.is_admin(), public.is_super_admin() to authenticated;
revoke all on public.events, public.event_photos, public.team_members, public.admins from anon, authenticated;
grant select on public.events, public.event_photos, public.team_members to anon;
grant select, insert, update, delete on public.events, public.event_photos, public.team_members, public.admins to authenticated;

alter table public.events enable row level security;
alter table public.event_photos enable row level security;
alter table public.team_members enable row level security;
alter table public.admins enable row level security;

create policy "Published events" on public.events for select to anon, authenticated using (is_published);
create policy "Photos of published events" on public.event_photos for select to anon, authenticated using (
  exists (select 1 from public.events where id = event_photos.event_id and is_published)
);
create policy "Public team" on public.team_members for select to anon, authenticated using (true);
create policy "Admins manage events" on public.events for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage event photos" on public.event_photos for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage team" on public.team_members for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins read own row" on public.admins for select to authenticated
  using (email = lower((select auth.jwt()) ->> 'email'));
create policy "Super admins manage admins" on public.admins for all to authenticated
  using ((select public.is_super_admin())) with check ((select public.is_super_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins read media metadata" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins add media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "Admins delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

commit;
