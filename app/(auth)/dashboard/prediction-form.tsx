'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Game, MarginBucket, TotalBucket } from '@/types/database'
import { cn } from '@/lib/utils'

const schema = z.object({
  winner_pick: z.string().min(1, 'Pick a winner'),
  margin_bucket: z.enum(['0-3', '4-7', '8-14', '15+'] as [MarginBucket, ...MarginBucket[]]),
  total_bucket: z.enum(['under-40', '40-49', '50-59', '60+'] as [TotalBucket, ...TotalBucket[]]),
  first_scorer: z.string().optional(),
})

type FormData = z.infer<typeof schema>

const MARGIN_OPTIONS: { value: MarginBucket; label: string }[] = [
  { value: '0-3', label: '0–3 pts' },
  { value: '4-7', label: '4–7 pts' },
  { value: '8-14', label: '8–14 pts' },
  { value: '15+', label: '15+ pts' },
]

const TOTAL_OPTIONS: { value: TotalBucket; label: string }[] = [
  { value: 'under-40', label: 'Under 40' },
  { value: '40-49', label: '40–49' },
  { value: '50-59', label: '50–59' },
  { value: '60+', label: '60+' },
]

export function PredictionForm({ game, userId }: { game: Game; userId: string }) {
  const router = useRouter()
  const supabase = createClient()
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const winner = watch('winner_pick')
  const margin = watch('margin_bucket')
  const total = watch('total_bucket')

  async function onSubmit(data: FormData) {
    setSubmitting(true)
    const { error } = await supabase.from('predictions').insert({
      user_id: userId,
      game_id: game.id,
      winner_pick: data.winner_pick,
      margin_bucket: data.margin_bucket,
      total_bucket: data.total_bucket,
      first_scorer: data.first_scorer || null,
    })
    setSubmitting(false)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Pick locked in! Good luck.')
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-border bg-card p-6 space-y-8">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <Lock className="h-5 w-5 text-primary" />
        Make Your Pick
      </h2>

      {/* Winner */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Winner <span className="text-primary">+50 pts</span></Label>
          {errors.winner_pick && <span className="text-sm text-destructive">{errors.winner_pick.message}</span>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[game.away_team, game.home_team].map(team => (
            <button
              key={team}
              type="button"
              onClick={() => setValue('winner_pick', team)}
              className={cn(
                'rounded-lg border-2 p-4 text-center font-bold text-lg transition-all',
                winner === team
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-secondary/20 hover:border-primary/50'
              )}
            >
              {team}
            </button>
          ))}
        </div>
      </div>

      {/* Margin */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Winning Margin <span className="text-primary">+30 pts</span></Label>
          {errors.margin_bucket && <span className="text-sm text-destructive">{errors.margin_bucket.message}</span>}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {MARGIN_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setValue('margin_bucket', value)}
              className={cn(
                'rounded-lg border-2 p-3 text-sm font-medium transition-all',
                margin === value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-secondary/20 hover:border-primary/50'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Total */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Total Points <span className="text-primary">+20 pts</span></Label>
          {errors.total_bucket && <span className="text-sm text-destructive">{errors.total_bucket.message}</span>}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {TOTAL_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setValue('total_bucket', value)}
              className={cn(
                'rounded-lg border-2 p-3 text-sm font-medium transition-all',
                total === value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-secondary/20 hover:border-primary/50'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* First Scorer (Optional) */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">
          First Scoring Team <span className="text-primary">+10 pts</span>
          <span className="ml-2 text-sm text-muted-foreground font-normal">(Optional)</span>
        </Label>
        <div className="grid grid-cols-2 gap-3">
          {[game.away_team, game.home_team].map(team => {
            const firstScorer = watch('first_scorer')
            return (
              <button
                key={team}
                type="button"
                onClick={() => setValue('first_scorer', firstScorer === team ? '' : team)}
                className={cn(
                  'rounded-lg border-2 p-3 text-sm font-medium transition-all',
                  firstScorer === team
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-secondary/20 hover:border-primary/50'
                )}
              >
                {team}
              </button>
            )
          })}
        </div>
      </div>

      <Button type="submit" className="w-full h-12 text-base font-bold" disabled={submitting}>
        {submitting ? 'Locking in…' : '🔒 Lock In Pick'}
      </Button>
    </form>
  )
}
