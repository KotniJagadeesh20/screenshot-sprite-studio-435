import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, CircleCheck, Info, MessageCircle, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate, formatTime, type Ground, type Slot } from "@/lib/pitchmatch-domain";
import { bookSlotPreview, requestOpponentPreview } from "@/lib/pitchmatch-store";
import { usePitchMatch } from "@/components/pitchmatch/preview-store";

function BookingFields({
  onSubmit,
  submitLabel,
  includeOpponents,
}: {
  onSubmit: (data: { teamName: string; phone: string; playersCount: number; openToOpponents: boolean }) => void;
  submitLabel: string;
  includeOpponents: boolean;
}) {
  const [teamName, setTeamName] = useState("");
  const [phone, setPhone] = useState("");
  const [playersCount, setPlayersCount] = useState("11");
  const [openToOpponents, setOpenToOpponents] = useState(includeOpponents);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const digits = phone.replace(/\D/g, "");
    const count = Number(playersCount);
    if (teamName.trim().length < 2) return setError("Add your team name to carry on.");
    if (digits.length < 10 || phone.length > 24) return setError("Add a phone number with at least 10 digits.");
    if (!Number.isInteger(count) || count < 1 || count > 30) return setError("Player count can be from 1 to 30.");
    setError("");
    onSubmit({ teamName, phone, playersCount: count, openToOpponents });
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2"><Label htmlFor="team-name">Team name</Label><Input autoComplete="organization" id="team-name" maxLength={80} onChange={(event) => setTeamName(event.target.value)} placeholder="e.g. Sunday Strikers" required value={teamName} /></div>
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <div className="space-y-2"><Label htmlFor="team-phone">Phone number</Label><Input autoComplete="tel" id="team-phone" inputMode="tel" maxLength={24} onChange={(event) => setPhone(event.target.value)} placeholder="Your team's contact" required value={phone} /></div>
        <div className="space-y-2"><Label htmlFor="player-count">Players</Label><Input id="player-count" inputMode="numeric" max={30} min={1} onChange={(event) => setPlayersCount(event.target.value)} required type="number" value={playersCount} /></div>
      </div>
      {includeOpponents ? <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-secondary/70 p-4 text-sm font-bold"><Checkbox checked={openToOpponents} onCheckedChange={(checked) => setOpenToOpponents(checked === true)} /><span><span className="block">Open to opponents</span><span className="mt-1 block font-semibold text-muted-foreground">Let another team join you and split the slot.</span></span></label> : null}
      {error ? <p aria-live="polite" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">{error}</p> : null}
      <Button className="min-h-12 w-full rounded-full text-base" type="submit">{submitLabel}<ArrowRight aria-hidden="true" /></Button>
      <p className="text-center text-xs font-semibold text-muted-foreground">Preview only — your details stay in this browser.</p>
    </form>
  );
}

export function BookingPanel({ ground, date, slot }: { ground: Ground; date: string; slot: Slot }) {
  const navigate = useNavigate();
  const { refresh } = usePitchMatch();
  const [error, setError] = useState("");

  function submit(input: { teamName: string; phone: string; playersCount: number; openToOpponents: boolean }) {
    try {
      const result = bookSlotPreview({ groundId: ground.id, date, startTime: slot.startTime, ...input });
      refresh();
      navigate({ to: "/manage/$token", params: { token: result.booking.bookingToken } });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Try another open slot.");
    }
  }

  return <div className="space-y-4"><div className="rounded-2xl bg-secondary/70 p-4"><p className="font-display text-lg font-black">{formatDate(date, { weekday: "long", day: "numeric", month: "long" })}</p><p className="mt-1 flex items-center gap-2 font-bold text-muted-foreground">{formatTime(slot.startTime)}–{formatTime(slot.endTime)} <span aria-hidden="true">·</span> ₹{ground.pricePerSlot.toLocaleString("en-IN")}</p></div><div className="flex items-start gap-2 text-sm font-semibold text-muted-foreground"><Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />You can share the team link with your captain after booking.</div>{error ? <p aria-live="polite" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">{error}</p> : null}<BookingFields includeOpponents onSubmit={submit} submitLabel="Book this slot" /></div>;
}

export function OpponentRequestForm({ slotId, hostName, pricePerTeam }: { slotId: string; hostName: string; pricePerTeam: number }) {
  const navigate = useNavigate();
  const { refresh } = usePitchMatch();
  const [error, setError] = useState("");

  function submit(input: { teamName: string; phone: string; playersCount: number }) {
    try {
      const result = requestOpponentPreview({ slotId, ...input });
      refresh();
      navigate({ to: "/manage/$token", params: { token: result.booking.bookingToken } });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Try another match.");
    }
  }

  return <div className="space-y-4"><div className="rounded-2xl bg-match-waiting p-4"><p className="flex items-center gap-2 font-display text-lg font-black"><Users className="h-5 w-5" aria-hidden="true" />{hostName}</p><p className="mt-1 font-bold text-muted-foreground">₹{pricePerTeam.toLocaleString("en-IN")} per team</p></div>{error ? <p aria-live="polite" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">{error}</p> : null}<BookingFields includeOpponents={false} onSubmit={submit} submitLabel="Challenge them" /></div>;
}

export function BookingConfirmation({ teamName, whatsappPhone, groundName, date, startTime, endTime }: { teamName: string; whatsappPhone: string; groundName: string; date: string; startTime: string; endTime: string }) {
  const formattedDate = formatDate(date, { weekday: "long", day: "numeric", month: "long" });
  const formattedTime = `${formatTime(startTime)}–${formatTime(endTime)}`;
  const message = encodeURIComponent(`Hi! ${teamName} booked ${groundName} for ${formattedDate}, ${formattedTime}. See you on the pitch!`);

  return <div className="pitch-success-pop mx-auto max-w-xl rounded-3xl border border-primary/20 bg-card p-7 text-center shadow-card sm:p-10"><span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-match-open text-primary"><CircleCheck className="h-9 w-9" aria-hidden="true" /></span><p className="mt-5 text-sm font-black uppercase tracking-wide text-primary">Booking saved in this browser</p><h1 className="mt-2 font-display text-3xl font-black">You're in! See you on the pitch 🎉</h1><p className="mt-3 text-muted-foreground">{teamName} · {groundName}</p><p className="mt-1 font-bold">{formattedDate} · {formattedTime}</p><div className="mt-6 flex flex-col gap-3">{whatsappPhone ? <Button asChild className="min-h-12 rounded-full"><a href={`https://wa.me/${whatsappPhone.replace(/\D/g, "")}?text=${message}`} rel="noreferrer" target="_blank"><MessageCircle aria-hidden="true" /> Message owner</a></Button> : <p className="rounded-2xl bg-muted p-3 text-sm font-semibold text-muted-foreground">The ground hasn’t added a WhatsApp contact.</p>}</div><p className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-muted-foreground"><Info className="h-4 w-4" aria-hidden="true" />This preview is saved in this browser only.</p></div>;
}