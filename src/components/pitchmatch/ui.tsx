import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CalendarDays, Camera, CircleUserRound, Clock3, MapPin, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { usePitchMatch } from "@/components/pitchmatch/preview-store";
import { formatTime, type Ground } from "@/lib/pitchmatch-domain";

export type AppNavItem = "home" | "matches" | "owner";

const NAV_ITEMS: Array<{ key: AppNavItem; label: string; href: "/" | "/matches" | "/owner"; icon: typeof Sparkles }> = [
  { key: "home", label: "Home", href: "/", icon: Sparkles },
  { key: "matches", label: "Matches", href: "/matches", icon: CalendarDays },
  { key: "owner", label: "My Ground", href: "/owner", icon: CircleUserRound },
];

export function AppShell({ active, children }: { active: AppNavItem; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background pb-24 sm:pb-10">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-7">
          <Link to="/" className="flex min-h-11 items-center gap-2 text-foreground" aria-label="PitchMatch home">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-xl text-primary-foreground shadow-soft" aria-hidden="true">🏏</span>
            <span className="font-display text-xl font-black">PitchMatch</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return <Link key={item.key} to={item.href} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${active === item.key ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}><Icon className="h-4 w-4" aria-hidden="true" />{item.label}</Link>;
            })}
          </nav>
          <Button asChild size="sm" className="min-h-11 rounded-full px-5"><Link to="/owner">List your ground</Link></Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-7 sm:py-8">{children}</main>
      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-border bg-card/95 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5 backdrop-blur-lg sm:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return <Link key={item.key} to={item.href} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-extrabold transition-colors ${active === item.key ? "text-primary" : "text-muted-foreground"}`}><Icon className="h-5 w-5" aria-hidden="true" /><span>{item.label}</span></Link>;
        })}
      </nav>
    </div>
  );
}

export function DemoNotice() {
  return <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border border-accent/70 bg-accent/25 px-4 py-3 text-sm font-bold text-foreground"><span aria-hidden="true">✨</span><span>Preview mode — grounds and bookings are saved only in this browser.</span><span className="font-semibold text-muted-foreground">Live sign-in, online bookings and photo upload are not connected yet.</span></div>;
}

export function SectionHeading({ eyebrow, title, actionLabel, actionTo }: { eyebrow: string; title: string; actionLabel?: string; actionTo?: "/matches" | "/owner" }) {
  return <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="mb-1 text-sm font-black uppercase tracking-wide text-primary">{eyebrow}</p><h2 className="font-display text-2xl font-black text-foreground sm:text-3xl">{title}</h2></div>{actionLabel && actionTo ? <Link to={actionTo} className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-extrabold text-primary transition-colors hover:bg-secondary">{actionLabel}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link> : null}</div>;
}

export function GroundCard({ ground }: { ground: Ground }) {
  return (
    <article className="pitch-card-hover overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
      <Link to="/g/$slug" params={{ slug: ground.slug }} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          <img src={ground.photoUrls[0] ?? "/images/pitchmatch-ground.jpg"} alt={`${ground.name} cricket ground`} className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]" />
          <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-card/95 px-3 py-1.5 text-xs font-extrabold text-foreground shadow-soft"><BadgeCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> {ground.tags[0] ?? "Cricket turf"}</span>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-xl font-black text-foreground">{ground.name}</h3><p className="mt-1 flex items-start gap-1.5 text-sm font-semibold text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{ground.area}</p></div><div className="shrink-0 text-right"><p className="text-lg font-black text-foreground">₹{ground.pricePerSlot.toLocaleString("en-IN")}</p><p className="text-xs font-bold text-muted-foreground">per slot</p></div></div>
          <div className="mt-4 flex flex-wrap gap-2">{ground.tags.slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">{tag}</span>)}</div>
          <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-sm font-extrabold text-primary"><span className="flex items-center gap-1.5"><Clock3 className="h-4 w-4" aria-hidden="true" /> Slots this week</span><span>See availability <ArrowRight className="inline h-4 w-4" aria-hidden="true" /></span></div>
        </div>
      </Link>
    </article>
  );
}

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="mb-7 max-w-3xl"><p className="mb-1 text-sm font-black uppercase tracking-wide text-primary">{eyebrow}</p><h1 className="font-display text-3xl font-black leading-tight text-foreground sm:text-4xl">{title}</h1><p className="mt-2 text-base font-semibold leading-relaxed text-muted-foreground">{description}</p></div>;
}

export function Currency({ amount }: { amount: number }) {
  return <span>₹{amount.toLocaleString("en-IN")}</span>;
}

export function MatchFacts({ date, startTime, endTime, area }: { date: string; startTime: string; endTime: string; area: string }) {
  return <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold text-muted-foreground"><span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />{date}</span><span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4 text-primary" aria-hidden="true" />{formatTime(startTime)}–{formatTime(endTime)}</span><span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-primary" aria-hidden="true" />{area}</span></div>;
}

export function useProfileName(): string {
  const { data } = usePitchMatch();
  return data?.profile?.displayName || "Ground owner";
}

export function PhotoPlaceholder() {
  return <div className="grid aspect-[16/10] place-items-center rounded-2xl border border-dashed border-border bg-muted text-sm font-bold text-muted-foreground"><span className="flex items-center gap-2"><Camera className="h-5 w-5" aria-hidden="true" />Ground photo</span></div>;
}