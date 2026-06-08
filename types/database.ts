export type GameStatus = 'upcoming' | 'locked' | 'final'
export type MarginBucket = '0-3' | '4-7' | '8-14' | '15+'
export type TotalBucket = 'under-40' | '40-49' | '50-59' | '60+'

export interface Profile {
  id: string
  username: string
  avatar_url: string | null
  created_at: string
  is_admin: boolean
}

export interface Game {
  id: string
  home_team: string
  away_team: string
  kickoff_time: string
  status: GameStatus
  final_home_score: number | null
  final_away_score: number | null
  week_label: string
  created_at: string
}

export interface Prediction {
  id: string
  user_id: string
  game_id: string
  winner_pick: string
  margin_bucket: MarginBucket
  total_bucket: TotalBucket
  first_scorer: string | null
  created_at: string
}

export interface Score {
  id: string
  user_id: string
  game_id: string
  winner_points: number
  margin_points: number
  total_points: number
  first_scorer_points: number
  points: number
  rank: number | null
  created_at: string
}

export interface Group {
  id: string
  owner_id: string
  name: string
  invite_code: string
  created_at: string
}

export interface GroupMember {
  id: string
  group_id: string
  user_id: string
  joined_at: string
}

export interface LeaderboardEntry {
  rank: number
  user_id: string
  username: string
  avatar_url: string | null
  total_points: number
  weekly_points: number
  current_streak: number
  prediction_count: number
}

export interface GroupLeaderboardEntry extends LeaderboardEntry {
  group_rank: number
}

export interface Achievement {
  id: string
  label: string
  icon: string
  unlocked: boolean
}

export interface UserStats {
  current_rank: number | null
  lifetime_points: number
  best_finish: number | null
  current_streak: number
  prediction_accuracy: number
  top_percentile: number | null
  total_predictions: number
}
