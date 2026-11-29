export type Role = "user" | "driver" | "planner" | "admin";
export type Tenant = {
  id: string;
  name: string;
  accent: string;
  platformAddress: string;
  bookingDomain: string;
};
export type PlaceSelection = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  source: "demo" | "google";
};
export type RouteEstimate = {
  distanceMeters: number;
  durationSeconds: number;
  source: "demo" | "google";
};
export type VehicleClass = {
  id: string;
  name: string;
  passengers: number;
  luggage: number;
  description: string;
};
export type Tariff = {
  version: string;
  vehicleClassId: string;
  base: number;
  perKm: number;
  timeRate: number;
  timeUnit: "minute" | "hour";
};
export type PriceSnapshot = {
  tariffVersion: string;
  base: number;
  distance: number;
  time: number;
  extras?: number;
  totalCents: number;
};
export type Assignment = { bookingId: string; driverId: string };
export type Booking = {
  tenantId?: string;
  vehicleClassName?: string;
  currency?: string;
  id: string;
  customerId: string;
  pickup: PlaceSelection;
  destination: PlaceSelection;
  pickupAt: string;
  vehicleClassId: string;
  passengers: number;
  luggage: number;
  bookingMode?: "transfer" | "hourly";
  hours?: number;
  contact?: {
    name: string;
    email: string;
    phone: string;
    notes: string;
    flight: string;
  };
  payment?: "card" | "cash";
  childSeats?: number;
  status: "confirmed" | "assigned" | "picked_up" | "completed" | "cancelled";
  price: PriceSnapshot;
};
