begin;

create table public.student_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  branch text not null check (char_length(btrim(branch)) between 1 and 100),
  semester text not null check (char_length(btrim(semester)) between 1 and 100)
);

alter table public.student_profiles enable row level security;
revoke all on public.student_profiles from anon, authenticated;
grant select on public.student_profiles to authenticated;

create policy "Students can read their own profile"
  on public.student_profiles for select to authenticated
  using ((select auth.uid()) = user_id);

create function public.create_student_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.raw_user_meta_data ->> 'profile_source' = 'cucek_signup' then
    insert into public.student_profiles (user_id, name, branch, semester)
    values (new.id, btrim(new.raw_user_meta_data ->> 'name'),
      btrim(new.raw_user_meta_data ->> 'branch'), btrim(new.raw_user_meta_data ->> 'semester'));
  end if;
  return new;
end;
$$;

revoke all on function public.create_student_profile() from public, anon, authenticated;
create trigger create_cucek_student_profile
  after insert on auth.users
  for each row execute function public.create_student_profile();

commit;
