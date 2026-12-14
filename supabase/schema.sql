-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
create table if not exists public.waitlist (
  id          bigint generated always as identity primary key,
  email       text not null,
  handle      text,
  role        text not null default 'developer' check (role in ('developer', 'recruiter', 'buyer')),
  source      text,
  created_at  timestamptz not null default now(),
  constraint waitlist_email_key  unique (email),
  constraint waitlist_handle_key unique (handle)
);

-- Only the server (service role key) reads or writes this table. No public access.
alter table public.waitlist enable row level security;
