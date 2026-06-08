'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export function EditUsernameForm({ currentUsername }: { currentUsername: string }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(currentUsername)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function save() {
    const clean = value.trim().toLowerCase().replace(/[^a-z0-9_]/g, '')
    if (clean.length < 3) { toast.error('At least 3 characters required'); return }
    if (clean === currentUsername) { setEditing(false); return }
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase
      .from('profiles')
      .update({ username: clean })
      .eq('id', user!.id)
    setLoading(false)
    if (error?.code === '23505') {
      toast.error('That username is already taken.')
    } else if (error) {
      toast.error(error.message)
    } else {
      toast.success('Username updated!')
      setEditing(false)
      router.refresh()
    }
  }

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-sm"
      >
        <Pencil className="h-3.5 w-3.5" />
        Change username
      </button>
    )
  }

  return (
    <div className="flex items-center gap-2 mt-2">
      <Input
        value={value}
        onChange={e => setValue(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
        className="h-8 w-44 text-sm"
        maxLength={20}
        autoFocus
        onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }}
      />
      <Button size="icon" className="h-8 w-8" onClick={save} disabled={loading}>
        <Check className="h-3.5 w-3.5" />
      </Button>
      <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setValue(currentUsername); setEditing(false) }}>
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  )
}
