'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, CheckCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Game } from '@/types/database'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

export function GamesList({ games }: { games: Game[] }) {
  const supabase = createClient()
  const router = useRouter()
  const [scores, setScores] = useState<Record<string, { home: string; away: string; first: string }>>({})
  const [loading, setLoading] = useState<string | null>(null)

  function updateScore(gameId: string, key: 'home' | 'away' | 'first', val: string) {
    setScores(s => ({ ...s, [gameId]: { ...s[gameId], [key]: val } }))
  }

  async function lockPicks(gameId: string) {
    setLoading(gameId + '-lock')
    const { error } = await supabase
      .from('games')
      .update({ status: 'locked' })
      .eq('id', gameId)
    setLoading(null)
    if (error) toast.error(error.message)
    else { toast.success('Picks locked!'); router.refresh() }
  }

  async function enterResult(gameId: string) {
    const s = scores[gameId]
    if (!s?.home || !s?.away) { toast.error('Enter both scores'); return }
    setLoading(gameId + '-result')
    const { error } = await supabase
      .from('games')
      .update({
        status: 'final',
        final_home_score: parseInt(s.home),
        final_away_score: parseInt(s.away),
      })
      .eq('id', gameId)

    if (!error) {
      // Trigger scoring via API
      await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, firstScorer: s.first }),
      })
      toast.success('Result entered & scores calculated!')
      router.refresh()
    } else {
      toast.error(error.message)
    }
    setLoading(null)
  }

  if (games.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center text-muted-foreground">
        No games yet. Create one!
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">All Games</h2>
      {games.map(game => (
        <div key={game.id} className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-bold">{game.away_team} @ {game.home_team}</p>
              <p className="text-xs text-muted-foreground">{game.week_label} · {format(new Date(game.kickoff_time), 'MMM d, h:mm a')}</p>
            </div>
            <span className={cn(
              'text-xs font-semibold px-2 py-1 rounded-full',
              game.status === 'upcoming' && 'bg-green-400/10 text-green-400',
              game.status === 'locked' && 'bg-yellow-400/10 text-yellow-400',
              game.status === 'final' && 'bg-muted/30 text-muted-foreground',
            )}>
              {game.status}
            </span>
          </div>

          {game.status === 'upcoming' && (
            <Button size="sm" variant="outline" onClick={() => lockPicks(game.id)} disabled={loading === game.id + '-lock'}>
              {loading === game.id + '-lock' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4 mr-1" />}
              Lock Picks
            </Button>
          )}

          {game.status === 'locked' && (
            <div className="space-y-3">
              <p className="text-sm font-medium">Enter Final Score</p>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder={`${game.away_team} score`}
                  className="w-32"
                  value={scores[game.id]?.away ?? ''}
                  onChange={e => updateScore(game.id, 'away', e.target.value)}
                  min={0}
                />
                <span className="text-muted-foreground">–</span>
                <Input
                  type="number"
                  placeholder={`${game.home_team} score`}
                  className="w-32"
                  value={scores[game.id]?.home ?? ''}
                  onChange={e => updateScore(game.id, 'home', e.target.value)}
                  min={0}
                />
              </div>
              <Input
                placeholder="First scoring team (optional)"
                value={scores[game.id]?.first ?? ''}
                onChange={e => updateScore(game.id, 'first', e.target.value)}
              />
              <Button size="sm" onClick={() => enterResult(game.id)} disabled={loading === game.id + '-result'}>
                {loading === game.id + '-result' ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <CheckCircle className="h-4 w-4 mr-1" />}
                Submit Result & Score
              </Button>
            </div>
          )}

          {game.status === 'final' && (
            <p className="text-sm text-muted-foreground">
              Final: {game.away_team} {game.final_away_score} – {game.final_home_score} {game.home_team}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
