'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export function CreateGroupForm({ userId }: { userId: string }) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function create(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    const invite_code = generateCode()
    const { data: group, error } = await supabase
      .from('groups')
      .insert({ name: name.trim(), owner_id: userId, invite_code })
      .select()
      .single()

    if (!error && group) {
      await supabase.from('group_members').insert({ group_id: group.id, user_id: userId })
    }
    setLoading(false)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success(`Group "${name}" created! Share code: ${invite_code}`)
      setName('')
      router.refresh()
    }
  }

  return (
    <form onSubmit={create} className="rounded-xl border border-border bg-card p-5 space-y-4">
      <h3 className="font-bold flex items-center gap-2">
        <Plus className="h-4 w-4 text-primary" />
        Create a Group
      </h3>
      <div className="space-y-2">
        <Label htmlFor="group-name">Group Name</Label>
        <Input
          id="group-name"
          placeholder="The Prediction Pros"
          value={name}
          onChange={e => setName(e.target.value)}
          maxLength={50}
          required
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Creating…' : 'Create Group'}
      </Button>
    </form>
  )
}
