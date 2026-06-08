'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trophy, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

export default function OnboardingPage() {
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function save(e: React.FormEvent) {
    e.preventDefault()
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '')
    if (clean.length < 3) {
      toast.error('Username must be at least 3 characters (letters, numbers, underscores only)')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error } = await supabase
      .from('profiles')
      .update({ username: clean })
      .eq('id', user.id)

    setLoading(false)
    if (error?.code === '23505') {
      toast.error('That username is taken. Try another.')
    } else if (error) {
      toast.error(error.message)
    } else {
      toast.success('Username set!')
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Trophy className="h-10 w-10 text-primary mx-auto mb-3" />
          <h1 className="text-2xl font-bold">One last thing</h1>
          <p className="text-muted-foreground mt-1">Pick a username before you start competing.</p>
        </div>

        <div className="rounded-xl border border-border bg-card p-8">
          <form onSubmit={save} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  placeholder="coolpredictor99"
                  className="pl-9"
                  value={username}
                  onChange={e => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  minLength={3}
                  maxLength={20}
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground">3–20 characters. Letters, numbers, underscores.</p>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Saving…' : 'Set Username & Continue'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
