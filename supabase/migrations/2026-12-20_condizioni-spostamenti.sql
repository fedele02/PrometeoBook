-- =====================================================================
-- Booking terms, acceptance log and evenings moved or cancelled by the restaurant.
--
-- - bookings.event_change: the restaurant moved or cancelled the evening (EventChange in
--   src/lib/types.ts): reason, original and new date, the guest's choice.
-- - booking_consents: the acceptance log. One row per thing the guest accepted or chose
--   (terms, specific approval, phone confirmed, new date / refund) and per message sent,
--   with the terms version, the SHA-256 of the exact text, IP and browser. APPEND ONLY:
--   a trigger refuses every update, delete and truncate, so the log is evidence.
-- - whatsapp_messages.kind: the three event messages.
--
-- Run ONCE on the existing database, after 2026-12-19_caparra-eventi.sql:
-- Supabase → SQL Editor → paste → Run. Safe to run again. (A new database only needs supabase/schema.sql.)
-- =====================================================================

alter table public.bookings add column if not exists event_change jsonb;

alter table public.whatsapp_messages drop constraint if exists whatsapp_messages_kind_check;
alter table public.whatsapp_messages add constraint whatsapp_messages_kind_check
  check (kind in ('requested','confirmed','declined','cancelled','eventConfirmed','eventMoved','eventCancelled'));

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
