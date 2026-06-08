import Link from 'next/link'
import { CheckCircle, Trophy, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatMarginBucket, formatTotalBucket, POINTS } from '@/lib/scoring'
import type { Prediction, Score, Game } from '@/types/database'

interface Props {
  prediction: Prediction | null
  score?: Score | null
  game: Game
}

export function PredictionConfirmation({ prediction, score, game }: Props) {
  if (!prediction) return null

  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-6 space-y-6">
      <div className="flex items-center gap-3">
        <CheckCircle className="h-6 w-6 text-primary" />
        <h2 className="text-xl font-bold">Pick Locked In</h2>
        <Badge variant="secondary" className="ml-auto">Submitted</Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <PickItem label="Winner" value={prediction.winner_pick} />
        <PickItem label="Margin" value={formatMarginBucket(prediction.margin_bucket)} />
        <PickItem label="Total Pts" value={formatTotalBucket(prediction.total_bucket)} />
        <PickItem label="First Scorer" value={prediction.first_scorer ?? '—'} />
      </div>

      {score && (
        <div className="border-t border-border/50 pt-4">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Scoring Breakdown</h3>
          <div className="space-y-2">
            <ScoreLine label="Winner Correct" points={score.winner_points} max={POINTS.WINNER} />
            <ScoreLine label="Margin Correct" points={score.margin_points} max={POINTS.MARGIN} />
            <ScoreLine label="Total Correct" points={score.total_points} max={POINTS.TOTAL} />
            <ScoreLine label="First Scorer" points={score.first_scorer_points} max={POINTS.FIRST_SCORER} />
            <div className="flex items-center justify-between pt-2 border-t border-border/50 font-bold">
              <span>Total Score</span>
              <span className="text-primary text-xl">{score.points} pts</span>
            </div>
          </div>

          {score.rank && (
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span>You ranked <strong className="text-foreground">#{score.rank}</strong> this week</span>
            </div>
          )}
        </div>
      )}

      <Button asChild className="w-full">
        <Link href="/leaderboard">
          <Trophy className="mr-2 h-4 w-4" />
          View Leaderboard
        </Link>
      </Button>
    </div>
  )
}

function PickItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-background/50 border border-border p-3 text-center">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="font-semibold text-sm">{value}</p>
    </div>
  )
}

function ScoreLine({ label, points, max }: { label: string; points: number; max: number }) {
  const earned = points > 0
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={earned ? 'text-foreground' : 'text-muted-foreground'}>{label}</span>
      <span className={earned ? 'text-primary font-semibold' : 'text-muted-foreground'}>
        {earned ? `+${points}` : '0'} / {max}
      </span>
    </div>
  )
}
