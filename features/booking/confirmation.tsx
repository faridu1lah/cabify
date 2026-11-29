"use client";

import Link from "next/link";
import { Check, ArrowRight, CalendarDays, ShieldCheck } from "lucide-react";
import { useDemo } from "@/features/demo/store";
import { fleet, bookingMoney } from "./data";
import { localDate } from "@/lib/format";
import "./booking.css";

export function Confirmation({ id, tenantId }: { id: string; tenantId?: string }) {
  const { state, setRole, storageAvailable } = useDemo();
  const booking = state?.bookings.find((item) => item.id === id && item.tenantId === tenantId);
  if (!state)
    return (
      <main className="booking-app">
        <div className="bk-receipt" role="status">
          Uw bevestiging wordt geladen…
        </div>
      </main>
    );
  if (!booking)
    return (
      <main className="booking-app">
        <div className="bk-receipt">
          <h1>Boeking niet gevonden.</h1>
          <p>
            Deze referentie bestaat niet in uw huidige demosessie. U kunt een
            nieuwe voorbeeldboeking maken.
          </p>
          <Link className="bk-primary" href="/booking">
            Een rit plannen <ArrowRight size={18} />
          </Link>
        </div>
      </main>
    );
  return (
    <main className="booking-app">
      <div className="bk-receipt">
        <div className="bk-success-icon">
          <Check size={30} />
        </div>
        <p className="bk-hint">{booking.id} · VOORBEELDBOEKING</p>
        <h1>
          {booking.status === "cancelled"
            ? "Uw rit is geannuleerd."
            : "Uw reis staat gepland."}
        </h1>
        <p>
          {booking.contact?.name ? `Bedankt, ${booking.contact.name}. ` : ""}Uw
          demoboeking is opgeslagen. Er is geen echte taxi besteld en er worden
          geen berichten verstuurd.
        </p>
        <div className="bk-receipt-details">
          <dl>
            <dt>Referentie</dt>
            <dd>{booking.id}</dd>
            <dt>
              <CalendarDays size={14} className="inline mr-1" /> Ophaaltijd
            </dt>
            <dd>
              {localDate(booking.pickupAt)}
              <br />
              <small>Europe/Amsterdam</small>
            </dd>
            <dt>Ophalen</dt>
            <dd>
              {booking.pickup.name}
              <br />
              <small>{booking.pickup.address}</small>
            </dd>
            <dt>{booking.bookingMode === "hourly" ? "Duur" : "Bestemming"}</dt>
            <dd>{booking.destination.name}</dd>
            <dt>Voertuig</dt>
            <dd>
              {booking.vehicleClassName ?? fleet.find((item) => item.id === booking.vehicleClassId)?.name ??
                booking.vehicleClassId}
            </dd>
            <dt>Gezelschap</dt>
            <dd>
              {booking.passengers}{" "}
              {booking.passengers === 1 ? "passagier" : "passagiers"} ·{" "}
              {booking.luggage} {booking.luggage === 1 ? "koffer" : "koffers"}
            </dd>
            {!!booking.childSeats && (
              <>
                <dt>Kinderzitjes</dt>
                <dd>{booking.childSeats}</dd>
              </>
            )}
            <dt>Betaalwijze</dt>
            <dd>
              {booking.payment === "cash" ? "Contant" : "Pin of creditcard"} bij
              de chauffeur
            </dd>
          </dl>
          <div className="bk-total">
            <span>Vastgelegd totaal</span>
            <strong>{bookingMoney(booking.price.totalCents, booking.currency)}</strong>
          </div>
        </div>
        {!storageAvailable && (
          <p className="bk-error" role="status">
            Uw browser blokkeert sessieopslag. Deze boeking blijft alleen
            bewaard zolang u de pagina niet ververst.
          </p>
        )}
        <div className="bk-receipt-actions">
          <Link
            href="/account/trips"
            className="bk-primary"
            onClick={() => setRole("user")}
          >
            Mijn ritten <ArrowRight size={18} />
          </Link>
          <Link href="/booking" className="bk-back">
            Nog een rit plannen
          </Link>
        </div>
        <p className="bk-quiet-note">
          <ShieldCheck size={16} /> Er is niets afgeschreven.
        </p>
      </div>
    </main>
  );
}
