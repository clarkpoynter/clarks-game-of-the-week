import Link from 'next/link'
import { Trophy, Zap, Users, BarChart3, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Minimal landing nav */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold">
              Clark&apos;s <span className="text-primary">GOTW</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/signup">Join Free</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden py-24 sm:py-32">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,166,35,0.08)_0%,_transparent_60%)]" />
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              This Week&apos;s Game is Live
            </div>

            <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-6">
              Clark&apos;s{' '}
              <span className="gold-shimmer">Game of the Week</span>
            </h1>

            <p className="text-xl sm:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              One Game. One Pick. One Leaderboard.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg px-8 h-14 font-bold" asChild>
                <Link href="/signup">
                  Join This Week&apos;s Contest
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 h-14" asChild>
                <Link href="/leaderboard">View Leaderboard</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 border-t border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-center mb-12">
              How It <span className="text-primary">Works</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Trophy,
                  title: 'Weekly Featured Game',
                  description: 'One marquee matchup selected every week. Everyone plays the same game.',
                },
                {
                  icon: Zap,
                  title: 'Skill-Based Predictions',
                  description: 'Pick the winner, margin, total points, and first scorer for up to 110 points.',
                },
                {
                  icon: BarChart3,
                  title: 'Global Leaderboard',
                  description: 'Compete against everyone. Rankings update the moment results are in.',
                },
                {
                  icon: Users,
                  title: 'Friend Groups',
                  description: 'Create private groups and compete with your friends head-to-head.',
                },
              ].map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-xl border border-border bg-card p-6 hover:border-primary/50 transition-colors"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scoring */}
        <section className="py-20 border-t border-border bg-card/30">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Up to <span className="text-primary">110 Points</span> Per Week
            </h2>
            <p className="text-muted-foreground mb-10">Every category you nail earns you points.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Winner', points: 50 },
                { label: 'Margin', points: 30 },
                { label: 'Total Points', points: 20 },
                { label: 'First Scorer', points: 10 },
              ].map(({ label, points }) => (
                <div key={label} className="rounded-xl border border-border bg-card p-5">
                  <div className="text-3xl font-black text-primary mb-1">+{points}</div>
                  <div className="text-sm text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 border-t border-border">
          <div className="mx-auto max-w-2xl px-4 text-center">
            <h2 className="text-4xl font-extrabold mb-4">
              Ready to <span className="text-primary">Compete?</span>
            </h2>
            <p className="text-muted-foreground mb-8 text-lg">
              Free to play. No real money. Just bragging rights.
            </p>
            <Button size="lg" className="text-lg px-10 h-14 font-bold" asChild>
              <Link href="/signup">
                Create Your Account
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-primary" />
            <span>Clark&apos;s Game of the Week</span>
          </div>
          <span>Free to play. No real money involved.</span>
        </div>
      </footer>
    </div>
  )
}
