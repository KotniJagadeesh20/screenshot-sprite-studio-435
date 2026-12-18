import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, MapPin, Search, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AppShell, DemoNotice, GroundCard, SectionHeading } from "@/components/pitchmatch/ui";
import { usePitchMatch } from "@/components/pitchmatch/preview-store";
import { getOpenMatches, getTodayKey } from "@/lib/pitchmatch-domain";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PitchMatch — Book a ground and find your opponent" },
      { name: "description", content: "Find a nearby cricket ground, book a slot, and challenge a local team." },
      { property: "og:title", content: "PitchMatch — Book a ground and find your opponent" },
      { property: "og:description", content: "Find a nearby cricket ground, book a slot, and challenge a local team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "PitchMatch — Book a ground and find your opponent" },
      { name: "twitter:description", content: "Find a nearby cricket ground, book a slot, and challenge a local team." },
    ],
  }),
  component: Index,
});

function Index() {
  const { data } = usePitchMatch();
  const grounds = data?.grounds.filter((ground) => ground.isActive) ?? [];
  const openMatches = data ? getOpenMatches(data, getTodayKey()).slice(0, 2) : [];

  return (
    <AppShell active="home">
      <DemoNotice />
      <section className="pitch-hero relative isolate overflow-hidden rounded-[1.5rem] text-primary-foreground shadow-soft sm:rounded-[2rem]">
        <div className="relative z-10 flex min-h-[26rem] flex-col items-start justify-center gap-6 px-6 py-10 sm:min-h-[32rem] sm:px-12 lg:px-16">
          <div className="flex items-center gap-2 rounded-full border border-primary-foreground/30 bg-primary-foreground/10 px-4 py-2 text-sm font-bold backdrop-blur-sm"><Sparkles className="h-4 w-4" aria-hidden="true" /> Weekend cricket starts here</div>
          <h1 className="pitch-hero-title max-w-3xl font-display text-4xl font-black leading-[1.08] sm:text-6xl">Book a ground. Find your opponent. Play. 🏏</h1>
          <p className="max-w-lg text-lg font-semibold leading-relaxed text-primary-foreground/90 sm:text-xl">Your next match is closer than you think.</p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg" className="min-h-12 rounded-full bg-accent px-7 text-accent-foreground shadow-soft hover:bg-accent/90"><a href="/matches"><Search aria-hidden="true" /> Find a match <ArrowRight aria-hidden="true" /></a></Button>
            <Button asChild size="lg" variant="outline" className="min-h-12 rounded-full border-primary-foreground/60 bg-primary-foreground/10 px-7 text-primary-foreground shadow-none hover:bg-primary-foreground/20 hover:text-primary-foreground"><a href="/owner">List your ground <MapPin aria-hidden="true" /></a></Button>
          </div>
          <div className="flex items-center gap-2 text-sm font-bold text-primary-foreground/85"><BadgeCheck className="h-4 w-4" aria-hidden="true" /> Made for your local cricket crew</div>
        </div>
      </section>

      <section className="mt-12 space-y-5">
        <SectionHeading eyebrow="Pick your pitch" title="Good grounds, good games" actionLabel="See all grounds" actionTo="/matches" />
        {data ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{grounds.slice(0, 3).map((ground) => <GroundCard key={ground.id} ground={ground} />)}</div> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"><div className="h-72 animate-pulse rounded-3xl bg-muted" /><div className="hidden h-72 animate-pulse rounded-3xl bg-muted sm:block" /><div className="hidden h-72 animate-pulse rounded-3xl bg-muted lg:block" /></div>}
      </section>

      <section className="mt-12 rounded-3xl bg-secondary/70 p-6 sm:p-8">
        <SectionHeading eyebrow="Teams looking to play" title="A few good matchups" actionLabel="Find opponents" actionTo="/matches" />
        <div className="mt-5 grid gap-3 md:grid-cols-2">{openMatches.length ? openMatches.map((match) => <div key={match.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-soft"><div><p className="text-xl font-extrabold">{match.teamName} <span aria-hidden="true">🏏</span></p><p className="mt-1 text-muted-foreground">{match.groundName} · {match.area}</p></div><Button asChild variant="secondary" className="min-h-11 rounded-full px-5"><a href={`/g/${match.groundSlug}`}>Challenge them <ArrowRight aria-hidden="true" /></a></Button></div>) : <p className="rounded-2xl bg-card p-5 text-muted-foreground">No matches yet. Be the first to book!</p>}</div>
      </section>
    </AppShell>
  );
}
