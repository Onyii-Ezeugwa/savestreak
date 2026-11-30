create table if not exists public.community_profiles (
  user_id uuid primary key references public.app_users(id) on delete cascade,
  username text not null unique,
  country text not null default 'United States',
  show_on_friend_leaderboard boolean not null default true,
  regional_opt_in boolean not null default false
);

create table if not exists public.partnerships (
  id uuid primary key,
  requester_id uuid not null references public.app_users(id) on delete cascade,
  addressee_id uuid not null references public.app_users(id) on delete cascade,
  status text not null check (status in ('pending', 'accepted', 'declined', 'ended')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  ended_at timestamptz
);

create index if not exists partnerships_requester_idx on public.partnerships (requester_id);
create index if not exists partnerships_addressee_idx on public.partnerships (addressee_id);

create table if not exists public.encouragements (
  id uuid primary key,
  partnership_id uuid not null references public.partnerships(id) on delete cascade,
  from_user_id uuid not null references public.app_users(id) on delete cascade,
  to_user_id uuid not null references public.app_users(id) on delete cascade,
  preset text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leaderboard_snapshots (
  scope text not null check (scope in ('friends', 'campus', 'city', 'country')),
  scope_key text not null,
  week_start date not null,
  computed_at timestamptz not null default now(),
  entries jsonb not null,
  primary key (scope, scope_key, week_start)
);

create table if not exists public.reminder_preferences (
  user_id uuid primary key references public.app_users(id) on delete cascade,
  streak_in_app boolean not null default true,
  streak_email boolean not null default true,
  goal_in_app boolean not null default true,
  goal_email boolean not null default true,
  challenge_in_app boolean not null default true,
  challenge_email boolean not null default true
);

create table if not exists public.reminders (
  id uuid primary key,
  user_id uuid not null references public.app_users(id) on delete cascade,
  type text not null check (type in ('streak', 'goal', 'challenge')),
  day date not null,
  channels text[] not null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (user_id, type, day)
);

alter table public.community_profiles enable row level security;
alter table public.partnerships enable row level security;
alter table public.encouragements enable row level security;
alter table public.leaderboard_snapshots enable row level security;
alter table public.reminder_preferences enable row level security;
alter table public.reminders enable row level security;

revoke all on table public.community_profiles from anon, authenticated;
revoke all on table public.partnerships from anon, authenticated;
revoke all on table public.encouragements from anon, authenticated;
revoke all on table public.leaderboard_snapshots from anon, authenticated;
revoke all on table public.reminder_preferences from anon, authenticated;
revoke all on table public.reminders from anon, authenticated;
