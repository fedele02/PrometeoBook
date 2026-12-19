-- =====================================================================
-- Caparra confirmatoria of the event bookings, paid with Stripe.
--
-- - bookings.status: new state 'awaiting_payment' (event booking waiting for the caparra);
--   it holds its seats for 35 minutes, then counts for nothing (the Stripe session expires too).
-- - bookings.payment: the caparra agreed and its state (BookingPayment in src/lib/types.ts).
-- - create_booking / change_booking: count the bookings waiting for payment, save `payment`.
-- Also contains the 2026-12-13 migration (event_id), so it works whether that ran or not.
--
-- Run ONCE on the existing database: Supabase → SQL Editor → paste → Run.
-- Safe to run again. (A new database only needs supabase/schema.sql.)
-- =====================================================================

alter table public.bookings add column if not exists event_id text;
create index if not exists bookings_event_idx on public.bookings (event_id, date);

alter table public.bookings add column if not exists payment jsonb;
create index if not exists bookings_payment_session_idx on public.bookings ((payment->>'session_id'));

alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check
  check (status in ('pending','confirmed','declined','cancelled','awaiting_payment'));

create or replace function public.create_booking(p jsonb, max_covers int)
returns public.bookings
language plpgsql
as $$
declare
  v_date   date := (p->>'date')::date;
  v_time   text := p->>'time';
  v_people int  := (p->>'people')::int;
  v_lunch  boolean := (p->>'time') < '17:00';
  v_event  text := nullif(p->>'event_id', '');
  v_event_max int := nullif(p->>'event_max', '')::int;
  v_taken  int;
  v_row    public.bookings;
begin
  -- serialize bookings for the same service of the same day
  perform pg_advisory_xact_lock(hashtext(v_date::text || case when v_lunch then ' lunch' else ' dinner' end));

  -- "only event" evenings: a normal booking from the website is refused in the service
  -- of the event (events live in settings.data->'events'; staff phone bookings are not checked)
  if v_event is null and coalesce(p->>'source', 'web') = 'web' and exists (
    select 1
      from public.settings s, jsonb_array_elements(coalesce(s.data->'events', '[]'::jsonb)) e
     where s.id = 1
       and coalesce((e->>'enabled')::boolean, false)
       and coalesce((e->>'only_event')::boolean, false)
       and coalesce(e->'dates', '[]'::jsonb) @> to_jsonb(v_date::text)
       and (e->>'service' = 'both' or (e->>'service' = 'lunch') = v_lunch)
  ) then
    raise exception 'ONLY_EVENT';
  end if;

  if max_covers is not null then
    select coalesce(sum(people), 0) into v_taken
      from public.bookings
     where date = v_date and (time < '17:00') = v_lunch and (status in ('pending','confirmed') or (status = 'awaiting_payment' and created_at > now() - interval '35 minutes'));
    if v_taken + v_people > max_covers then
      raise exception 'SLOT_FULL';
    end if;
  end if;

  -- seats of the event in this service (0 or null = no limit)
  if v_event is not null and coalesce(v_event_max, 0) > 0 then
    select coalesce(sum(people), 0) into v_taken
      from public.bookings
     where event_id = v_event and date = v_date and (time < '17:00') = v_lunch and (status in ('pending','confirmed') or (status = 'awaiting_payment' and created_at > now() - interval '35 minutes'));
    if v_taken + v_people > v_event_max then
      raise exception 'EVENT_FULL';
    end if;
  end if;

  insert into public.bookings (date, time, people, name, phone, email, notes, status, source, promotion, birthday_offer, event_id, payment)
  values (v_date, v_time, v_people, p->>'name', p->>'phone', coalesce(p->>'email',''),
          coalesce(p->>'notes',''), coalesce(p->>'status','pending'), coalesce(p->>'source','web'),
          case when jsonb_typeof(p->'promotion') = 'object' then p->'promotion' end,
          nullif(p->>'birthday_offer', ''),
          v_event,
          case when jsonb_typeof(p->'payment') = 'object' then p->'payment' end)
  returning * into v_row;

  return v_row;
end $$;

revoke all on function public.create_booking(jsonb, int) from public, anon, authenticated;
grant execute on function public.create_booking(jsonb, int) to service_role;

-- A guest changes date, time, guests or notes: same service lock, the booking's own
-- seats don't count; the server decides the new status (confirmed or pending).
create or replace function public.change_booking(p_id uuid, p jsonb, max_covers int)
returns public.bookings
language plpgsql
as $$
declare
  v_date   date := (p->>'date')::date;
  v_time   text := p->>'time';
  v_people int  := (p->>'people')::int;
  v_lunch  boolean := (p->>'time') < '17:00';
  v_taken  int;
  v_row    public.bookings;
  v_old    public.bookings;
begin
  perform pg_advisory_xact_lock(hashtext(v_date::text || case when v_lunch then ' lunch' else ' dinner' end));

  select * into v_old from public.bookings where id = p_id;
  select coalesce(sum(people), 0) into v_taken
    from public.bookings
   where date = v_date and (time < '17:00') = v_lunch and (status in ('pending','confirmed') or (status = 'awaiting_payment' and created_at > now() - interval '35 minutes')) and id <> p_id;
  if v_taken + v_people > max_covers then
    raise exception 'SLOT_FULL';
  end if;

  update public.bookings
     set date = v_date, time = v_time, people = v_people,
         notes = coalesce(p->>'notes', ''),
         status = case when p->>'status' in ('pending','confirmed') then p->>'status' else 'pending' end,
         -- the discount follows the new date and time (decided by the server)
         promotion = case when jsonb_typeof(p->'promotion') = 'object' then p->'promotion' end,
         -- keep the values from before the first change until the staff answers
         guest_change = jsonb_build_object(
           'at', now(),
           'before', coalesce(v_old.guest_change->'before', jsonb_build_object(
             'date', v_old.date, 'time', v_old.time, 'people', v_old.people, 'notes', v_old.notes))
         )
   -- only a normal table still active: event bookings (and their caparra) are never changed this way
   where id = p_id and status in ('pending','confirmed') and event_id is null
  returning * into v_row;

  if v_row.id is null then
    raise exception 'NOT_FOUND';
  end if;
  return v_row;
end $$;

revoke all on function public.change_booking(uuid, jsonb, int) from public, anon, authenticated;
grant execute on function public.change_booking(uuid, jsonb, int) to service_role;
