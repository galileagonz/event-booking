-- Crea la lista de organizadores autorizados y sus políticas de lectura.
create table if not exists public.organizer_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.organizer_accounts enable row level security;
revoke all on public.organizer_accounts from anon, authenticated;

create or replace function public.is_event_organizer()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.organizer_accounts
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_event_organizer() from public, anon;
grant execute on function public.is_event_organizer() to authenticated;

grant select on public.reservations, public.attendance_declines to authenticated;

drop policy if exists "Organizers can read reservations"
  on public.reservations;
create policy "Organizers can read reservations"
  on public.reservations
  for select
  to authenticated
  using ((select public.is_event_organizer()));

drop policy if exists "Organizers can read attendance declines"
  on public.attendance_declines;
create policy "Organizers can read attendance declines"
  on public.attendance_declines
  for select
  to authenticated
  using ((select public.is_event_organizer()));
