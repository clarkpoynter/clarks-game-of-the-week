import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { Users, Trophy, Medal } from 'lucide-react'
import { cn } from '@/lib/utils'

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: group } = await supabase
    .from('groups')
    .select('*')
    .eq('id', id)
    .single()

  if (!group) notFound()

  // Check membership
  const { data: membership } = await supabase
    .from('group_members')
    .select('id')
    .eq('group_id', id)
    .eq('user_id', user.id)
    .single()

  if (!membership) redirect('/groups')

  const { data: members } = await supabase
    .from('group_members')
    .select('user_id, profiles(username, avatar_url)')
    .eq('group_id', id)

  // Get scores for all members
  const memberIds = members?.map(m => m.user_id) ?? []
  const { data: leaderboard } = await supabase
    .from('leaderboard_view')
    .select('*')
    .in('user_id', memberIds)
    .order('total_points', { ascending: false })

  function RankBadge({ rank }: { rank: number }) {
    if (rank === 1) return <Medal className="h-5 w-5 text-yellow-400" />
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />
    return <span className="text-sm font-bold text-muted-foreground">#{rank}</span>
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <a href="/groups" className="hover:text-foreground">Groups</a>
          <span>/</span>
          <span>{group.name}</span>
        </div>
        <h1 className="text-3xl font-extrabold flex items-center gap-3">
          <Users className="h-8 w-8 text-primary" />
          {group.name}
        </h1>
        <p className="text-muted-foreground mt-1 font-mono text-sm">
          Invite Code: <strong className="text-foreground tracking-widest">{group.invite_code}</strong>
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border bg-secondary/20 flex items-center gap-2">
          <Trophy className="h-4 w-4 text-primary" />
          <span className="font-semibold">Group Standings</span>
          <span className="ml-auto text-sm text-muted-foreground">{members?.length} members</span>
        </div>

        {leaderboard?.map((entry, i) => {
          const isMe = entry.user_id === user.id
          const groupRank = i + 1
          return (
            <div
              key={entry.user_id}
              className={cn(
                'flex items-center gap-4 px-6 py-4 border-b border-border/50 last:border-0',
                isMe ? 'bg-primary/5' : 'hover:bg-secondary/20'
              )}
            >
              <div className="w-8 flex justify-center">
                <RankBadge rank={groupRank} />
              </div>
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                {entry.username?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className={cn('font-semibold truncate', isMe && 'text-primary')}>
                  @{entry.username}
                  {isMe && <span className="ml-1 text-xs text-primary/70">(you)</span>}
                </p>
                <p className="text-xs text-muted-foreground">Global #{entry.rank}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-black">{entry.total_points}</p>
                <p className="text-xs text-muted-foreground">pts</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
