# Clark's Game of the Week

> One Game. One Pick. One Leaderboard.

A free-to-play weekly sports prediction competition built with Next.js 15, Supabase, and Tailwind CSS.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (Google, Email, Magic Link) |
| State | React Query |
| Validation | Zod + React Hook Form |
| Deployment | Vercel |

---

## Features

- **Weekly Featured Game** — Admin posts one marquee matchup per week
- **Skill-Based Predictions** — Pick winner, margin bucket, total points bucket, and first scorer
- **Scoring Engine** — Up to 110 points: Winner (+50), Margin (+30), Total (+20), First Scorer (+10)
- **Global Leaderboard** — Live rankings with streak tracking
- **Private Groups** — Create or join groups with invite codes
- **Admin Panel** — Create games, lock picks, enter results, trigger scoring
- **Auth** — Google OAuth, email/password, magic link

---

## Quick Start

### 1. Clone and Install

```bash
git clone <repo>
cd clarks-game-of-the-week
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **Settings → API** and copy your Project URL and anon key
3. In the SQL Editor, run the migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
4. Optionally run `supabase/seed.sql` to add a sample game

### 3. Enable Auth Providers (Supabase Dashboard)

- **Email**: enabled by default
- **Google**: Settings → Auth → Providers → Google (add OAuth credentials)
- Set **Site URL** to `http://localhost:3000` (dev) or your production URL

### 4. Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 5. Make Yourself an Admin

After signing up, run in Supabase SQL Editor:

```sql
update profiles set is_admin = true where username = 'your-username';
```

### 6. Run Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deployment to Vercel

1. Push to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your Vercel URL)
4. Deploy

In Supabase dashboard, add your Vercel URL to:
- **Authentication → URL Configuration → Site URL**
- **Authentication → URL Configuration → Redirect URLs**

---

## Database Schema

```
profiles         — user accounts linked to Supabase Auth
games            — weekly featured games
predictions      — one per user per game
scores           — calculated after game goes final
groups           — private competition groups
group_members    — group membership
```

Views:
- `leaderboard_view` — global rankings with total/weekly points and streaks
- `user_stats_view` — per-user stat aggregates for the profile page

---

## Scoring Logic

| Category | Points |
|----------|--------|
| Correct winner | +50 |
| Correct margin bucket (0-3, 4-7, 8-14, 15+) | +30 |
| Correct total bucket (Under 40, 40-49, 50-59, 60+) | +20 |
| Correct first scoring team | +10 |
| **Maximum** | **110** |

Scoring is triggered by the admin via the Admin Panel after entering the final score. The `/api/score` endpoint calculates and stores all scores, then assigns ranks for that game.

---

## Project Structure

```
app/
  (auth)/          — protected routes (dashboard, leaderboard, profile, groups, admin)
  api/score/       — scoring API endpoint
  auth/callback/   — Supabase OAuth callback
  login/           — sign in page
  signup/          — sign up page
  page.tsx         — landing page
components/
  nav.tsx          — sticky navigation
  providers.tsx    — React Query + Sonner toasts
  ui/              — shadcn components
lib/
  supabase/        — server + client Supabase helpers
  scoring.ts       — scoring engine
  query-client.ts  — React Query setup
types/
  database.ts      — TypeScript types
supabase/
  migrations/      — SQL schema + RLS policies
  seed.sql         — sample data
```

---

## No Real Money

This app has no payment processing, no wagering, and no real-money functionality. Free-to-play prediction game for entertainment purposes only.
