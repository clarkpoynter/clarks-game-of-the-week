import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Users, Plus, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CreateGroupForm } from './create-group-form'
import { JoinGroupForm } from './join-group-form'

export default async function GroupsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: memberships } = await supabase
    .from('group_members')
    .select('group_id, groups(id, name, owner_id, invite_code)')
    .eq('user_id', user.id)

  const groups = memberships?.map(m => m.groups).filter(Boolean) ?? []

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold flex items-center gap-3">
          <Users className="h-8 w-8 text-primary" />
          Groups
        </h1>
        <p className="text-muted-foreground mt-1">Compete with friends in private leagues.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <CreateGroupForm userId={user.id} />
        <JoinGroupForm userId={user.id} />
      </div>

      <h2 className="text-xl font-bold mb-4">Your Groups</h2>

      {groups.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">You haven&apos;t joined any groups yet. Create one or join with an invite code.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {groups.map(group => (
            <Link
              key={(group as any).id}
              href={`/groups/${(group as any).id}`}
              className="rounded-xl border border-border bg-card p-5 hover:border-primary/50 transition-colors flex items-center justify-between"
            >
              <div>
                <h3 className="font-bold">{(group as any).name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Code: <span className="font-mono">{(group as any).invite_code}</span>
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
