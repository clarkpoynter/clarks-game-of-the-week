-- =============================================
-- Seed Data — Clark's Game of the Week
-- Run AFTER creating auth users manually or via Supabase dashboard
-- =============================================

-- Make a user an admin (replace with actual user id from auth.users)
-- update profiles set is_admin = true where username = 'clark';

-- Sample game
insert into games (home_team, away_team, kickoff_time, week_label, status)
values (
  'Bills',
  'Chiefs',
  now() + interval '3 days',
  'Week 1 — Chiefs vs Bills',
  'upcoming'
);
