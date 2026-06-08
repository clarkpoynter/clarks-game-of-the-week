import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Shield, Info } from 'lucide-react'
import { GameForm } from './game-form'
import { GamesList } from './games-list'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()

  if (!profile?.is_admin) redirect('/dashboard')

  const { data: games } = await supabase
    .from('games')
    .select('*')
    .order('kickoff_time', { ascending: false })

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          Admin Panel
        </h1>
        <p className="text-muted-foreground mt-1">Manage games, lock picks, and enter results.</p>
      </div>

      <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/5 px-4 py-3 flex items-start gap-3 mb-8 text-sm">
        <Info className="h-4 w-4 text-yellow-400 mt-0.5 shrink-0" />
        <div className="text-yellow-200/80">
          <strong className="text-yellow-300">Auto-lock:</strong> If you enabled{' '}
          <code className="text-xs bg-yellow-500/10 px-1 rounded">pg_cron</code> in migration 003,
          games lock automatically at kickoff. Otherwise use the &quot;Lock Picks&quot; button before
          the game starts.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <GameForm />
        <GamesList games={games ?? []} />
      </div>
    </div>
  )
}
