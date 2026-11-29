import type {
  Assignment,
  Booking,
  PlaceSelection,
  Role,
  Tariff,
  Tenant,
  VehicleClass,
} from "./types";

export const tenant: Tenant = {
  id: "demo-remise",
  name: "BOSCH TAXI",
  accent: "#156347",
  platformAddress: "bosch.demo.local",
  bookingDomain: "boeken.bosch.example",
};
export const customer = { id: "demo-customer", name: "Sam de Vries" };
export const drivers = [
  { id: "driver-noor", name: "Noor Jansen" },
  { id: "driver-milan", name: "Milan Bakker" },
];
export const roles: Record<Role, string> = {
  user: "Reiziger",
  driver: "Chauffeur",
  planner: "Planner",
  admin: "Beheerder",
};
export const roleHome: Record<Role, string> = {
  user: "/account/ritten",
  driver: "/chauffeur",
  planner: "/beheer/planning",
  admin: "/beheer/planning",
};
export const places: PlaceSelection[] = [
  {
    id: "demo-station",
    name: "Demo Centraal Station",
    address: "Stationsplein 1, Demo Den Bosch, Nederland",
    lat: 51.69,
    lng: 5.29,
    source: "demo",
  },
  {
    id: "demo-airport",
    name: "Demo Airport",
    address: "Luchthavenweg 1, Demo Eindhoven, Nederland",
    lat: 51.45,
    lng: 5.37,
    source: "demo",
  },
  {
    id: "demo-hotel",
    name: "Demo Stadshotel",
    address: "Markt 10, Demo Den Bosch, Nederland",
    lat: 51.688,
    lng: 5.303,
    source: "demo",
  },
];
export const vehicles: VehicleClass[] = [
  {
    id: "business",
    name: "Mercedes EQS",
    passengers: 4,
    luggage: 2,
    description: "Business · Elektrisch",
  },
  {
    id: "luxury",
    name: "Mercedes S-Klasse",
    passengers: 4,
    luggage: 3,
    description: "First class",
  },
  {
    id: "sedan",
    name: "Comfort sedan",
    passengers: 4,
    luggage: 2,
    description: "Comfortabel op weg, alleen of samen.",
  },
  {
    id: "van",
    name: "Taxibus",
    passengers: 8,
    luggage: 8,
    description: "Alle ruimte voor je gezelschap en bagage.",
  },
];
export const tariffs: Tariff[] = [
  {
    version: "demo-v1",
    vehicleClassId: "sedan",
    base: 5,
    perKm: 2,
    timeRate: 0.3,
    timeUnit: "minute",
  },
  {
    version: "demo-v1",
    vehicleClassId: "van",
    base: 8,
    perKm: 2.8,
    timeRate: 0.4,
    timeUnit: "minute",
  },
];
export function createBookings(now = Date.now()): Booking[] {
  return (["assigned", "confirmed", "completed"] as const).map(
    (status, index) => ({
      id: `DEMO-100${index + 1}`,
      customerId: customer.id,
      pickup: places[index === 1 ? 2 : 0],
      destination: places[1],
      pickupAt: new Date(
        now + (index === 2 ? -24 : index + 1) * 3600000,
      ).toISOString(),
      vehicleClassId: index === 1 ? "van" : "sedan",
      passengers: index === 1 ? 5 : 2,
      luggage: 2,
      status,
      price: {
        tariffVersion: "demo-v1",
        base: index === 1 ? 8 : 5,
        distance: index === 1 ? 35 : 25,
        time: index === 1 ? 8 : 6,
        totalCents: index === 1 ? 5100 : 3600,
      },
    }),
  );
}
export const assignments: Assignment[] = [
  { bookingId: "DEMO-1001", driverId: "driver-noor" },
  { bookingId: "DEMO-1003", driverId: "driver-milan" },
];
