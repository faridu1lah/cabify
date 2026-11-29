"use client";

import { useId, useState } from "react";
import { MapPin, Plane, TrainFront, X } from "lucide-react";
import { bookingPlaces } from "./data";
import type { PlaceSelection } from "@/features/demo/types";

type Props = {
  label: string;
  value: PlaceSelection | null;
  onChange: (place: PlaceSelection | null) => void;
  destination?: boolean;
  error?: string;
};
export function LocationField({
  label,
  value,
  onChange,
  destination,
  error,
}: Props) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const results = bookingPlaces.filter((place) =>
    `${place.name} ${place.address}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const select = (place: PlaceSelection) => {
    onChange(place);
    setQuery("");
    setOpen(false);
  };
  return (
    <div
      className="bk-location-wrap"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className={`bk-location ${error ? "has-error" : ""}`}>
        <span
          className={`bk-stop ${destination ? "destination" : ""}`}
          aria-hidden="true"
        />
        <div>
          <label htmlFor={id}>{label}</label>
          <input
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={
              open && results[active] ? `${id}-${active}` : undefined
            }
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            autoComplete="off"
            placeholder={
              destination
                ? "Waar wilt u naartoe?"
                : "Adres, station of luchthaven"
            }
            value={value?.name ?? query}
            onFocus={() => {
              setOpen(true);
              setActive(0);
            }}
            onChange={(event) => {
              onChange(null);
              setQuery(event.target.value);
              setOpen(true);
              setActive(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setOpen(false);
                return;
              }
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setOpen(true);
                setActive((current) =>
                  Math.max(
                    0,
                    Math.min(
                      results.length - 1,
                      current + (event.key === "ArrowDown" ? 1 : -1),
                    ),
                  ),
                );
              }
              if (event.key === "Enter" && open) {
                event.preventDefault();
                if (results[active]) select(results[active]);
              }
            }}
          />
        </div>
        {(value || query) && (
          <button
            type="button"
            className="bk-icon-button"
            aria-label={`${label} wissen`}
            onClick={() => {
              onChange(null);
              setQuery("");
              setOpen(false);
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>
      {open && (
        <div className="bk-suggestions">
          <p>Voorbeeldlocaties</p>
          <ul id={`${id}-list`} role="listbox" aria-label={label}>
            {results.map((place, index) => (
              <li
                role="option"
                aria-selected={active === index}
                id={`${id}-${index}`}
                key={place.id}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => select(place)}
              >
                {place.name.includes("Airport") ? (
                  <Plane size={18} />
                ) : place.name.includes("Station") ||
                  place.name.includes("Centraal") ? (
                  <TrainFront size={18} />
                ) : (
                  <MapPin size={18} />
                )}
                <span>
                  <strong>{place.name}</strong>
                  <small>{place.address}</small>
                </span>
              </li>
            ))}
          </ul>
          {!results.length && (
            <div className="bk-no-results">
              Geen voorbeeldlocatie gevonden. Zoek bijvoorbeeld op Den Bosch,
              Schiphol of Eindhoven.
            </div>
          )}
        </div>
      )}
      {error && (
        <p className="bk-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
