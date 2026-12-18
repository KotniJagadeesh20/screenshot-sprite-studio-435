export type SlotStatus = "opponent_present" | "full";
export type BookingRole = "host" | "opponent";
export type BookingStatus = "pending" | "confirmed" | "declined";

export interface Ground {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  area: string;
  address: string;
  pricePerSlot: number;
  description: string;
  whatsappPhone: string;
  photoUrls: string[];
  tags: string[];
  isActive: boolean;
}

export interface AvailabilityRule {
  id: string;
  groundId: string;
  weekday: number;
  startTime: string;
  endTime: string;
}

export interface Slot {
  id: string;
  groundId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: SlotStatus;
}

export interface TeamBooking {
  id: string;
  slotId: string;
  teamName: string;
  phone: string;
  playersCount: number;
  role: BookingRole;
  status: BookingStatus;
  openToOpponents: boolean;
  bookingToken: string;
  createdAt: string;
}

export interface OwnerProfile {
  displayName: string;
  phone: string;
  email: string;
}

export interface PitchMatchData {
  isDemo: boolean;
  grounds: Ground[];
  availabilityRules: AvailabilityRule[];
  blockedDates: Array<{ id: string; groundId: string; date: string }>;
  slots: Slot[];
  teams: TeamBooking[];
  profile: OwnerProfile | null;
}

export interface OpenMatch {
  id: string;
  groundId: string;
  groundSlug: string;
  groundName: string;
  area: string;
  pricePerSlot: number;
  date: string;
  startTime: string;
  endTime: string;
  teamName: string;
}

const SAMPLE_PHOTO = "/images/pitchmatch-ground.jpg";

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateOffset(days: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

export function getTodayKey(): string {
  return localDateKey(new Date());
}

export function makeInitialData(): PitchMatchData {
  const grounds: Ground[] = [
    {
      id: "ground-boundary-park",
      ownerId: "demo-owner",
      name: "Boundary Park",
      slug: "boundary-park",
      area: "Indiranagar, Bengaluru",
      address: "12 100 Feet Road, Indiranagar, Bengaluru",
      pricePerSlot: 2400,
      description: "A friendly neighborhood turf with bright evening lights and room for your whole squad.",
      whatsappPhone: "",
      photoUrls: [SAMPLE_PHOTO],
      tags: ["Turf", "Night lights"],
      isActive: true,
    },
    {
      id: "ground-wicket-lane",
      ownerId: "demo-owner",
      name: "Wicket Lane Arena",
      slug: "wicket-lane",
      area: "HSR Layout, Bengaluru",
      address: "Sector 2, HSR Layout, Bengaluru",
      pricePerSlot: 1800,
      description: "A bright, well-kept local pitch for after-work matches and easy weekend fixtures.",
      whatsappPhone: "",
      photoUrls: [SAMPLE_PHOTO],
      tags: ["Turf", "Parking"],
      isActive: true,
    },
    {
      id: "ground-green-end",
      ownerId: "demo-owner",
      name: "Green End Grounds",
      slug: "green-end-grounds",
      area: "Jubilee Hills, Hyderabad",
      address: "Road No. 36, Jubilee Hills, Hyderabad",
      pricePerSlot: 3000,
      description: "Open, airy grounds with fresh turf and a relaxed clubhouse beside the boundary.",
      whatsappPhone: "",
      photoUrls: [SAMPLE_PHOTO],
      tags: ["Full ground", "Changing rooms"],
      isActive: true,
    },
  ];

  const availabilityRules: AvailabilityRule[] = [];
  const times = [
    ["06:00", "08:00"],
    ["08:00", "10:00"],
    ["16:00", "18:00"],
    ["18:00", "20:00"],
  ];
  grounds.forEach((ground, groundIndex) => {
    [0, 2, 4, 5, 6].forEach((weekday) => {
      times.slice(groundIndex === 1 ? 1 : 0).forEach(([startTime, endTime], index) => {
        availabilityRules.push({
          id: `${ground.id}-rule-${weekday}-${index}`,
          groundId: ground.id,
          weekday,
          startTime,
          endTime,
        });
      });
    });
  });

  const sampleDays = [dateOffset(2), dateOffset(4), dateOffset(6)];
  const slots: Slot[] = sampleDays.flatMap((date, index) => [
    ...(grounds[index % grounds.length] ? [{
      id: `demo-slot-open-${index}`,
      groundId: grounds[index % grounds.length]?.id ?? "",
      date,
      startTime: "18:00",
      endTime: "20:00",
      status: "opponent_present" as const,
    }] : []),
  ]);
  const teams: TeamBooking[] = slots.map((slot, index) => ({
    id: `demo-team-${index}`,
    slotId: slot.id,
    teamName: ["Sunday Strikers", "Parkside XI", "Boundary Rovers"][index] ?? "Local XI",
    phone: "",
    playersCount: 11,
    role: "host",
    status: "confirmed",
    openToOpponents: true,
    bookingToken: `demo-token-${index}`,
    createdAt: new Date().toISOString(),
  }));

  return {
    isDemo: true,
    grounds,
    availabilityRules,
    blockedDates: [],
    slots,
    teams,
    profile: null,
  };
}

export function getOpenMatches(data: PitchMatchData, fromDate = getTodayKey(), area = ""): OpenMatch[] {
  return data.slots.flatMap((slot) => {
    if (slot.status !== "opponent_present" || slot.date < fromDate) return [];
    const ground = data.grounds.find((item) => item.id === slot.groundId);
    const host = data.teams.find((team) => team.slotId === slot.id && team.role === "host" && team.status === "confirmed");
    if (!ground?.isActive || !host?.openToOpponents || !host.teamName) return [];
    if (area && !ground.area.toLocaleLowerCase().includes(area.toLocaleLowerCase())) return [];
    return [{
      id: slot.id,
      groundId: ground.id,
      groundSlug: ground.slug,
      groundName: ground.name,
      area: ground.area,
      pricePerSlot: ground.pricePerSlot,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      teamName: host.teamName,
    }];
  }).sort((a, b) => `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`));
}

export function getAvailableSlots(data: PitchMatchData, groundId: string, date: string): Array<{ startTime: string; endTime: string; state: "open" | "waiting" | "full"; slot: Slot | null; host: TeamBooking | null }> {
  const ground = data.grounds.find((item) => item.id === groundId);
  if (!ground || !ground.isActive || data.blockedDates.some((item) => item.groundId === groundId && item.date === date)) return [];

  const weekday = new Date(`${date}T12:00:00`).getDay();
  return data.availabilityRules
    .filter((rule) => rule.groundId === groundId && rule.weekday === weekday)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((rule) => {
      const slot = data.slots.find((item) => item.groundId === groundId && item.date === date && item.startTime === rule.startTime) ?? null;
      const host = slot ? data.teams.find((team) => team.slotId === slot.id && team.role === "host" && team.status === "confirmed") ?? null : null;
      return {
        startTime: rule.startTime,
        endTime: rule.endTime,
        state: slot ? (slot.status === "full" ? "full" as const : "waiting" as const) : "open" as const,
        slot,
        host,
      };
    });
}

export function getNextFourteenDays(fromDate = new Date()): Array<{ key: string; date: Date }> {
  return Array.from({ length: 14 }, (_, offset) => {
    const date = new Date(fromDate);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return { key: localDateKey(date), date };
  });
}

export function formatTime(time: string): string {
  const [hoursText, minutesText] = time.split(":");
  const hours = Number(hoursText);
  const minutes = Number(minutesText);
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}

export function formatDate(dateKey: string, options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }): string {
  return new Intl.DateTimeFormat("en-IN", options).format(new Date(`${dateKey}T12:00:00`));
}

export function normalisePhone(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

export function makeSlug(value: string): string {
  const base = value.toLocaleLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return base || "new-ground";
}