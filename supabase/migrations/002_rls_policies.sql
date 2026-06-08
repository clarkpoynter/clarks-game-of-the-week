-- =============================================
-- Row Level Security Policies
-- =============================================

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table games enable row level security;
alter table predictions enable row level security;
alter table scores enable row level security;
alter table groups enable row level security;
alter table group_members enable row level security;

-- -----------------------------------------------
-- PROFILES policies
-- -----------------------------------------------
create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

-- -----------------------------------------------
-- GAMES policies
-- -----------------------------------------------
create policy "Games are viewable by authenticated users"
  on games for select to authenticated using (true);

create policy "Only admins can insert games"
  on games for insert to authenticated
  with check (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

create policy "Only admins can update games"
  on games for update to authenticated
  using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- -----------------------------------------------
-- PREDICTIONS policies
-- -----------------------------------------------
create policy "Users can view their own predictions"
  on predictions for select to authenticated
  using (auth.uid() = user_id);

create policy "Admins can view all predictions"
  on predictions for select to authenticated
  using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

create policy "Users can insert their own prediction when game is upcoming"
  on predictions for insert to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from games where id = game_id and status = 'upcoming'
    )
  );

-- -----------------------------------------------
-- SCORES policies
-- -----------------------------------------------
create policy "Scores are viewable by authenticated users"
  on scores for select to authenticated using (true);

create policy "Only service role can insert/update scores"
  on scores for insert
  with check (false); -- enforced via service role in API

create policy "Only service role can update scores"
  on scores for update
  using (false);

-- -----------------------------------------------
-- GROUPS policies
-- -----------------------------------------------
create policy "Groups are viewable by their members"
  on groups for select to authenticated
  using (
    exists (
      select 1 from group_members
      where group_id = groups.id and user_id = auth.uid()
    )
  );

create policy "Authenticated users can create groups"
  on groups for insert to authenticated
  with check (auth.uid() = owner_id);

create policy "Group owners can update their groups"
  on groups for update to authenticated
  using (auth.uid() = owner_id);

-- -----------------------------------------------
-- GROUP MEMBERS policies
-- -----------------------------------------------
create policy "Members can view their groups"
  on group_members for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from groups where id = group_id and owner_id = auth.uid()
    )
  );

create policy "Users can join groups"
  on group_members for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Users can leave groups"
  on group_members for delete to authenticated
  using (auth.uid() = user_id);
