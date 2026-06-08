'use client'

import { useEffect, useState } from 'react'
import { format, formatDistanceToNow, isPast } from 'date-fns'
import { Clock, Lock, CheckCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Game } from '@/types/database'

const STATUS_CONFIG = {
  upcoming: { label: 'Open for Picks', color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30' },
  locked: { label: 'Picks Locked', color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30' },
  final: { label: 'Final', color: 'text-muted-foreground', bg: 'bg-muted/30 border-border' },
}

export function GameCard({ game }: { game: Game }) {
  const [timeLeft, setTimeLeft] = useState('')
  const kickoff = new Date(game.kickoff_time)
  const status = STATUS_CONFIG[game.status]

  useEffect(() => {
    function update() {
      if (isPast(kickoff)) {
        setTimeLeft('Kicked off')
        return
      }
      setTimeLeft(`${formatDistanceToNow(kickoff)} remaining`)
    }
    update()
    const id = setInterval(update, 60_000)
    return () => clearInterval(id)
  }, [game.kickoff_time])

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4 flex items-center justify-between border-b border-border">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium mb-0.5">
            {game.week_label}
          </p>
          <div className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${status.bg} ${status.color}`}>
            {game.status === 'upcoming' && (
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-400" />
              </span>
            )}
            {game.status === 'locked' && <Lock className="h-3 w-3" />}
            {game.status === 'final' && <CheckCircle className="h-3 w-3" />}
            {status.label}
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">{format(kickoff, 'EEE, MMM d')}</p>
          <p className="text-sm font-medium">{format(kickoff, 'h:mm a')}</p>
        </div>
      </div>

      {/* Teams */}
      <div className="px-6 py-8">
        <div className="flex items-center justify-between">
          {/* Away team */}
          <div className="text-center flex-1">
            <div className="text-4xl font-black tracking-tight">{game.away_team}</div>
            <div className="text-sm text-muted-foreground mt-1">Away</div>
            {game.status === 'final' && game.final_away_score !== null && (
              <div className="text-3xl font-bold text-primary mt-2">{game.final_away_score}</div>
            )}
          </div>

          {/* VS */}
          <div className="flex-none px-6">
            <div className="text-2xl font-black text-muted-foreground">@</div>
          </div>

          {/* Home team */}
          <div className="text-center flex-1">
            <div className="text-4xl font-black tracking-tight">{game.home_team}</div>
            <div className="text-sm text-muted-foreground mt-1">Home</div>
            {game.status === 'final' && game.final_home_score !== null && (
              <div className="text-3xl font-bold text-primary mt-2">{game.final_home_score}</div>
            )}
          </div>
        </div>

        {game.status === 'upcoming' && timeLeft && (
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            {timeLeft}
          </div>
        )}
      </div>
    </div>
  )
}
