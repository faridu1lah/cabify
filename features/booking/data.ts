import type { PlaceSelection } from "@/features/demo/types";

export const bookingPlaces: PlaceSelection[] = [
  {
    id: "demo-bosch",
    name: "Centraal Station Den Bosch",
    address: "Stationsplein, 's-Hertogenbosch, Nederland",
    lat: 51.6905,
    lng: 5.2935,
    source: "demo",
  },
  {
    id: "demo-schiphol",
    name: "Schiphol Airport",
    address: "Vertrekpassage, Schiphol, Nederland",
    lat: 52.309,
    lng: 4.762,
    source: "demo",
  },
  {
    id: "demo-eindhoven",
    name: "Eindhoven Airport",
    address: "Luchthavenweg, Eindhoven, Nederland",
    lat: 51.458,
    lng: 5.391,
    source: "demo",
  },
  {
    id: "demo-amsterdam",
    name: "Amsterdam Centraal",
    address: "Stationsplein, Amsterdam, Nederland",
    lat: 52.379,
    lng: 4.9,
    source: "demo",
  },
  {
    id: "demo-hotel",
    name: "Hotel Central",
    address: "Burgemeester Loeffplein, 's-Hertogenbosch, Nederland",
    lat: 51.689,
    lng: 5.304,
    source: "demo",
  },
  {
    id: "demo-brabanthallen",
    name: "Brabanthallen",
    address: "Diezekade, 's-Hertogenbosch, Nederland",
    lat: 51.701,
    lng: 5.292,
    source: "demo",
  },
];
export type BookingMode = "transfer" | "hourly";
export type RideDraft = {
  mode: BookingMode;
  pickup: PlaceSelection | null;
  destination: PlaceSelection | null;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  hours: number;
};
export type BookingTariff = {
  id: string; version: number; baseAmount: number; perKmAmount: number;
  timeAmount: number; timeUnit: "MINUTE" | "HOUR"; hourlyAmount: number;
  minimumAmount: number; minimumHours: number; taxRate: number;
};
export function bookingMoney(cents: number, currency = "EUR") {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency }).format(cents / 100);
}
export type FleetVehicle = {
  tariff?: BookingTariff;
  currency?: string;
  id: string;
  name: string;
  category: string;
  passengers: number;
  luggage: number;
  hourly: number;
  multiplier: number;
  kind: "sedan" | "van";
  recommended?: boolean;
};
export const fleet: FleetVehicle[] = [
  {
    id: "business",
    name: "Mercedes EQS",
    category: "Business · 100% elektrisch",
    passengers: 4,
    luggage: 2,
    hourly: 49,
    multiplier: 1.2,
    kind: "sedan",
    recommended: true,
  },
  {
    id: "van",
    name: "Mercedes V-Klasse",
    category: "Ruimte voor het hele gezelschap",
    passengers: 8,
    luggage: 8,
    hourly: 65,
    multiplier: 1.5,
    kind: "van",
  },
  {
    id: "luxury",
    name: "Mercedes S-Klasse",
    category: "First class · Extra comfort",
    passengers: 4,
    luggage: 3,
    hourly: 79,
    multiplier: 1.8,
    kind: "sedan",
  },
  {
    id: "sedan",
    name: "Mercedes E-Klasse",
    category: "Comfort · Een ontspannen reis",
    passengers: 4,
    luggage: 2,
    hourly: 45,
    multiplier: 1,
    kind: "sedan",
  },
];
export const emptyDraft: RideDraft = {
  mode: "transfer",
  pickup: null,
  destination: null,
  date: "",
  time: "",
  passengers: 1,
  luggage: 0,
  hours: 2,
};
export function demoEstimate(
  pickup: PlaceSelection | null,
  destination: PlaceSelection | null,
) {
  if (!pickup || !destination || pickup.id === destination.id) return null;
  const ids = [pickup.id, destination.id];
  if (ids.includes("demo-schiphol") && ids.includes("demo-amsterdam"))
    return { distanceMeters: 22000, durationSeconds: 1800 };
  if (ids.includes("demo-schiphol"))
    return { distanceMeters: 95000, durationSeconds: 4200 };
  if (ids.includes("demo-amsterdam"))
    return { distanceMeters: 88000, durationSeconds: 4500 };
  if (ids.includes("demo-eindhoven"))
    return { distanceMeters: 34000, durationSeconds: 2100 };
  return { distanceMeters: 12500, durationSeconds: 1200 };
}
export function quote(draft: RideDraft, vehicle: FleetVehicle, seats = 0) {
  const estimate = demoEstimate(draft.pickup, draft.destination);
  if (vehicle.tariff) {
    const t = vehicle.tariff;
    const net = draft.mode === "hourly"
      ? t.hourlyAmount * Math.max(draft.hours, t.minimumHours)
      : Math.max(t.minimumAmount, t.baseAmount + (estimate?.distanceMeters ?? 0) / 1000 * t.perKmAmount + (estimate?.durationSeconds ?? 0) / (t.timeUnit === "HOUR" ? 3600 : 60) * t.timeAmount);
    const baseCents = Math.round((net * (1 + t.taxRate) + Number.EPSILON) * 100);
    return { baseCents, extrasCents: 0, totalCents: baseCents };
  }
  const base =
    draft.mode === "hourly"
      ? vehicle.hourly * draft.hours
      : (5 +
          ((estimate?.distanceMeters ?? 0) / 1000) * 2 +
          ((estimate?.durationSeconds ?? 0) / 60) * 0.3) *
        vehicle.multiplier;
  return {
    baseCents: Math.round(base * 100),
    extrasCents: seats * 500,
    totalCents: Math.round(base * 100) + seats * 500,
  };
}
export function amsterdamParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Amsterdam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}
/** Resolve Amsterdam wall time independently of the browser's timezone, including DST. */
export function pickupInstant(date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time))
    return null;
  const wall = Date.parse(`${date}T${time}:00Z`);
  for (const offset of [2, 1]) {
    const candidate = new Date(wall - offset * 3600000);
    if (!Number.isFinite(candidate.getTime())) continue;
    const parts = amsterdamParts(candidate);
    if (parts.date === date && parts.time === time) return candidate;
  }
  return null;
}
export function rideDateLabel(draft: RideDraft) {
  const date = pickupInstant(draft.date, draft.time);
  return date
    ? new Intl.DateTimeFormat("nl-NL", {
        timeZone: "Europe/Amsterdam",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date)
    : "Kies een datum";
}
