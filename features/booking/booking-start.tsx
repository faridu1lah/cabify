"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleUserRound,
  Clock3,
  CreditCard,
  Globe2,
  Headphones,
  Leaf,
  Luggage,
  MapPin,
  Minus,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemo, addBooking } from "@/features/demo/store";
import { customer } from "@/features/demo/fixtures";
import { bookingMoney } from "./data";
import {
  amsterdamParts,
  demoEstimate,
  emptyDraft,
  fleet as demoFleet,
  pickupInstant,
  quote,
  rideDateLabel,
  type FleetVehicle,
  type RideDraft,
} from "./data";
import { LocationField } from "./location-field";
import { RouteMap } from "./route-map";
import { VehicleArt } from "./vehicle-art";
import "./booking.css";

type Contact = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
  flight: string;
};
type Errors = Record<string, string>;
const included = [
  "Van deur tot deur",
  "Meet & greet bij aankomst",
  "Vaste prijs, geen verrassingen",
  "Betalen bij uw chauffeur",
];

function isPastPickup(instant: Date | null) {
  return !instant || instant.getTime() <= Date.now();
}

function StepHeading({
  step,
  title,
  description,
}: {
  step: number;
  title: string;
  description: string;
}) {
  return (
    <header className="bk-step-heading">
      <div className="bk-step-meta">
        <span>Stap {step} van 3</span>
        <div className="bk-step-track" aria-hidden="true">
          {[1, 2, 3].map((item) => (
            <span className={item <= step ? "active" : ""} key={item} />
          ))}
        </div>
      </div>
      <h1 tabIndex={-1} id="booking-heading">
        {title}
      </h1>
      <p>{description}</p>
    </header>
  );
}
function Counter({
  label,
  value,
  min,
  max,
  onChange,
  icon,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  icon: React.ReactNode;
}) {
  return (
    <div className="bk-counter-field">
      <span className="bk-field-label">
        {icon}
        {label}
      </span>
      <div className="bk-counter">
        <button
          type="button"
          aria-label={`${label} verminderen`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        >
          <Minus size={16} />
        </button>
        <output aria-live="polite" aria-label={label}>
          {value}
        </output>
        <button
          type="button"
          aria-label={`${label} toevoegen`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
function RouteSummary({
  draft,
  onEdit,
}: {
  draft: RideDraft;
  onEdit: () => void;
}) {
  return (
    <section className="bk-route-summary">
      <div className="bk-summary-stops">
        <div>
          <span className="bk-stop" />
          <div>
            <small>Ophalen</small>
            <strong>{draft.pickup?.name}</strong>
            <p>{draft.pickup?.address}</p>
          </div>
        </div>
        <div>
          <span className="bk-stop destination" />
          <div>
            <small>
              {draft.mode === "hourly" ? "Ter beschikking" : "Bestemming"}
            </small>
            <strong>
              {draft.mode === "hourly"
                ? `${draft.hours} uur privéchauffeur`
                : draft.destination?.name}
            </strong>
            {draft.mode === "transfer" && <p>{draft.destination?.address}</p>}
          </div>
        </div>
      </div>
      <div className="bk-route-meta">
        <span>
          {rideDateLabel(draft)} <b>·</b> {draft.time}
          <br />
          {draft.passengers}{" "}
          {draft.passengers === 1 ? "passagier" : "passagiers"} <b>·</b>{" "}
          {draft.luggage} {draft.luggage === 1 ? "koffer" : "koffers"}
        </span>
        <button type="button" onClick={onEdit}>
          Wijzigen
        </button>
      </div>
    </section>
  );
}
function Included() {
  return (
    <div className="bk-included">
      <h3>Altijd inbegrepen</h3>
      <ul>
        {included.map((item) => (
          <li key={item}>
            <CheckCircle2 size={17} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
function Summary({
  draft,
  vehicle,
  seats,
  onEdit,
  final = false,
}: {
  draft: RideDraft;
  vehicle: FleetVehicle;
  seats: number;
  onEdit: () => void;
  final?: boolean;
}) {
  const euro = (cents: number) => bookingMoney(cents, vehicle.currency);
  const price = quote(draft, vehicle, seats);
  return (
    <aside className="bk-order-summary">
      <div className="bk-summary-title">
        <ShieldCheck size={19} />
        <h2>Uw boeking</h2>
      </div>
      {!final && <RouteSummary draft={draft} onEdit={onEdit} />}
      <div className="bk-price-details">
        <div>
          <span>{vehicle.name}</span>
          <strong>{euro(price.baseCents)}</strong>
        </div>
        {seats > 0 && (
          <div>
            <span>
              {seats} kinderzitje{seats > 1 ? "s" : ""}
            </span>
            <strong>{euro(price.extrasCents)}</strong>
          </div>
        )}
        <p>
          {draft.mode === "hourly"
            ? `${draft.hours} uur · ${euro(vehicle.hourly * 100)} per uur`
            : (vehicle.tariff ? "Prijsindicatie op basis van geschatte afstand en reistijd" : "Vaste voorbeeldprijs voor uw rit")}
        </p>
      </div>
      {draft.mode === "hourly" && vehicle.tariff && <p className="bk-hint">Minimale afname: {vehicle.tariff.minimumHours} uur. Berekend: {Math.max(draft.hours, vehicle.tariff.minimumHours)} uur.</p>}
      <div className="bk-total">
        <span>
          Totaal <small>Inclusief btw</small>
        </span>
        <strong>{euro(price.totalCents)}</strong>
      </div>
      <Included />
      <div className="bk-support">
        <Headphones size={20} />
        <div>
          <strong>Ontspannen op weg</strong>
          <p>Uw ritgegevens op één overzicht.</p>
        </div>
      </div>
      <p className="bk-demo-note">
        Voorbeeldboeking · Er wordt niets afgeschreven.
      </p>
    </aside>
  );
}

type BookingProps = { company?: { id: string; name: string; email: string | null; phone: string | null } | null; vehicles?: FleetVehicle[] };
export function BookingStart(props: BookingProps) {
  const fleet = props.company ? props.vehicles ?? [] : demoFleet;
  if (!fleet.length) return <main className="booking-app"><div className="bk-receipt"><h1>{props.company?.name}</h1><h2>Online boeken is nog niet beschikbaar</h2><p>Er zijn nog geen voertuigklassen met een geldig tarief beschikbaar.</p>{props.company?.email && <a href={`mailto:${props.company.email}`}>Neem contact op</a>}</div></main>;
  return <BookingForm {...props} fleet={fleet} />;
}
function BookingForm({ company, fleet }: BookingProps & { fleet: FleetVehicle[] }) {
  const router = useRouter();
  const { setRole } = useDemo();
  const [step, setStep] = useState(1);
  const [light, setLight] = useState(false);
  const [draft, setDraft] = useState<RideDraft>(emptyDraft);
  const [vehicleId, setVehicleId] = useState(fleet[0].id);
  const [contact, setContact] = useState<Contact>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    notes: "",
    flight: "",
  });
  const [seats, setSeats] = useState(0);
  const [payment, setPayment] = useState<"card" | "cash">("card");
  const [errors, setErrors] = useState<Errors>({});
  const [mapOpen, setMapOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const bookingId = useRef<string | null>(null);
  const submitted = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const vehicle = fleet.find((item) => item.id === vehicleId) ?? fleet[0];
  const euro = (cents: number) => bookingMoney(cents, vehicle.currency);
  const available = fleet.filter(
    (item) =>
      item.passengers >= draft.passengers && item.luggage >= draft.luggage,
  );
  const estimate =
    draft.mode === "transfer"
      ? demoEstimate(draft.pickup, draft.destination)
      : null;
  const update = (patch: Partial<RideDraft>) => {
    if (patch.passengers !== undefined)
      setSeats((current) => Math.min(current, patch.passengers!));
    setDraft((current) => ({ ...current, ...patch }));
    setErrors({});
  };
  const moveTo = (next: number) => {
    setErrors({});
    setStep(next);
    window.scrollTo({ top: 0, behavior: "instant" });
    requestAnimationFrame(() =>
      document.getElementById("booking-heading")?.focus(),
    );
  };
  const showErrors = (next: Errors) => {
    setErrors(next);
    requestAnimationFrame(() =>
      form.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus(),
    );
  };
  const continueRide = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!draft.pickup)
      next.pickup = "Kies een ophaallocatie uit de suggesties.";
    if (draft.mode === "transfer" && !draft.destination)
      next.destination = "Kies een bestemming uit de suggesties.";
    if (
      draft.mode === "transfer" &&
      draft.pickup &&
      draft.pickup.id === draft.destination?.id
    )
      next.destination = "Kies een andere bestemming dan de ophaallocatie.";
    const instant = pickupInstant(draft.date, draft.time);
    if (!draft.date) next.date = "Kies een ophaaldatum.";
    if (!draft.time) next.time = "Kies een ophaaltijd.";
    if (draft.date && draft.time && isPastPickup(instant))
      next.time = "Kies een geldige toekomstige tijd (Nederlandse tijd).";
    if (
      draft.mode === "hourly" &&
      (!Number.isInteger(draft.hours) || draft.hours < (company ? 1 : 2) || draft.hours > (company ? 168 : 12))
    )
      next.hours = company ? "Kies een duur van 1 tot 168 hele uren." : "Kies een duur van 2 tot 12 hele uren.";
    if (Object.keys(next).length) {
      showErrors(next);
      return;
    }
    if (!available.some((item) => item.id === vehicleId) && available[0])
      setVehicleId(available[0].id);
    moveTo(2);
  };
  const confirm = (event: React.FormEvent) => {
    event.preventDefault();
    if (submitted.current) return;
    const next: Errors = {};
    if (!contact.firstName.trim()) next.firstName = "Vul uw voornaam in.";
    if (!contact.lastName.trim()) next.lastName = "Vul uw achternaam in.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim()))
      next.email = "Vul een geldig e-mailadres in.";
    if (
      !/^\+?[\d\s()-]{9,20}$/.test(contact.phone.trim()) ||
      contact.phone.replace(/\D/g, "").length < 9
    )
      next.phone = "Vul een geldig telefoonnummer in.";
    const instant = pickupInstant(draft.date, draft.time);
    if (isPastPickup(instant)) {
      moveTo(1);
      showErrors({
        time: "De ophaaltijd is verstreken. Kies een nieuwe tijd.",
      });
      return;
    }
    if (Object.keys(next).length) {
      showErrors(next);
      return;
    }
    if (!draft.pickup || !available.some((item) => item.id === vehicleId)) {
      moveTo(1);
      return;
    }
    submitted.current = true;
    setSubmitting(true);
    bookingId.current ??= `CAB-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const price = quote(draft, vehicle, seats);
    addBooking({
      id: bookingId.current,
      customerId: customer.id,
      pickup: draft.pickup,
      destination:
        draft.mode === "hourly"
          ? {
              ...draft.pickup,
              name: `${draft.hours} uur ter beschikking`,
              address: "Route in overleg met uw chauffeur",
            }
          : draft.destination!,
      pickupAt: instant!.toISOString(),
      vehicleClassId: vehicle.id,
      vehicleClassName: vehicle.name,
      tenantId: company?.id,
      currency: vehicle.currency ?? "EUR",
      passengers: draft.passengers,
      luggage: draft.luggage,
      status: "confirmed",
      price: {
        tariffVersion: vehicle.tariff?.id ?? "booking-preview-v1",
        base: price.baseCents / 100,
        distance: 0,
        time: 0,
        extras: price.extrasCents / 100,
        totalCents: price.totalCents,
      },
      bookingMode: draft.mode,
      hours: draft.mode === "hourly" ? draft.hours : undefined,
      contact: {
        name: `${contact.firstName.trim()} ${contact.lastName.trim()}`,
        email: contact.email.trim(),
        phone: contact.phone.trim(),
        notes: contact.notes.trim(),
        flight: contact.flight.trim(),
      },
      payment,
      childSeats: seats,
    });
    router.push(`/booking/confirmation/${bookingId.current}`);
  };

  const contactField = (
    key: "firstName" | "lastName" | "email" | "phone",
    label: string,
    placeholder: string,
    type = "text",
    autoComplete?: string,
  ) => (
    <div className="bk-field">
      <Label htmlFor={`contact-${key}`}>
        {label} <span>*</span>
      </Label>
      <Input
        id={`contact-${key}`}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={contact[key]}
        onInput={(event) => {
          setContact({ ...contact, [key]: event.currentTarget.value });
          setErrors((current) => ({ ...current, [key]: "" }));
        }}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `${key}-error` : undefined}
      />
      {errors[key] && (
        <p className="bk-error" id={`${key}-error`}>
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <div
      className={`booking-app ${light ? "bk-light" : ""} ${step === 1 ? "bk-first-step" : ""}`}
    >
      <a className="bk-skip" href="#booking-heading">
        Naar boekingsformulier
      </a>
      <header className="bk-header">
        <button
          type="button"
          className="bk-wordmark"
          aria-label={`${company?.name ?? "Bosch Taxi"}, naar ritgegevens`}
          onClick={() => moveTo(1)}
        >
          <span className="bk-logo">
            {company?.name.charAt(0).toLowerCase() ?? "b"}<span>.</span>
          </span>
          <span>
            {company ? company.name : <>BOSCH<span>TAXI</span></>}
          </span>
        </button>
        <nav className="bk-utilities" aria-label="Boekingsnavigatie">
          <div className="bk-language" aria-label="Taal: Nederlands">
            <Globe2 size={17} />
            <span>NL</span>
          </div>
          <button
            type="button"
            className="bk-theme-toggle"
            aria-label={light ? "Donkere weergave" : "Lichte weergave"}
            onClick={() => setLight(!light)}
          >
            {light ? <Moon size={19} /> : <Sun size={19} />}
          </button>
          <Link
            href="/account/trips"
            onClick={() => setRole("user")}
            className="bk-account"
            aria-label="Mijn ritten"
          >
            <CircleUserRound size={19} />
            <span>Mijn ritten</span>
            <ChevronRight size={15} />
          </Link>
        </nav>
      </header>
      {step === 1 ? (
        <div className="bk-first-layout">
          <main className="bk-ride-panel">
            <StepHeading
              step={1}
              title="Plan uw reis."
              description="Waar u ook naartoe gaat. Wij brengen u er."
            />
            <form
              ref={form}
              onSubmit={continueRide}
              noValidate
              className="bk-ride-form"
            >
              <fieldset className="bk-mode">
                <legend>Type boeking</legend>
                <div>
                  {(
                    [
                      {
                        value: "transfer",
                        label: "Transfer",
                        Icon: ArrowRight,
                      },
                      { value: "hourly", label: "Per uur", Icon: Clock3 },
                    ] as const
                  ).map(({ value, label, Icon }) => (
                    <label
                      key={value}
                      className={draft.mode === value ? "selected" : ""}
                    >
                      <input
                        type="radio"
                        name="booking-mode"
                        value={value}
                        checked={draft.mode === value}
                        onChange={() => update({ mode: value })}
                      />
                      <Icon size={17} />
                      {label}
                    </label>
                  ))}
                </div>
                <p>
                  {draft.mode === "transfer"
                    ? "Een vaste prijs van A naar B."
                    : "Een privéchauffeur, zolang u die nodig heeft."}
                </p>
              </fieldset>
              <div className="bk-addresses">
                <LocationField
                  label="Ophalen"
                  value={draft.pickup}
                  onChange={(pickup) => update({ pickup })}
                  error={errors.pickup}
                />
                {draft.mode === "transfer" && (
                  <>
                    <button
                      type="button"
                      className="bk-swap"
                      aria-label="Ophalen en bestemming omwisselen"
                      onClick={() =>
                        update({
                          pickup: draft.destination,
                          destination: draft.pickup,
                        })
                      }
                    >
                      <ArrowDownUp size={16} />
                    </button>
                    <LocationField
                      label="Bestemming"
                      destination
                      value={draft.destination}
                      onChange={(destination) => update({ destination })}
                      error={errors.destination}
                    />
                  </>
                )}
              </div>
              {draft.mode === "hourly" && (
                <div className="bk-field">
                  <Label htmlFor="hours">
                    Duur in uren <span>*</span>
                  </Label>
                  <Input
                    id="hours"
                    type="number"
                    min={company ? 1 : 2}
                    max={company ? 168 : 12}
                    step={1}
                    value={draft.hours || ""}
                    onInput={(event) =>
                      update({ hours: Number(event.currentTarget.value) })
                    }
                    aria-invalid={!!errors.hours}
                    aria-describedby={
                      errors.hours ? "hours-error" : "hours-hint"
                    }
                  />
                  {errors.hours ? (
                    <p className="bk-error" id="hours-error">
                      {errors.hours}
                    </p>
                  ) : (
                    <p className="bk-hint" id="hours-hint">
                      {company ? "De minimale afname wordt per voertuigklasse vermeld." : "Vanaf 2 uur, inclusief chauffeur."}
                    </p>
                  )}
                </div>
              )}
              <div className="bk-two-fields">
                <div className="bk-field">
                  <Label htmlFor="ride-date">
                    Datum <span>*</span>
                  </Label>
                  <Input
                    id="ride-date"
                    type="date"
                    value={draft.date}
                    onFocus={() => {
                      if (!draft.date)
                        update({
                          date: amsterdamParts(new Date(Date.now() + 86400000))
                            .date,
                        });
                    }}
                    onInput={(event) =>
                      update({ date: event.currentTarget.value })
                    }
                    aria-invalid={!!errors.date}
                    aria-describedby={errors.date ? "date-error" : undefined}
                  />
                  {errors.date && (
                    <p className="bk-error" id="date-error">
                      {errors.date}
                    </p>
                  )}
                </div>
                <div className="bk-field">
                  <Label htmlFor="ride-time">
                    Tijd <span>*</span>
                  </Label>
                  <Input
                    id="ride-time"
                    type="time"
                    value={draft.time}
                    onInput={(event) =>
                      update({ time: event.currentTarget.value })
                    }
                    aria-invalid={!!errors.time}
                    aria-describedby={errors.time ? "time-error" : undefined}
                  />
                  {errors.time && (
                    <p className="bk-error" id="time-error">
                      {errors.time}
                    </p>
                  )}
                </div>
              </div>
              <div className="bk-two-fields">
                <Counter
                  label="Passagiers"
                  icon={<Users size={16} />}
                  value={draft.passengers}
                  min={1}
                  max={8}
                  onChange={(passengers) => update({ passengers })}
                />
                <Counter
                  label="Koffers"
                  icon={<Luggage size={16} />}
                  value={draft.luggage}
                  min={0}
                  max={8}
                  onChange={(luggage) => update({ luggage })}
                />
              </div>
              {(estimate || draft.mode === "hourly") && (
                <div className="bk-estimate">
                  <MapPin size={17} />
                  <span>
                    {draft.mode === "hourly"
                      ? `${draft.hours || 0} uur ter beschikking`
                      : `${(estimate!.distanceMeters / 1000).toLocaleString("nl-NL")} km · ${Math.round(estimate!.durationSeconds / 60)} min`}
                    <small>Voorbeeldrit · Nederlandse tijd</small>
                  </span>
                  <button
                    type="button"
                    className="bk-mobile-map-toggle"
                    onClick={() => setMapOpen(!mapOpen)}
                  >
                    {mapOpen ? "Sluiten" : "Kaart"}
                  </button>
                </div>
              )}
              <div className="bk-primary-area">
                <Button type="submit" className="bk-primary">
                  Kies uw voertuig <ArrowRight size={19} />
                </Button>
                <p>
                  <ShieldCheck size={14} /> Vooraf een vaste prijs. Geen
                  verrassingen.
                </p>
              </div>
            </form>
            <footer className="bk-panel-footer">
              <div>
                <CreditCard size={16} />
                <span>Pin of contant bij uw chauffeur</span>
              </div>
              <p>Dit is een voorbeeldboeking met fictieve ritprijzen.</p>
            </footer>
          </main>
          <aside className={`bk-map-panel ${mapOpen ? "mobile-open" : ""}`}>
            <RouteMap
              pickup={draft.pickup}
              destination={draft.mode === "transfer" ? draft.destination : null}
              light={light}
            />
            <div className="bk-map-story">
              <span>ELKE REIS BEGINT MET VERTROUWEN</span>
              <h2>
                Uw bestemming.
                <br />
                Onze zorg.
              </h2>
              <p>Comfortabel vervoer, van deur tot deur.</p>
            </div>
            <button
              type="button"
              className="bk-mobile-map-close bk-icon-button"
              aria-label="Kaart sluiten"
              onClick={() => setMapOpen(false)}
            >
              <X />
            </button>
          </aside>
        </div>
      ) : (
        <main className="bk-later-layout">
          <StepHeading
            step={step}
            title={step === 2 ? "Kies uw comfort." : "Bijna op weg."}
            description={
              step === 2
                ? (company ? "Kies uw voertuigklasse. Prijsindicatie op basis van de bedrijfstarieven." : "De juiste auto voor uw reis. Met een prijs die vooraf vaststaat.")
                : "Vul uw gegevens in en controleer uw boeking."
            }
          />
          <div className="bk-checkout-grid">
            <div>
              {step === 2 ? (
                <>
                  <div
                    className="bk-vehicle-list"
                    role="radiogroup"
                    aria-label="Voertuig kiezen"
                  >
                    {available.map((item) => (
                      <label
                        className={`bk-vehicle ${vehicleId === item.id ? "selected" : ""}`}
                        key={item.id}
                      >
                        <input
                          type="radio"
                          name="vehicle"
                          value={item.id}
                          checked={vehicleId === item.id}
                          onChange={() => setVehicleId(item.id)}
                        />
                        <div className="bk-vehicle-image">
                          <VehicleArt
                            van={item.kind === "van"}
                            luxury={item.id === "luxury"}
                          />
                        </div>
                        <div className="bk-vehicle-info">
                          {item.recommended && (
                            <span className="bk-recommended">
                              <Leaf size={12} /> AANBEVOLEN
                            </span>
                          )}
                          <h2>{item.name}</h2>
                          <p>{item.category}</p>
                          <div className="bk-capacity">
                            <span>
                              <Users size={16} />
                              {item.passengers}
                            </span>
                            <span>
                              <Luggage size={16} />
                              {item.luggage}
                            </span>
                          </div>
                        </div>
                        <div className="bk-vehicle-price">
                          <strong>{bookingMoney(quote(draft, item).totalCents, item.currency)}</strong>
                          <small>Inclusief btw{company && " · indicatie"}</small>
                          {draft.mode === "hourly" && item.tariff && <small>Minimaal {item.tariff.minimumHours} uur</small>}
                          <span className="bk-select-indicator">
                            {vehicleId === item.id ? (
                              <>
                                <Check size={15} /> Geselecteerd
                              </>
                            ) : (
                              "Selecteren"
                            )}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                  {!available.length && (
                    <div className="bk-section">
                      <h2>Geen passend voertuig</h2>
                      <p>
                        Pas het aantal passagiers of koffers aan om verder te
                        gaan.
                      </p>
                    </div>
                  )}
                  <div className="bk-step-actions">
                    <Button
                      variant="ghost"
                      className="bk-back"
                      onClick={() => moveTo(1)}
                    >
                      <ArrowLeft size={17} /> Rit wijzigen
                    </Button>
                    <Button
                      className="bk-primary"
                      disabled={!available.length}
                      onClick={() => moveTo(3)}
                    >
                      Uw gegevens <ArrowRight size={18} />
                    </Button>
                  </div>
                  <div className="bk-quiet-note">
                    <ShieldCheck size={16} />
                    <p>
                      Een voertuig in de gekozen klasse. Merk en model kunnen
                      afwijken.
                    </p>
                  </div>
                </>
              ) : (
                <form
                  ref={form}
                  onSubmit={confirm}
                  noValidate
                  className="bk-contact-form"
                >
                  <RouteSummary draft={draft} onEdit={() => moveTo(1)} />
                  <section className="bk-section">
                    <div className="bk-section-heading">
                      <span>01</span>
                      <h2>Uw gegevens</h2>
                    </div>
                    <div className="bk-two-fields">
                      {contactField(
                        "firstName",
                        "Voornaam",
                        "Jan",
                        "text",
                        "given-name",
                      )}
                      {contactField(
                        "lastName",
                        "Achternaam",
                        "Jansen",
                        "text",
                        "family-name",
                      )}
                    </div>
                    {contactField(
                      "email",
                      "E-mailadres",
                      "jan@voorbeeld.nl",
                      "email",
                      "email",
                    )}
                    {contactField(
                      "phone",
                      "Telefoonnummer",
                      "+31 6 1234 5678",
                      "tel",
                      "tel",
                    )}
                    <p className="bk-hint">
                      Gebruik fictieve gegevens. In deze demo sturen we geen
                      berichten.
                    </p>
                  </section>
                  <section className="bk-section">
                    <div className="bk-section-heading">
                      <span>02</span>
                      <h2>Maak uw reis compleet</h2>
                    </div>
                    {!company && <div className="bk-extra-row">
                      <div>
                        <strong>Kinderzitje</strong>
                        <p>€ 5,00 per zitje · maximaal 3</p>
                      </div>
                      <Counter
                        label="Kinderzitjes"
                        icon={null}
                        value={seats}
                        min={0}
                        max={Math.min(3, draft.passengers)}
                        onChange={setSeats}
                      />
                    </div>}
                    <div className="bk-field">
                      <Label htmlFor="flight">
                        Vluchtnummer <small>Optioneel</small>
                      </Label>
                      <Input
                        id="flight"
                        placeholder="Bijvoorbeeld KL 1234"
                        value={contact.flight}
                        onInput={(event) =>
                          setContact({
                            ...contact,
                            flight: event.currentTarget.value,
                          })
                        }
                        maxLength={20}
                      />
                    </div>
                    <div className="bk-field">
                      <Label htmlFor="notes">
                        Speciale verzoeken <small>Optioneel</small>
                      </Label>
                      <textarea
                        id="notes"
                        placeholder="Waar kunnen we rekening mee houden?"
                        value={contact.notes}
                        maxLength={500}
                        onInput={(event) =>
                          setContact({
                            ...contact,
                            notes: event.currentTarget.value,
                          })
                        }
                      />
                    </div>
                  </section>
                  <section className="bk-section">
                    <div className="bk-section-heading">
                      <span>03</span>
                      <h2>Betalen bij de chauffeur</h2>
                    </div>
                    <fieldset className="bk-payments">
                      <legend className="sr-only">Betaalwijze</legend>
                      <label className={payment === "card" ? "selected" : ""}>
                        <input
                          type="radio"
                          name="payment"
                          value="card"
                          checked={payment === "card"}
                          onChange={() => setPayment("card")}
                        />
                        <CreditCard size={22} />
                        <span>
                          <strong>Pin of creditcard</strong>
                          <small>Betaal na uw rit bij de chauffeur</small>
                        </span>
                        <span className="bk-radio-dot" />
                      </label>
                      <label className={payment === "cash" ? "selected" : ""}>
                        <input
                          type="radio"
                          name="payment"
                          value="cash"
                          checked={payment === "cash"}
                          onChange={() => setPayment("cash")}
                        />
                        <Wallet size={22} />
                        <span>
                          <strong>Contant</strong>
                          <small>Betaal na uw rit bij de chauffeur</small>
                        </span>
                        <span className="bk-radio-dot" />
                      </label>
                    </fieldset>
                    <div className="bk-final-price">
                      <span>
                        Totaalbedrag
                        <small>Inclusief btw en gekozen extra’s</small>
                      </span>
                      <strong>
                        {euro(quote(draft, vehicle, seats).totalCents)}
                      </strong>
                    </div>
                    <Button
                      className="bk-primary"
                      type="submit"
                      disabled={submitting}
                    >
                      {submitting
                        ? "Boeking wordt bevestigd…"
                        : "Demoboeking bevestigen"}
                      {!submitting && <ArrowRight size={18} />}
                    </Button>
                    <p className="bk-demo-note">
                      U maakt een voorbeeldboeking. Er wordt geen echte taxi
                      besteld en niets afgeschreven.
                    </p>
                  </section>
                  <Button
                    type="button"
                    variant="ghost"
                    className="bk-back"
                    onClick={() => moveTo(2)}
                  >
                    <ArrowLeft size={17} /> Terug naar voertuigen
                  </Button>
                </form>
              )}
            </div>
            <Summary
              draft={draft}
              vehicle={vehicle}
              seats={step === 3 ? seats : 0}
              onEdit={() => moveTo(1)}
              final={step === 3}
            />
          </div>
        </main>
      )}
    </div>
  );
}
