"use client";

import { useSyncExternalStore } from "react";
import { assignments, createBookings, drivers } from "./fixtures";
import type { Assignment, Booking, Role } from "./types";

type DemoState = {
  version: 1;
  role: Role;
  driverId: string;
  bookings: Booking[];
  assignments: Assignment[];
};
const key = "bosch-taxi-demo-v1";
let state: DemoState | null = null;
let storageAvailable = true;
const listeners = new Set<() => void>();
const fresh = (): DemoState => ({
  version: 1,
  role: "user",
  driverId: drivers[0].id,
  bookings: createBookings(),
  assignments,
});
function save() {
  try {
    sessionStorage.setItem(key, JSON.stringify(state));
  } catch {
    storageAvailable = false;
  }
}
function initialize() {
  if (state) return;
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const stored = JSON.parse(raw) as DemoState;
      if (
        stored.version === 1 &&
        ["user", "driver", "planner", "admin"].includes(stored.role) &&
        drivers.some((driver) => driver.id === stored.driverId) &&
        Array.isArray(stored.bookings) &&
        Array.isArray(stored.assignments) &&
        stored.bookings.every(
          (booking) =>
            booking.id &&
            booking.pickup?.name &&
            booking.destination?.name &&
            Number.isFinite(Date.parse(booking.pickupAt)) &&
            Number.isFinite(booking.price?.totalCents),
        )
      )
        state = stored;
    }
  } catch {
    storageAvailable = false;
  }
  state ??= fresh();
  save();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  initialize();
  listener();
  return () => {
    listeners.delete(listener);
  };
}
function update(patch: Partial<DemoState>) {
  initialize();
  state = { ...state!, ...patch };
  save();
  listeners.forEach((listener) => listener());
}
export function useDemo() {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => state,
    () => null,
  );
  return {
    state: snapshot,
    storageAvailable,
    setRole: (role: Role) => update({ role }),
    setDriver: (driverId: string) => update({ driverId }),
    reset: () => update(fresh()),
  };
}

/** A stable reference makes repeated confirmation safe within the demo session. */
export function addBooking(booking: Booking) {
  initialize();
  if (state!.bookings.some((item) => item.id === booking.id)) return;
  update({ bookings: [...state!.bookings, booking] });
}
