import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { User, Trophy, Flame, Target, Star, BarChart3 } from 'lucide-react'
import { EditUsernameForm } from '@/components/edit-username-form'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: stats } = await supabase
    .from('user_stats_view')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const { data: recentScores } = await supabase
    .from('scores')
    .select('*, games(home_team, away_team, week_label)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const achievements = [
    { label: 'Top 100 Finish', icon: '🏅', unlocked: stats?.best_finish !== null && (stats?.best_finish ?? 999) <= 100 },
    { label: 'Top 10 Finish', icon: '🥇', unlocked: stats?.best_finish !== null && (stats?.best_finish ?? 999) <= 10 },
    { label: '5-Week Streak', icon: '🔥', unlocked: (stats?.current_streak ?? 0) >= 5 },
    { label: '10-Week Streak', icon: '⚡', unlocked: (stats?.current_streak ?? 0) >= 10 },
    { label: 'First Pick', icon: '🎯', unlocked: (stats?.total_predictions ?? 0) >= 1 },
    { label: 'Perfect Score', icon: '💯', unlocked: (stats?.has_perfect ?? false) },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold flex items-center gap-3">
          <User className="h-8 w-8 text-primary" />
          Profile
        </h1>
      </div>

      {/* Profile header */}
      <div className="rounded-xl border border-border bg-card p-6 mb-6 flex items-center gap-5">
        <div className="h-20 w-20 rounded-full bg-primary/20 flex items-center justify-center text-3xl font-black text-primary shrink-0">
          {profile?.username?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-2xl font-bold">@{profile?.username ?? 'Player'}</h2>
          <p className="text-muted-foreground text-sm">{user.email}</p>
          {stats?.top_percentile && (
            <p className="text-primary text-sm font-medium mt-1">Top {stats.top_percentile}% of players</p>
          )}
          <EditUsernameForm currentUsername={profile?.username ?? ''} />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {[
          { icon: Trophy, label: 'Current Rank', value: stats?.current_rank ? `#${stats.current_rank}` : '—' },
          { icon: Star, label: 'Lifetime Points', value: stats?.lifetime_points ?? 0 },
          { icon: Trophy, label: 'Best Finish', value: stats?.best_finish ? `#${stats.best_finish}` : '—' },
          { icon: Flame, label: 'Current Streak', value: stats?.current_streak ?? 0 },
          { icon: Target, label: 'Accuracy', value: stats?.prediction_accuracy ? `${stats.prediction_accuracy}%` : '—' },
          { icon: BarChart3, label: 'Total Picks', value: stats?.total_predictions ?? 0 },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 mb-2">
              <Icon className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
            <p className="text-2xl font-black">{value}</p>
          </div>
        ))}
      </div>

      {/* Achievements */}
      <div className="rounded-xl border border-border bg-card p-6 mb-6">
        <h3 className="text-lg font-bold mb-4">Achievements</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {achievements.map(({ label, icon, unlocked }) => (
            <div
              key={label}
              className={`rounded-lg border p-3 flex items-center gap-3 ${
                unlocked
                  ? 'border-primary/40 bg-primary/5'
                  : 'border-border bg-secondary/10 opacity-40 grayscale'
              }`}
            >
              <span className="text-2xl">{icon}</span>
              <span className="text-sm font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent picks */}
      {recentScores && recentScores.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="text-lg font-bold mb-4">Recent Picks</h3>
          <div className="space-y-3">
            {recentScores.map(score => (
              <div key={score.id} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div>
                  <p className="font-medium text-sm">
                    {(score.games as any)?.away_team} @ {(score.games as any)?.home_team}
                  </p>
                  <p className="text-xs text-muted-foreground">{(score.games as any)?.week_label}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{score.points} pts</p>
                  {score.rank && <p className="text-xs text-muted-foreground">#{score.rank}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
