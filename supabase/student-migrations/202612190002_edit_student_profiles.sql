begin;

grant insert (user_id, name, branch, semester), update (user_id, name, branch, semester)
  on public.student_profiles to authenticated;

create policy "Students can create their own profile"
  on public.student_profiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Students can update their own profile"
  on public.student_profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
