import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell, DemoNotice, MatchFacts, PageIntro } from "@/components/pitchmatch/ui";
import { usePitchMatch } from "@/components/pitchmatch/preview-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getOpenMatches, getTodayKey, formatDate } from "@/lib/pitchmatch-domain";

export const Route = createFileRoute("/matches")({
  head: () => ({ meta: [
    { title: "Find cricket opponents near you | PitchMatch" },
    { name: "description", content: "Browse open cricket matches, find a local ground, and challenge a team." },
    { property: "og:title", content: "Find cricket opponents near you | PitchMatch" },
    { property: "og:description", content: "Browse open cricket matches, find a local ground, and challenge a team." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: MatchesPage,
});

function MatchesPage() {
  const { data } = usePitchMatch();
  const [area, setArea] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const matches = useMemo(() => data ? getOpenMatches(data, getTodayKey(), area.trim()).filter((match) => !selectedDate || match.date === selectedDate) : [], [data, area, selectedDate]);
  const areas = useMemo(() => [...new Set(data?.grounds.map((ground) => ground.area) ?? [])], [data]);

  return (
    <AppShell active="matches">
      <DemoNotice />
      <PageIntro eyebrow="Local teams, ready to play" title="Find your next match" description="Pick a date, find an open team nearby, and make it a friendly one." />

      <section className="mb-7 grid gap-3 rounded-3xl bg-secondary/60 p-4 sm:grid-cols-[1fr_auto] sm:p-5">
        <label className="relative"><span className="sr-only">Filter by area</span><MapPin className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" aria-hidden="true" /><Input className="min-h-12 rounded-2xl bg-card pl-12" onChange={(event) => setArea(event.target.value)} placeholder="Search an area" value={area} /></label>
        <label className="relative"><span className="sr-only">Filter by date</span><CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" aria-hidden="true" /><Input className="min-h-12 rounded-2xl bg-card pl-12 sm:w-56" min={getTodayKey()} onChange={(event) => setSelectedDate(event.target.value)} type="date" value={selectedDate} /></label>
        {areas.length > 1 ? <div className="sm:col-span-2"><p className="mb-2 text-sm font-bold text-muted-foreground">Popular nearby</p><div className="flex flex-wrap gap-2">{areas.map((item) => <Button className="min-h-10 rounded-full" key={item} onClick={() => setArea((current) => current === item ? "" : item)} size="sm" variant={area === item ? "default" : "outline"}>{item}</Button>)}</div></div> : null}
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-xl font-black">{matches.length} {matches.length === 1 ? "match" : "matches"} to join</h2><p className="text-sm font-bold text-muted-foreground">From today onwards</p></div>
      {matches.length ? <section className="grid gap-4 lg:grid-cols-2">{matches.map((match) => <article key={match.id} className="pitch-card-hover rounded-3xl border border-border/70 bg-card p-5 shadow-soft sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><span className="inline-flex items-center gap-1.5 rounded-full bg-match-waiting px-3 py-1 text-xs font-black text-foreground"><Users className="h-3.5 w-3.5" aria-hidden="true" /> Waiting for opponent</span><h3 className="mt-3 font-display text-2xl font-black">{match.teamName} <span aria-hidden="true">🏏</span></h3><p className="mt-1 text-base font-bold text-muted-foreground">{match.groundName}</p></div><div className="rounded-2xl bg-secondary px-4 py-3 text-center"><p className="font-display text-xl font-black">₹{Math.ceil(match.pricePerSlot / 2).toLocaleString("en-IN")}</p><p className="text-xs font-bold text-muted-foreground">per team</p></div></div><MatchFacts date={formatDate(match.date, { weekday: "short", day: "numeric", month: "short" })} startTime={match.startTime} endTime={match.endTime} area={match.area} /><Button asChild className="mt-5 min-h-12 w-full rounded-full sm:w-auto sm:px-7"><Link to="/g/$slug" params={{ slug: match.groundSlug }}>Challenge them <Search aria-hidden="true" /></Link></Button></article>)}</section> : <div className="rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-secondary text-primary"><CalendarDays className="h-7 w-7" aria-hidden="true" /></span><h2 className="mt-4 font-display text-xl font-black">No matches yet. Be the first to book!</h2><p className="mt-2 text-muted-foreground">Try a wider area or choose another date.</p><Button asChild className="mt-5 min-h-11 rounded-full"><Link to="/">Find a ground <MapPin aria-hidden="true" /></Link></Button></div>}
    </AppShell>
  );
}