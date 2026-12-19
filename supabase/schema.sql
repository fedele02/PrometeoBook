-- =====================================================================
--  Prometeo Fine Dining — database schema
--  Run once in Supabase → SQL Editor (safe to re-run).
-- =====================================================================

-- ---------- short code of the guest's link (/p/K7M2QX9T) ----------

-- random bytes from gen_random_uuid() (always available, no extension needed);
-- bytes 6 and 8 hold the uuid version/variant and are skipped
create or replace function public.gen_short_code()
returns text
language plpgsql
volatile
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  picks constant int[] := array[0, 1, 2, 3, 4, 5, 10, 11];
  code text := '';
  i int;
begin
  foreach i in array picks loop
    code := code || substr(alphabet, (get_byte(bytes, i) % 32) + 1, 1);
  end loop;
  return code;
end $$;

-- ---------- tables ----------------------------------------------------

create table if not exists public.settings (
  id          smallint primary key default 1 check (id = 1),
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

create table if not exists public.categories (
  id          text primary key default gen_random_uuid()::text,
  name        text not null,
  description text not null default '',
  position    int  not null default 0,
  visible     boolean not null default true,
  tr          jsonb not null default '{}'::jsonb   -- translations: { "en": { name, description, src } }
);

create table if not exists public.dishes (
  id          text primary key default gen_random_uuid()::text,
  category_id text not null references public.categories(id) on delete cascade,
  name        text not null,
  description text not null default '',
  price       numeric(8,2),
  price_note  text not null default '',
  image_url   text not null default '',
  tags        text[] not null default '{}',
  allergens   int[]  not null default '{}',
  visible     boolean not null default true,
  available   boolean not null default true,
  position    int  not null default 0,
  tr          jsonb not null default '{}'::jsonb   -- translations: { "en": { name, description, price_note, src } }
);
create index if not exists dishes_category_idx on public.dishes (category_id, position);

create table if not exists public.bookings (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  date        date not null,
  time        text not null check (time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  people      int  not null check (people between 1 and 1000),
  name        text not null check (char_length(name) between 2 and 80),
  phone       text not null check (char_length(phone) between 6 and 25),
  email       text not null default '',
  notes       text not null default '' check (char_length(notes) <= 500),
  -- awaiting_payment: event booking waiting for the caparra on Stripe (holds its seats for 35 minutes)
  status      text not null default 'pending' check (status in ('pending','confirmed','declined','cancelled','awaiting_payment')),
  source      text not null default 'web' check (source in ('web','admin')),
  -- secret of the guest's private page /prenotazione/<token>
  manage_token uuid not null default gen_random_uuid() unique,
  -- short link of the same page, sent in the messages: /p/<short_code>
  short_code  text not null default public.gen_short_code() unique,
  -- what the guest changed on their own, until the staff answers:
  -- {"at": <timestamp of the last change>, "before": {date, time, people, notes}}
  guest_change jsonb,
  -- discount of the promotion valid when booked: {"id","name","percent","conditions"}
  promotion   jsonb,
  -- booked with the birthday link: the offer promised in the wishes (promotions don't apply)
  birthday_offer text check (char_length(birthday_offer) <= 300),
  -- booked for an event (settings.data->'events'[].id); null = normal table
  event_id    text,
  -- caparra confirmatoria of an event booking, paid with Stripe (BookingPayment in src/lib/types.ts)
  payment     jsonb,
  -- the restaurant moved or cancelled the evening (EventChange in src/lib/types.ts)
  event_change jsonb
);
create index if not exists bookings_date_idx on public.bookings (date, time);
create index if not exists bookings_phone_idx on public.bookings (phone, created_at);
create index if not exists bookings_event_idx on public.bookings (event_id, date);
create index if not exists bookings_payment_session_idx on public.bookings ((payment->>'session_id'));

-- Phones and computers subscribed to the staff app's push notifications.
create table if not exists public.push_devices (
  id           uuid primary key,
  endpoint     text not null unique,
  p256dh       text not null,
  auth         text not null,
  label        text not null default '',
  prefs        jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz not null default now()
);

-- Automatic WhatsApp messages to guests (YCloud): one row per message, status kept
-- up to date by the webhook (/api/whatsapp/webhook).
create table if not exists public.whatsapp_messages (
  id          uuid primary key,
  booking_id  uuid not null references public.bookings(id) on delete cascade,
  kind        text not null check (kind in ('requested','confirmed','declined','cancelled','eventConfirmed','eventMoved','eventCancelled')),
  provider_id text,
  status      text not null default 'accepted' check (status in ('accepted','sent','delivered','read','failed')),
  error       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists whatsapp_messages_booking_idx on public.whatsapp_messages (booking_id);
create index if not exists whatsapp_messages_provider_idx on public.whatsapp_messages (provider_id);

-- Users allowed into the staff area (add rows after creating the user in Auth).
create table if not exists public.error_logs (
  id         uuid primary key,
  created_at timestamptz not null default now(),
  source     text not null check (source in ('render','route','action','proxy','browser','handled')),
  message    text not null default '',
  stack      text not null default '',
  path       text not null default '',
  context    jsonb not null default '{}'::jsonb
);
create index if not exists error_logs_created_idx on public.error_logs (created_at desc);

-- Guests who agreed to the WhatsApp birthday wishes: one per phone number,
-- only day and month, with the consent text and date (deleted after 24 months).
create table if not exists public.birthdays (
  phone_key     text primary key,
  phone         text not null check (char_length(phone) between 6 and 25),
  name          text not null check (char_length(name) between 2 and 80),
  birthday      text not null check (birthday ~ '^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'),
  consent_text  text not null,
  consent_at    timestamptz not null default now(),
  last_sent_for date,
  last_error    text,
  -- this year's booking link /auguri/<invite_code>, the birthday it is for, the booking made with it
  invite_code   text unique,
  invite_for    date,
  invite_booking_id uuid references public.bookings(id) on delete set null,
  -- what the wishes promised (days of the link, offer IT/EN), fixed when they are sent
  invite_terms  jsonb
);
create index if not exists birthdays_birthday_idx on public.birthdays (birthday);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Acceptance log: what the guest accepted or chose, and the messages we sent them, as evidence.
-- APPEND ONLY (triggers below): never changed or deleted.
create table if not exists public.booking_consents (
  id           uuid primary key default gen_random_uuid(),
  -- no foreign key on purpose: the evidence stays even if a booking is ever deleted
  booking_id   uuid not null,
  kind         text not null check (kind in ('terms','specific_approval','phone_confirmed','move_accepted','move_refund','move_default','message')),
  created_at   timestamptz not null default now(),
  terms_version text,
  text_hash    text,
  text         text not null check (char_length(text) <= 4000),
  ip           text check (char_length(ip) <= 100),
  user_agent   text check (char_length(user_agent) <= 400),
  amount_cents int
);
create index if not exists booking_consents_booking_idx on public.booking_consents (booking_id, created_at);
alter table public.booking_consents enable row level security;
-- no policies: only the server (secret key) can insert and read

create or replace function public.booking_consents_append_only()
returns trigger
language plpgsql
as $$
begin
  raise exception 'APPEND_ONLY: booking_consents can only grow';
end $$;

drop trigger if exists booking_consents_no_change on public.booking_consents;
create trigger booking_consents_no_change
  before update or delete on public.booking_consents
  for each row execute function public.booking_consents_append_only();

drop trigger if exists booking_consents_no_truncate on public.booking_consents;
create trigger booking_consents_no_truncate
  before truncate on public.booking_consents
  for each statement execute function public.booking_consents_append_only();

-- The exact text of each version of the booking terms, once per SHA-256 (booking_consents.text_hash):
-- the text a guest accepted can always be shown, even after the terms or the settings changed. APPEND ONLY.
create table if not exists public.terms_snapshots (
  hash        text primary key,
  version     text not null,
  lang        text not null,
  text        text not null,
  created_at  timestamptz not null default now()
);
alter table public.terms_snapshots enable row level security;
drop trigger if exists terms_snapshots_no_change on public.terms_snapshots;
create trigger terms_snapshots_no_change
  before update or delete on public.terms_snapshots
  for each row execute function public.booking_consents_append_only();
drop trigger if exists terms_snapshots_no_truncate on public.terms_snapshots;
create trigger terms_snapshots_no_truncate
  before truncate on public.terms_snapshots
  for each statement execute function public.booking_consents_append_only();

-- ---------- row level security ---------------------------------------
-- The website reads/writes through server code using the secret key.
-- Public (anon) access is limited to what the website shows anyway.

alter table public.settings   enable row level security;
alter table public.categories enable row level security;
alter table public.dishes     enable row level security;
alter table public.bookings   enable row level security;
alter table public.admins     enable row level security;
alter table public.push_devices enable row level security;
alter table public.whatsapp_messages enable row level security;
alter table public.error_logs enable row level security;
alter table public.birthdays  enable row level security;

drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (visible);

drop policy if exists "public read dishes" on public.dishes;
create policy "public read dishes" on public.dishes for select using (visible);

drop policy if exists "admin reads own row" on public.admins;
create policy "admin reads own row" on public.admins for select to authenticated using (user_id = auth.uid());

-- bookings, push_devices, whatsapp_messages, error_logs, birthdays: no policies → nobody but the server (secret key) can touch them.

-- ---------- atomic booking (seats per service: lunch before 17:00, dinner from 17:00) ----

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

-- ---------- storage for dish photos ----------------------------------

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;
