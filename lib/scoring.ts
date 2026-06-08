import type { Game, Prediction, MarginBucket, TotalBucket } from '@/types/database'

export const POINTS = {
  WINNER: 50,
  MARGIN: 30,
  TOTAL: 20,
  FIRST_SCORER: 10,
  MAX: 110,
} as const

export function getMarginBucket(diff: number): MarginBucket {
  if (diff <= 3) return '0-3'
  if (diff <= 7) return '4-7'
  if (diff <= 14) return '8-14'
  return '15+'
}

export function getTotalBucket(total: number): TotalBucket {
  if (total < 40) return 'under-40'
  if (total < 50) return '40-49'
  if (total < 60) return '50-59'
  return '60+'
}

export interface ScoreBreakdown {
  winner_points: number
  margin_points: number
  total_points: number
  first_scorer_points: number
  total: number
}

export function calculateScore(
  game: Game,
  prediction: Prediction,
  actualFirstScorer?: string | null
): ScoreBreakdown {
  if (
    game.final_home_score === null ||
    game.final_away_score === null
  ) {
    return { winner_points: 0, margin_points: 0, total_points: 0, first_scorer_points: 0, total: 0 }
  }

  const homeScore = game.final_home_score
  const awayScore = game.final_away_score
  const diff = Math.abs(homeScore - awayScore)
  const total = homeScore + awayScore
  const winner = homeScore > awayScore ? game.home_team : game.away_team

  const winner_points = prediction.winner_pick === winner ? POINTS.WINNER : 0
  const margin_points = prediction.margin_bucket === getMarginBucket(diff) ? POINTS.MARGIN : 0
  const total_points = prediction.total_bucket === getTotalBucket(total) ? POINTS.TOTAL : 0
  const first_scorer_points =
    actualFirstScorer && prediction.first_scorer === actualFirstScorer
      ? POINTS.FIRST_SCORER
      : 0

  return {
    winner_points,
    margin_points,
    total_points,
    first_scorer_points,
    total: winner_points + margin_points + total_points + first_scorer_points,
  }
}

export function formatMarginBucket(bucket: MarginBucket): string {
  const labels: Record<MarginBucket, string> = {
    '0-3': '0–3 points',
    '4-7': '4–7 points',
    '8-14': '8–14 points',
    '15+': '15+ points',
  }
  return labels[bucket]
}

export function formatTotalBucket(bucket: TotalBucket): string {
  const labels: Record<TotalBucket, string> = {
    'under-40': 'Under 40',
    '40-49': '40–49',
    '50-59': '50–59',
    '60+': '60+',
  }
  return labels[bucket]
}
