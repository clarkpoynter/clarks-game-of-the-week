import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { calculateScore } from '@/lib/scoring'

export async function POST(req: Request) {
  // Auth check: verify the calling user has a valid session AND is an admin.
  // We use a session-aware server client for the auth check, then switch to
  // the admin client for the actual writes (which bypass RLS).
  const supabaseSession = await createClient()
  const { data: { user } } = await supabaseSession.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabaseSession
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()

  if (!profile?.is_admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  // Use the service-role client for all writes — bypasses RLS on scores table.
  const supabase = await createAdminClient()

  let body: { gameId: string; firstScorer?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { gameId, firstScorer } = body
  if (!gameId) return NextResponse.json({ error: 'gameId is required' }, { status: 400 })

  const { data: game } = await supabase
    .from('games')
    .select('*')
    .eq('id', gameId)
    .single()

  if (!game || game.status !== 'final') {
    return NextResponse.json({ error: 'Game not found or not final' }, { status: 400 })
  }

  const { data: predictions } = await supabase
    .from('predictions')
    .select('*')
    .eq('game_id', gameId)

  if (!predictions || predictions.length === 0) {
    return NextResponse.json({ message: 'No predictions to score', scored: 0 })
  }

  const scoredRows = predictions.map(pred => {
    const breakdown = calculateScore(game, pred, firstScorer ?? null)
    return {
      user_id: pred.user_id,
      game_id: gameId,
      winner_points: breakdown.winner_points,
      margin_points: breakdown.margin_points,
      total_points: breakdown.total_points,
      first_scorer_points: breakdown.first_scorer_points,
      points: breakdown.total,
    }
  })

  // Upsert all scores in one call.
  const { error: scoreError } = await supabase
    .from('scores')
    .upsert(scoredRows, { onConflict: 'user_id,game_id' })

  if (scoreError) return NextResponse.json({ error: scoreError.message }, { status: 500 })

  // Assign ranks via a single Postgres function call — no N-round-trips.
  const { error: rankError } = await supabase.rpc('assign_game_ranks', {
    p_game_id: gameId,
  })

  if (rankError) return NextResponse.json({ error: rankError.message }, { status: 500 })

  return NextResponse.json({ success: true, scored: scoredRows.length })
}
