import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, MapPin, MessageCircle, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { AppShell, Currency, DemoNotice, GroundCard, MatchFacts, PageIntro } from "@/components/pitchmatch/ui";
import { BookingPanel, OpponentRequestForm } from "@/components/pitchmatch/forms";
import { usePitchMatch } from "@/components/pitchmatch/preview-store";
import { Button } from "@/components/ui/button";
import { getAvailableSlots, getNextFourteenDays, getOpenMatches, formatDate, formatTime, getTodayKey, type Slot } from "@/lib/pitchmatch-domain";

export const Route = createFileRoute("/g/$slug")({
  head: ({ params }) => ({ meta: [
    { title: `Book a cricket ground | PitchMatch` },
    { name: "description", content: `Check cricket ground availability and meet local teams on PitchMatch.` },
    { property: "og:title", content: `Book a cricket ground | PitchMatch` },
    { property: "og:description", content: `Check cricket ground availability and meet local teams on PitchMatch.` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@PitchMatch" },
    { name: "twitter:description", content: `Find cricket slots at ${params.slug.replaceAll("-", " ")}.` },
  ] }),
  component: GroundPage,
});

function GroundPage() {
  const { slug } = Route.useParams();
  const { data } = usePitchMatch();
  const ground = data?.grounds.find((item) => item.slug === slug && item.isActive);
  const days = useMemo(() => getNextFourteenDays(), []);
  const [selectedDate, setSelectedDate] = useState(() => days[0]?.key ?? getTodayKey());
  const [chosenSlot, setChosenSlot] = useState<Slot | null>(null);
  const [selectedMatchId, setSelectedMatchId] = useState("");
  const [copied, setCopied] = useState(false);
  const { refresh } = usePitchMatch();
  const slots = useMemo(() => ground && data ? getAvailableSlots(data, ground.id, selectedDate) : [], [data, ground, selectedDate]);
  const openMatches = useMemo(() => ground && data ? getOpenMatches(data, getTodayKey()).filter((match) => match.groundId === ground.id) : [], [data, ground]);
  const selectedMatch = openMatches.find((match) => match.id === selectedMatchId);

  useEffect(() => {
    if (chosenSlot && !slots.some((slot) => slot.slot?.id === chosenSlot.id)) setChosenSlot(null);
  }, [chosenSlot, slots]);

  async function copyBookingLink() {
    if (typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (!ground || !data) {
    return <AppShell active="matches"><div className="rounded-3xl bg-card p-8 text-center shadow-soft"><h1 className="font-display text-2xl font-black">That ground isn’t on the list yet</h1><p className="mt-2 text-muted-foreground">Head back and pick another local pitch.</p><Button asChild className="mt-5 min-h-11 rounded-full"><Link to="/matches"><ArrowLeft aria-hidden="true" /> Back to matches</Link></Button></div></AppShell>;
  }

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`Book a match at ${ground.name} in ${ground.area}: ${typeof window === "undefined" ? "" : window.location.href}`)}`;

  return (
    <AppShell active="matches">
      <DemoNotice />
      <div className="mb-5"><Link to="/matches" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-extrabold text-muted-foreground hover:bg-secondary hover:text-foreground"><ArrowLeft className="h-4 w-4" aria-hidden="true" />All matches</Link></div>
      <section className="overflow-hidden rounded-3xl bg-card shadow-card">
        <div className="relative aspect-[16/8] max-h-[28rem] min-h-56 bg-muted sm:aspect-[16/7]"><img src={ground.photoUrls[0] ?? "/images/pitchmatch-ground.jpg"} alt={`${ground.name}, cricket ground in ${ground.area}`} className="h-full w-full object-cover" /><span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-2 text-sm font-extrabold shadow-soft"><BadgeCheck className="h-4 w-4 text-primary" aria-hidden="true" /> {ground.tags[0] ?? "Cricket ground"}</span></div>
        <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-8"><div className="max-w-3xl"><p className="text-sm font-black uppercase tracking-wide text-primary">{ground.area}</p><h1 className="mt-1 font-display text-3xl font-black sm:text-4xl">{ground.name} <span aria-hidden="true">🏟️</span></h1><p className="mt-2 flex items-start gap-2 font-semibold text-muted-foreground"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{ground.address}</p><p className="mt-3 text-base font-semibold leading-relaxed text-muted-foreground">{ground.description}</p></div><div className="flex items-center gap-4"><div><p className="font-display text-2xl font-black">₹{ground.pricePerSlot.toLocaleString("en-IN")}</p><p className="text-sm font-bold text-muted-foreground">per slot</p></div><Button aria-label="Share this ground on WhatsApp" asChild size="icon" variant="secondary" className="h-12 w-12 rounded-full"><a href={whatsapp} rel="noreferrer" target="_blank"><MessageCircle aria-hidden="true" /></a></Button><Button aria-label={copied ? "Link copied" : "Copy booking link"} className="h-12 w-12 rounded-full" onClick={copyBookingLink} size="icon" variant="outline"><ArrowRight aria-hidden="true" /></Button></div></div>
      </section>

      <section className="mt-9">
        <PageIntro eyebrow="Choose your day" title="Pick a slot and get playing" description="Fresh slots for the next two weeks, right here." />
        <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0" aria-label="Available dates">{days.map(({ key, date }, index) => <button key={key} aria-pressed={selectedDate === key} className={`min-w-[4.75rem] snap-start rounded-2xl border px-3 py-3 text-center transition-colors ${selectedDate === key ? "border-primary bg-primary text-primary-foreground shadow-soft" : "border-border bg-card text-foreground hover:bg-secondary"}`} onClick={() => { setSelectedDate(key); setChosenSlot(null); }} type="button"><span className="block text-xs font-bold opacity-80">{index === 0 ? "Today" : index === 1 ? "Tomorrow" : new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(date)}</span><span className="mt-1 block text-lg font-black">{date.getDate()}</span><span className="block text-xs font-bold opacity-80">{new Intl.DateTimeFormat("en-IN", { month: "short" }).format(date)}</span></button>)}</div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{slots.map((item) => <article key={`${item.startTime}-${item.endTime}`} className={`rounded-3xl border p-5 shadow-soft ${item.state === "open" ? "border-primary/50 bg-match-open" : item.state === "waiting" ? "border-accent/70 bg-match-waiting" : "border-border bg-match-full"}`}><div className="flex items-start justify-between gap-3"><div><p className="font-display text-xl font-black">{formatTime(item.startTime)}–{formatTime(item.endTime)}</p><p className={`mt-1 text-sm font-extrabold ${item.state === "waiting" ? "text-foreground" : "text-muted-foreground"}`}>{item.state === "open" ? "Free" : item.state === "waiting" ? "Waiting for opponent" : "Match on"}</p></div><span className="rounded-full bg-card/80 px-3 py-1 text-xs font-black">{item.state === "open" ? "OPEN" : item.state === "waiting" ? "JOIN" : "FULL"}</span></div>{item.state === "waiting" && item.host ? <><div className="mt-4 rounded-2xl bg-card/80 p-3"><p className="font-extrabold">{item.host.teamName} <span aria-hidden="true">🏏</span></p><p className="mt-1 text-sm font-bold text-muted-foreground"><Currency amount={Math.ceil(ground.pricePerSlot / 2)} /> per team</p></div><Button className="mt-3 min-h-11 w-full rounded-full" onClick={() => { setChosenSlot(null); setSelectedMatchId(item.slot?.id ?? ""); document.getElementById("booking-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>Challenge them <Users aria-hidden="true" /></Button></> : item.state === "open" ? <Button className="mt-4 min-h-11 w-full rounded-full" onClick={() => { setSelectedMatchId(""); setChosenSlot(item.slot ?? { id: "", groundId: ground.id, date: selectedDate, startTime: item.startTime, endTime: item.endTime, status: "full" }); document.getElementById("booking-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>Book this slot <ArrowRight aria-hidden="true" /></Button> : <p className="mt-5 rounded-xl bg-card/70 px-3 py-2 text-sm font-bold text-muted-foreground">This one’s already on the pitch.</p>}</article>)}</div>
        {!slots.length ? <p className="mt-5 rounded-2xl bg-muted p-5 text-center font-bold text-muted-foreground">No slots on this day. Try another date.</p> : null}
      </section>

      {chosenSlot || selectedMatch ? <section id="booking-panel" className="scroll-mt-24 mt-9 rounded-3xl border border-border bg-card p-5 shadow-card sm:p-7"><div className="mb-5"><p className="text-sm font-black uppercase tracking-wide text-primary">{selectedMatch ? "Join the match" : "Make it your match"}</p><h2 className="font-display text-2xl font-black">{selectedMatch ? "Challenge this team" : "Who's playing?"}</h2></div>{selectedMatch ? <OpponentRequestForm hostName={selectedMatch.teamName} pricePerTeam={Math.ceil(ground.pricePerSlot / 2)} slotId={selectedMatch.id} /> : chosenSlot ? <BookingPanel date={selectedDate} ground={ground} slot={chosenSlot} /> : null}<Button className="mt-4 min-h-10 rounded-full" onClick={() => { setChosenSlot(null); setSelectedMatchId(""); refresh(); }} size="sm" variant="ghost">Pick another slot</Button></section> : null}

      {openMatches.length ? <section className="mt-10 rounded-3xl bg-secondary/60 p-5 sm:p-7"><h2 className="font-display text-xl font-black">Teams at {ground.name}</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{openMatches.map((match) => <article key={match.id} className="rounded-2xl bg-card p-4 shadow-soft"><p className="font-extrabold">{match.teamName} <span aria-hidden="true">🏏</span></p><MatchFacts date={formatDate(match.date)} startTime={match.startTime} endTime={match.endTime} area={ground.area} /></article>)}</div></section> : null}
    </AppShell>
  );
}