import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { GameCard } from './game-card'
import { PredictionForm } from './prediction-form'
import { PredictionConfirmation } from './prediction-confirmation'
import { Trophy, Clock } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: game }, { data: prediction }, { data: score }] = await Promise.all([
    supabase
      .from('games')
      .select('*')
      .order('kickoff_time', { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from('predictions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('scores')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  const userPredictionForThisGame = prediction && game && prediction.game_id === game.id
    ? prediction
    : null

  const userScoreForThisGame = score && game && score.game_id === game.id
    ? score
    : null

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold flex items-center gap-3">
          <Trophy className="h-8 w-8 text-primary" />
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">This week&apos;s featured game</p>
      </div>

      {!game ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">No Game This Week Yet</h2>
          <p className="text-muted-foreground">Check back soon — the admin will post this week&apos;s matchup shortly.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <GameCard game={game} />

          {game.status === 'final' && userScoreForThisGame ? (
            <PredictionConfirmation
              prediction={userPredictionForThisGame}
              score={userScoreForThisGame}
              game={game}
            />
          ) : userPredictionForThisGame ? (
            <PredictionConfirmation prediction={userPredictionForThisGame} game={game} />
          ) : game.status === 'upcoming' ? (
            <PredictionForm game={game} userId={user.id} />
          ) : (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <p className="text-muted-foreground">Picks are locked for this game.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
