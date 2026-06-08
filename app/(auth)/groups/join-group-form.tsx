'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export function JoinGroupForm({ userId }: { userId: string }) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function join(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim()) return
    setLoading(true)

    const { data: group, error: findError } = await supabase
      .from('groups')
      .select('id, name')
      .eq('invite_code', code.trim().toUpperCase())
      .single()

    if (findError || !group) {
      setLoading(false)
      toast.error('Group not found. Check the invite code.')
      return
    }

    const { error } = await supabase
      .from('group_members')
      .insert({ group_id: group.id, user_id: userId })

    setLoading(false)
    if (error?.code === '23505') {
      toast.info('You\'re already in that group!')
    } else if (error) {
      toast.error(error.message)
    } else {
      toast.success(`Joined "${group.name}"!`)
      setCode('')
      router.refresh()
    }
  }

  return (
    <form onSubmit={join} className="rounded-xl border border-border bg-card p-5 space-y-4">
      <h3 className="font-bold flex items-center gap-2">
        <Users className="h-4 w-4 text-primary" />
        Join a Group
      </h3>
      <div className="space-y-2">
        <Label htmlFor="invite-code">Invite Code</Label>
        <Input
          id="invite-code"
          placeholder="ABC123"
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          maxLength={6}
          className="font-mono tracking-widest"
          required
        />
      </div>
      <Button type="submit" variant="outline" className="w-full" disabled={loading}>
        {loading ? 'Joining…' : 'Join Group'}
      </Button>
    </form>
  )
}
