begin;

alter table public.events
  add column venue_type text check (venue_type in ('online', 'offline')),
  add column meeting_url text,
  add constraint event_venue_details check (
    (venue_type is null and meeting_url is null)
    or (venue_type is not distinct from 'offline' and meeting_url is null)
    or (venue_type is not distinct from 'online' and meeting_url is not null and meeting_url ~* '^https?://')
  );

-- Existing public views can still read published details. Meeting links
-- are served from the signed-in chapter website.
revoke select on public.events from anon;
grant select (id, slug, title, description, schedule, speakers, venue, starts_at, ends_at,
  cover_path, registration_url, is_published, venue_type) on public.events to anon;

commit;
