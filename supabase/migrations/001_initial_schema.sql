-- =============================================
-- Clark's Game of the Week — Initial Schema
-- =============================================

-- -----------------------------------------------
-- PROFILES
-- -----------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  avatar_url text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Auto-create profile on sign-up
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, username)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'username',
      split_part(new.email, '@', 1)
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- -----------------------------------------------
-- GAMES
-- -----------------------------------------------
create table if not exists games (
  id uuid primary key default gen_random_uuid(),
  home_team text not null,
  away_team text not null,
  kickoff_time timestamptz not null,
  week_label text not null default '',
  status text not null default 'upcoming' check (status in ('upcoming', 'locked', 'final')),
  final_home_score integer,
  final_away_score integer,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------
-- PREDICTIONS
-- -----------------------------------------------
create table if not exists predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  game_id uuid not null references games(id) on delete cascade,
  winner_pick text not null,
  margin_bucket text not null check (margin_bucket in ('0-3', '4-7', '8-14', '15+')),
  total_bucket text not null check (total_bucket in ('under-40', '40-49', '50-59', '60+')),
  first_scorer text,
  created_at timestamptz not null default now(),
  unique(user_id, game_id)
);

-- -----------------------------------------------
-- SCORES
-- -----------------------------------------------
create table if not exists scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  game_id uuid not null references games(id) on delete cascade,
  winner_points integer not null default 0,
  margin_points integer not null default 0,
  total_points integer not null default 0,
  first_scorer_points integer not null default 0,
  points integer not null default 0,
  rank integer,
  created_at timestamptz not null default now(),
  unique(user_id, game_id)
);

-- -----------------------------------------------
-- GROUPS
-- -----------------------------------------------
create table if not exists groups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  invite_code text unique not null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------
-- GROUP MEMBERS
-- -----------------------------------------------
create table if not exists group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique(group_id, user_id)
);

-- Views are created in migration 003 with correct logic.

-- -----------------------------------------------
-- INDEXES
-- -----------------------------------------------
create index if not exists idx_predictions_user_game on predictions(user_id, game_id);
create index if not exists idx_scores_user on scores(user_id);
create index if not exists idx_scores_game on scores(game_id);
create index if not exists idx_group_members_user on group_members(user_id);
create index if not exists idx_group_members_group on group_members(group_id);
create index if not exists idx_games_status on games(status);
create index if not exists idx_games_kickoff on games(kickoff_time desc);
