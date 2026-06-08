import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Trophy, Medal, Flame } from 'lucide-react'
import { cn } from '@/lib/utils'

export const revalidate = 60

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <Medal className="h-5 w-5 text-yellow-400" />
  if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />
  return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const params = await searchParams
  const MAX_RANK = 100
  const pageSize = 25
  const page = Math.max(1, parseInt(params.page ?? '1'))
  const from = (page - 1) * pageSize
  // Never exceed rank 100
  const to = Math.min(from + pageSize - 1, MAX_RANK - 1)

  const { data: entries, count } = await supabase
    .from('leaderboard_view')
    .select('*', { count: 'exact' })
    .lte('rank', MAX_RANK)
    .order('rank', { ascending: true })
    .range(from, to)

  const { data: userEntry } = await supabase
    .from('leaderboard_view')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const totalPages = Math.ceil(Math.min(count ?? 0, MAX_RANK) / pageSize)

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold flex items-center gap-3">
          <Trophy className="h-8 w-8 text-primary" />
          Global Leaderboard
        </h1>
        <p className="text-muted-foreground mt-1">Top 100 active players. Rankings update after each game.</p>
      </div>

      {/* Current user position */}
      {userEntry && (
        <div className="rounded-xl border border-primary/40 bg-primary/5 p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RankBadge rank={userEntry.rank} />
            <div>
              <p className="font-semibold">Your Position</p>
              <p className="text-sm text-muted-foreground">@{userEntry.username}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-primary">{userEntry.total_points}</p>
            <p className="text-xs text-muted-foreground">total pts</p>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-0 text-xs font-semibold text-muted-foreground uppercase tracking-wide px-6 py-3 border-b border-border bg-secondary/20">
          <span className="w-10">Rank</span>
          <span>Player</span>
          <span className="w-24 text-right">Total</span>
          <span className="w-20 text-right hidden sm:block">This Week</span>
          <span className="w-16 text-right hidden md:block">Streak</span>
        </div>

        {entries?.length === 0 && (
          <div className="px-6 py-12 text-center text-muted-foreground">
            No entries yet. Be the first to submit a pick!
          </div>
        )}

        {entries?.map((entry, i) => {
          const isCurrentUser = entry.user_id === user.id
          return (
            <div
              key={entry.user_id}
              className={cn(
                'grid grid-cols-[auto_1fr_auto_auto_auto] gap-0 items-center px-6 py-4 border-b border-border/50 last:border-0 transition-colors',
                isCurrentUser ? 'bg-primary/5' : 'hover:bg-secondary/20'
              )}
            >
              <div className="w-10 flex items-center">
                <RankBadge rank={entry.rank} />
              </div>
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                  {entry.username?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className={cn('font-semibold truncate', isCurrentUser && 'text-primary')}>
                    @{entry.username}
                    {isCurrentUser && <span className="ml-2 text-xs text-primary/70">(you)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">{entry.prediction_count} picks</p>
                </div>
              </div>
              <div className="w-24 text-right">
                <span className="text-lg font-black">{entry.total_points}</span>
                <span className="text-xs text-muted-foreground ml-0.5">pts</span>
              </div>
              <div className="w-20 text-right hidden sm:block text-sm text-muted-foreground">
                {entry.weekly_points > 0 ? `+${entry.weekly_points}` : '—'}
              </div>
              <div className="w-16 text-right hidden md:flex items-center justify-end gap-1">
                {entry.current_streak > 0 && (
                  <>
                    <Flame className="h-3.5 w-3.5 text-orange-400" />
                    <span className="text-sm font-medium text-orange-400">{entry.current_streak}</span>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          {page > 1 && (
            <a
              href={`/leaderboard?page=${page - 1}`}
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary/50 transition-colors"
            >
              Previous
            </a>
          )}
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <a
              href={`/leaderboard?page=${page + 1}`}
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium hover:border-primary/50 transition-colors"
            >
              Next
            </a>
          )}
        </div>
      )}
    </div>
  )
}
