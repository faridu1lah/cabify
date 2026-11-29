import test from "node:test";
import assert from "node:assert/strict";
import {
  bookingPlaces,
  emptyDraft,
  fleet,
  pickupInstant,
  quote,
  demoEstimate,
} from "../features/booking/data.ts";

test("voorbeeldrit van 12,5 km en 20 minuten kost € 36 in Comfort", () => {
  const draft = {
    ...emptyDraft,
    pickup: bookingPlaces[0],
    destination: bookingPlaces[4],
  };
  assert.deepEqual(demoEstimate(draft.pickup, draft.destination), {
    distanceMeters: 12500,
    durationSeconds: 1200,
  });
  assert.equal(
    quote(
      draft,
      fleet.find((vehicle) => vehicle.id === "sedan"),
    ).totalCents,
    3600,
  );
});
test("twee uur EQS is € 98; extra zitjes worden één keer meegerekend", () => {
  const draft = { ...emptyDraft, mode: "hourly", hours: 2 };
  assert.deepEqual(quote(draft, fleet[0], 2), {
    baseCents: 9800,
    extrasCents: 1000,
    totalCents: 10800,
  });
});
test("ontbrekende of identieke locaties leveren geen route op", () => {
  assert.equal(demoEstimate(bookingPlaces[0], null), null);
  assert.equal(demoEstimate(bookingPlaces[0], bookingPlaces[0]), null);
});
test("Amsterdamse tijd wordt correct omgezet in winter en zomer", () => {
  assert.equal(
    pickupInstant("2026-11-29", "14:30").toISOString(),
    "2026-11-29T13:30:00.000Z",
  );
  assert.equal(
    pickupInstant("2027-07-01", "14:30").toISOString(),
    "2027-07-01T12:30:00.000Z",
  );
});
test("ongeldige kalenderdatum en niet-bestaande zomertijd worden geweigerd", () => {
  assert.equal(pickupInstant("2027-02-30", "12:00"), null);
  assert.equal(pickupInstant("2027-03-28", "02:30"), null);
  assert.equal(pickupInstant("", ""), null);
});
test("vijf reizigers passen alleen in de taxibus", () => {
  assert.deepEqual(
    fleet
      .filter((vehicle) => vehicle.passengers >= 5)
      .map((vehicle) => vehicle.id),
    ["van"],
  );
});
