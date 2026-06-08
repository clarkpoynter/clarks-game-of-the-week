'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export function GameForm() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    home_team: '',
    away_team: '',
    kickoff_time: '',
    week_label: '',
  })

  function update(key: string, value: string) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.from('games').insert({
      ...form,
      status: 'upcoming',
    })
    setLoading(false)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Game created!')
      setForm({ home_team: '', away_team: '', kickoff_time: '', week_label: '' })
      router.refresh()
    }
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-border bg-card p-6 space-y-4">
      <h2 className="text-lg font-bold flex items-center gap-2">
        <Plus className="h-5 w-5 text-primary" />
        Create Game
      </h2>

      <div className="space-y-2">
        <Label>Week Label</Label>
        <Input placeholder="Week 1 — Chiefs vs Bills" value={form.week_label} onChange={e => update('week_label', e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>Away Team</Label>
          <Input placeholder="Chiefs" value={form.away_team} onChange={e => update('away_team', e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label>Home Team</Label>
          <Input placeholder="Bills" value={form.home_team} onChange={e => update('home_team', e.target.value)} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Kickoff Time</Label>
        <Input type="datetime-local" value={form.kickoff_time} onChange={e => update('kickoff_time', e.target.value)} required />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Creating…' : 'Create Game'}
      </Button>
    </form>
  )
}
