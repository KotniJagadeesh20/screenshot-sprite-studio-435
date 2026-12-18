import {
  getAvailableSlots,
  makeInitialData,
  makeSlug,
  normalisePhone,
  type Ground,
  type OwnerProfile,
  type PitchMatchData,
  type TeamBooking,
} from "@/lib/pitchmatch-domain";

const STORAGE_KEY = "pitchmatch-browser-preview-v1";
export const DEMO_SIGN_IN_NOTICE = "Owner sign-in is a preview only and is not connected yet.";

function isPitchMatchData(value: unknown): value is PitchMatchData {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return record["isDemo"] === true
    && Array.isArray(record["grounds"])
    && Array.isArray(record["availabilityRules"])
    && Array.isArray(record["blockedDates"])
    && Array.isArray(record["slots"])
    && Array.isArray(record["teams"]);
}

function makeToken(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function readPitchMatchData(): PitchMatchData {
  if (typeof window === "undefined") return makeInitialData();
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (isPitchMatchData(parsed)) return parsed;
    }
  } catch {
    // Keep the preview usable if browser storage is disabled or unreadable.
  }
  return makeInitialData();
}

export function writePitchMatchData(data: PitchMatchData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // The app remains usable for the current page view when storage is unavailable.
  }
}

export function ensureStoredPitchMatchData(): PitchMatchData {
  const current = readPitchMatchData();
  writePitchMatchData(current);
  return current;
}

export function createOwnerPreview(profile: OwnerProfile): PitchMatchData {
  const data = readPitchMatchData();
  const next = { ...data, profile, isDemo: true };
  writePitchMatchData(next);
  return next;
}

export function addGroundPreview(input: Omit<Ground, "id" | "slug" | "tags" | "isActive"> & { tagsText: string; ownerId?: string }): { data: PitchMatchData; ground: Ground } {
  const data = readPitchMatchData();
  const base = makeSlug(input.name);
  const slug = data.grounds.some((ground) => ground.slug === base) ? `${base}-${Date.now().toString(36).slice(-4)}` : base;
  const ground: Ground = {
    id: `ground-${makeToken()}`,
    ownerId: input.ownerId ?? "demo-owner",
    name: input.name.trim(),
    slug,
    area: input.area.trim(),
    address: input.address.trim(),
    pricePerSlot: input.pricePerSlot,
    description: input.description.trim(),
    whatsappPhone: normalisePhone(input.whatsappPhone),
    photoUrls: input.photoUrls.slice(0, 5),
    tags: input.tagsText.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 5),
    isActive: true,
  };
  const next = { ...data, grounds: [ground, ...data.grounds] };
  writePitchMatchData(next);
  return { data: next, ground };
}

export function bookSlotPreview(input: {
  groundId: string;
  date: string;
  startTime: string;
  teamName: string;
  phone: string;
  playersCount: number;
  openToOpponents: boolean;
}): { data: PitchMatchData; booking: TeamBooking } {
  const data = readPitchMatchData();
  const available = getAvailableSlots(data, input.groundId, input.date).find((item) => item.startTime === input.startTime);
  if (!available || available.state !== "open") throw new Error("Oops, someone just grabbed that slot. Try another!");
  const slot = {
    id: `slot-${makeToken()}`,
    groundId: input.groundId,
    date: input.date,
    startTime: available.startTime,
    endTime: available.endTime,
    status: input.openToOpponents ? "opponent_present" as const : "full" as const,
  };
  const booking: TeamBooking = {
    id: `team-${makeToken()}`,
    slotId: slot.id,
    teamName: input.teamName.trim(),
    phone: normalisePhone(input.phone),
    playersCount: input.playersCount,
    role: "host",
    status: "confirmed",
    openToOpponents: input.openToOpponents,
    bookingToken: makeToken(),
    createdAt: new Date().toISOString(),
  };
  const next = { ...data, slots: [slot, ...data.slots], teams: [booking, ...data.teams] };
  writePitchMatchData(next);
  return { data: next, booking };
}

export function requestOpponentPreview(input: {
  slotId: string;
  teamName: string;
  phone: string;
  playersCount: number;
}): { data: PitchMatchData; booking: TeamBooking } {
  const data = readPitchMatchData();
  const slot = data.slots.find((item) => item.id === input.slotId && item.status === "opponent_present");
  if (!slot) throw new Error("This match is no longer looking for an opponent.");
  const alreadyRequested = data.teams.some((team) => team.slotId === slot.id && team.role === "opponent" && team.status !== "declined");
  if (alreadyRequested) throw new Error("Another team has already asked to join this match.");
  const booking: TeamBooking = {
    id: `team-${makeToken()}`,
    slotId: slot.id,
    teamName: input.teamName.trim(),
    phone: normalisePhone(input.phone),
    playersCount: input.playersCount,
    role: "opponent",
    status: "pending",
    openToOpponents: false,
    bookingToken: makeToken(),
    createdAt: new Date().toISOString(),
  };
  const next = { ...data, teams: [booking, ...data.teams] };
  writePitchMatchData(next);
  return { data: next, booking };
}

export function respondToOpponentPreview(hostBookingToken: string, decision: "confirmed" | "declined"): PitchMatchData {
  const data = readPitchMatchData();
  const host = data.teams.find((team) => team.bookingToken === hostBookingToken && team.role === "host");
  if (!host) throw new Error("This booking link could not be found.");
  const opponent = data.teams.find((team) => team.slotId === host.slotId && team.role === "opponent" && team.status === "pending");
  if (!opponent) throw new Error("There are no pending opponent requests for this match.");
  const teams = data.teams.map((team) => team.id === opponent.id ? { ...team, status: decision } : team);
  const slots = decision === "confirmed"
    ? data.slots.map((slot) => slot.id === host.slotId ? { ...slot, status: "full" as const } : slot)
    : data.slots;
  const next = { ...data, teams, slots };
  writePitchMatchData(next);
  return next;
}

export function saveOwnerSettingsPreview(profile: OwnerProfile, groundId?: string): PitchMatchData {
  const data = readPitchMatchData();
  const grounds = groundId
    ? data.grounds.map((ground) => ground.id === groundId && ground.ownerId === "demo-owner"
      ? { ...ground, whatsappPhone: normalisePhone(profile.phone) }
      : ground)
    : data.grounds;
  const next = { ...data, profile, grounds };
  writePitchMatchData(next);
  return next;
}