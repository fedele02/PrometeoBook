-- =====================================================================
-- Bookings for an event (event_id) and "only event" evenings.
--
-- - bookings.event_id: the event (settings.data->'events'[].id) a booking is for; null = normal table.
-- - create_booking: also checks the seats of the event per service (EVENT_FULL) and refuses
--   a normal website booking in the service of an evening with "Solo menu evento" (ONLY_EVENT).
--
-- Run ONCE on the existing database: Supabase → SQL Editor → paste → Run.
-- Safe to run again. (A new database only needs supabase/schema.sql.)
-- =====================================================================

alter table public.bookings add column if not exists event_id text;
create index if not exists bookings_event_idx on public.bookings (event_id, date);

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
     where date = v_date and (time < '17:00') = v_lunch and status in ('pending','confirmed');
    if v_taken + v_people > max_covers then
      raise exception 'SLOT_FULL';
    end if;
  end if;

  -- seats of the event in this service (0 or null = no limit)
  if v_event is not null and coalesce(v_event_max, 0) > 0 then
    select coalesce(sum(people), 0) into v_taken
      from public.bookings
     where event_id = v_event and date = v_date and (time < '17:00') = v_lunch and status in ('pending','confirmed');
    if v_taken + v_people > v_event_max then
      raise exception 'EVENT_FULL';
    end if;
  end if;

  insert into public.bookings (date, time, people, name, phone, email, notes, status, source, promotion, birthday_offer, event_id)
  values (v_date, v_time, v_people, p->>'name', p->>'phone', coalesce(p->>'email',''),
          coalesce(p->>'notes',''), coalesce(p->>'status','pending'), coalesce(p->>'source','web'),
          case when jsonb_typeof(p->'promotion') = 'object' then p->'promotion' end,
          nullif(p->>'birthday_offer', ''),
          v_event)
  returning * into v_row;

  return v_row;
end $$;

revoke all on function public.create_booking(jsonb, int) from public, anon, authenticated;
grant execute on function public.create_booking(jsonb, int) to service_role;
