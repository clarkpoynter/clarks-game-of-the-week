-- =============================================
-- Migration 003 — Architecture fixes
-- Run after 001 and 002.
-- =============================================


-- -----------------------------------------------
-- FIX 1: Replace broken leaderboard_view
--   - Exclude users with zero picks (noise on the board)
--   - Fix current_streak: consecutive weeks scoring > 0,
--     counted backward from the most recent final game
--   - Add tie-break: earlier first-pick submission wins
-- -----------------------------------------------
create or replace view leaderboard_view as
with game_scores as (
  -- one row per (user, game), only final games they predicted
  select
    s.user_id,
    s.game_id,
    s.points,
    g.kickoff_time,
    row_number() over (
      partition by s.user_id
      order by g.kickoff_time desc
    ) as rn
  from scores s
  join games g on g.id = s.game_id
  where g.status = 'final'
),
-- streak: count leading consecutive non-zero scoring weeks from most recent
streak_simple as (
  select
    user_id,
    coalesce(
      min(case when points = 0 then rn end) - 1,
      max(rn)
    ) as current_streak
  from game_scores
  group by user_id
),
totals as (
  select
    s.user_id,
    sum(s.points) as total_points,
    -- most recent game's points = "weekly points"
    max(case when gs.rn = 1 then s.points else 0 end) as weekly_points,
    count(s.id) as prediction_count,
    -- earliest prediction created_at for tie-breaking
    min(p.created_at) as first_pick_at
  from scores s
  join game_scores gs on gs.user_id = s.user_id and gs.game_id = s.game_id
  join predictions p on p.user_id = s.user_id and p.game_id = s.game_id
  group by s.user_id
)
select
  prof.id as user_id,
  prof.username,
  prof.avatar_url,
  t.total_points,
  t.weekly_points,
  t.prediction_count,
  coalesce(ss.current_streak, 0) as current_streak,
  rank() over (
    order by t.total_points desc, t.first_pick_at asc
  ) as rank
from profiles prof
join totals t on t.user_id = prof.id
left join streak_simple ss on ss.user_id = prof.id;


-- -----------------------------------------------
-- FIX 2: Replace broken user_stats_view
--   - current_rank sourced from leaderboard_view
--   - top_percentile computed correctly
--   - current_streak wired up
-- -----------------------------------------------
create or replace view user_stats_view as
with totals as (
  select
    p.id as user_id,
    coalesce(sum(s.points), 0) as lifetime_points,
    count(s.id) as total_predictions,
    min(s.rank) filter (where s.rank is not null) as best_finish,
    count(case when s.winner_points > 0 then 1 end) as winner_correct_count,
    exists(
      select 1 from scores s2 where s2.user_id = p.id and s2.points = 110
    ) as has_perfect
  from profiles p
  left join scores s on s.user_id = p.id
  group by p.id
),
ranked as (
  select
    user_id,
    rank,
    current_streak,
    count(*) over () as total_ranked_users
  from leaderboard_view
)
select
  t.user_id,
  t.lifetime_points,
  t.total_predictions,
  t.best_finish,
  t.has_perfect,
  r.rank as current_rank,
  r.current_streak,
  case
    when t.total_predictions = 0 then null
    else round(t.winner_correct_count::numeric / t.total_predictions * 100)
  end as prediction_accuracy,
  case
    when r.rank is null then null
    else round(
      (1 - (r.rank::numeric - 1) / nullif(r.total_ranked_users, 1)) * 100
    )
  end as top_percentile
from totals t
left join ranked r on r.user_id = t.user_id;


-- -----------------------------------------------
-- FIX 3: Batch rank-update function
--   Replaces N individual UPDATE calls in the scoring
--   API with a single SQL statement.
-- -----------------------------------------------
create or replace function assign_game_ranks(p_game_id uuid)
returns void as $$
  update scores
  set rank = sub.new_rank
  from (
    select
      id,
      rank() over (
        order by points desc,
        -- tie-break: earlier prediction wins
        (select created_at from predictions
         where predictions.user_id = scores.user_id
           and predictions.game_id = scores.game_id
         limit 1) asc
      ) as new_rank
    from scores
    where game_id = p_game_id
  ) sub
  where scores.id = sub.id;
$$ language sql security definer;


-- -----------------------------------------------
-- FIX 4: Username collision guard
--   When Google OAuth creates a user whose derived
--   username already exists, append a random suffix.
-- -----------------------------------------------
create or replace function handle_new_user()
returns trigger as $$
declare
  base_username text;
  candidate     text;
  suffix        int := 0;
begin
  base_username := coalesce(
    new.raw_user_meta_data->>'username',
    split_part(new.email, '@', 1)
  );
  -- strip non-alphanumeric chars, truncate to 18 chars
  base_username := lower(regexp_replace(base_username, '[^a-z0-9_]', '', 'g'));
  base_username := left(base_username, 18);
  -- default fallback if empty
  if base_username = '' then
    base_username := 'player';
  end if;

  candidate := base_username;
  loop
    begin
      insert into profiles (id, username)
      values (new.id, candidate)
      on conflict (id) do nothing;
      -- if the profile row was inserted, we're done
      if found then exit; end if;
      -- profile row already existed (re-entrant trigger), exit
      exit;
    exception when unique_violation then
      -- username taken, try with suffix
      suffix := suffix + 1;
      candidate := base_username || suffix::text;
    end;
  end loop;

  return new;
end;
$$ language plpgsql security definer;

-- re-attach trigger (function already replaced above)
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();


-- -----------------------------------------------
-- FIX 5: Auto-lock games at kickoff via pg_cron
--   Requires the pg_cron extension (enabled by
--   default on Supabase Pro; on free tier run the
--   lock manually from the admin panel).
--
--   Uncomment these lines if you're on a plan that
--   includes pg_cron:
-- -----------------------------------------------
-- create extension if not exists pg_cron;
--
-- select cron.schedule(
--   'auto-lock-games',
--   '* * * * *',   -- runs every minute
--   $$
--     update games
--     set status = 'locked'
--     where status = 'upcoming'
--       and kickoff_time <= now();
--   $$
-- );


-- -----------------------------------------------
-- FIX 6: Scores insert/upsert via service role
--   The `with check (false)` policy blocks anon
--   key writes but service role bypasses RLS.
--   This migration adds a clear comment and drops
--   the misleading policy name, replacing it with
--   one that accurately reflects intent.
-- -----------------------------------------------
drop policy if exists "Only service role can insert/update scores" on scores;
drop policy if exists "Only service role can update scores" on scores;

-- No anon/authenticated writes to scores at all.
-- All writes go through /api/score which uses the service role key.
-- Service role bypasses RLS, so no permissive insert policy is needed.
-- We explicitly block authenticated writes so there's no ambiguity.
create policy "Authenticated users cannot write scores directly"
  on scores for insert to authenticated
  with check (false);

create policy "Authenticated users cannot update scores directly"
  on scores for update to authenticated
  using (false);
