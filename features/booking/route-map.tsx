"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import {
  Compass,
  LocateFixed,
  Map,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import type { PlaceSelection } from "@/features/demo/types";

export function RouteMap({
  pickup,
  destination,
  light,
}: {
  pickup: PlaceSelection | null;
  destination: PlaceSelection | null;
  light: boolean;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!container.current) return;
    let instance: maplibregl.Map;
    try {
      maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      instance = new maplibregl.Map({
        container: container.current,
        style: `https://basemaps.cartocdn.com/gl/${light ? "positron" : "dark-matter"}-gl-style/style.json`,
        center: [5.1, 52.05],
        zoom: 7.3,
        minZoom: 5,
        maxZoom: 15,
        attributionControl: { compact: false },
        dragRotate: false,
        pitchWithRotate: false,
      });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    map.current = instance;
    instance.on("load", () => {
      setLoaded(true);
      setFailed(false);
    });
    instance.on("error", () => setFailed(true));
    const resize = new ResizeObserver(() => instance.resize());
    resize.observe(container.current);
    return () => {
      resize.disconnect();
      map.current = null;
      instance.remove();
    };
  }, [light, attempt]);

  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    const markers: maplibregl.Marker[] = [];
    const draw = () => {
      if (instance.getLayer("demo-route")) instance.removeLayer("demo-route");
      if (instance.getSource("demo-route")) instance.removeSource("demo-route");
      [pickup, destination].forEach((place, index) => {
        if (!place) return;
        const element = document.createElement("div");
        element.className = `bk-map-marker ${index ? "arrival" : ""}`;
        element.textContent = index ? "B" : "A";
        element.setAttribute(
          "aria-label",
          `${index ? "Bestemming" : "Ophalen"}: ${place.name}`,
        );
        markers.push(
          new maplibregl.Marker({ element })
            .setLngLat([place.lng, place.lat])
            .addTo(instance),
        );
      });
      if (pickup && destination && pickup.id !== destination.id) {
        instance.addSource("demo-route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: [
                [pickup.lng, pickup.lat],
                [destination.lng, destination.lat],
              ],
            },
          },
        });
        instance.addLayer({
          id: "demo-route",
          type: "line",
          source: "demo-route",
          paint: {
            "line-color": "#f5a623",
            "line-width": 3,
            "line-dasharray": [2, 2],
          },
        });
        instance.fitBounds(
          [
            [pickup.lng, pickup.lat],
            [destination.lng, destination.lat],
          ],
          { padding: 110, maxZoom: 11, duration: 800 },
        );
      } else if (pickup)
        instance.flyTo({
          center: [pickup.lng, pickup.lat],
          zoom: 10,
          duration: 800,
        });
      else instance.flyTo({ center: [5.1, 52.05], zoom: 7.3, duration: 800 });
    };
    if (instance.isStyleLoaded()) draw();
    else instance.once("load", draw);
    return () => {
      instance.off("load", draw);
      markers.forEach((marker) => marker.remove());
    };
  }, [pickup, destination, loaded, light, attempt]);

  const center = () => {
    if (pickup && destination)
      map.current?.fitBounds(
        [
          [pickup.lng, pickup.lat],
          [destination.lng, destination.lat],
        ],
        { padding: 110, maxZoom: 11 },
      );
    else
      map.current?.flyTo({
        center: pickup ? [pickup.lng, pickup.lat] : [5.1, 52.05],
        zoom: pickup ? 10 : 7.3,
      });
  };
  return (
    <div className="bk-map-stage">
      <div
        className="bk-map-fallback"
        aria-hidden="true"
        hidden={loaded && !failed}
      >
        <svg viewBox="0 0 900 1000" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern
              id="street-grid"
              width="90"
              height="90"
              patternTransform="rotate(-24)"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 15H90M12 0V90M0 60H90M63 0V90"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <path
            d="M250 0 190 160 230 270 140 410 80 620 150 710 90 800 0 890V1000H900V0Z"
            fill="#19212c"
          />
          <path
            d="M250 0 190 160 230 270 140 410 80 620 150 710 90 800 0 890V1000H900V0Z"
            fill="url(#street-grid)"
          />
          <path
            d="m260 240 120 150 70 180-40 200 250 110m-500-420 290 110 180 50m-370 100 240-300 180-190"
            fill="none"
            stroke="#46505d"
            strokeWidth="4"
          />
          {[
            ["Amsterdam", 300, 360],
            ["Utrecht", 450, 500],
            ["Den Bosch", 465, 700],
            ["Eindhoven", 560, 840],
            ["Rotterdam", 220, 620],
          ].map(([name, x, y]) => (
            <text key={name} x={x} y={y} fill="#87909e" fontSize="16">
              {name}
            </text>
          ))}
        </svg>
      </div>
      <div
        ref={container}
        className="bk-map-canvas"
        style={{ visibility: failed ? "hidden" : "visible" }}
        aria-label="Kaart van Nederland met voorbeeldlocaties"
      />
      <div className="bk-map-heading">
        <span>
          <Compass size={16} /> Nederland
        </span>
      </div>
      <div className="bk-map-controls">
        <button
          type="button"
          aria-label="Inzoomen"
          disabled={!loaded || failed}
          onClick={() => map.current?.zoomIn()}
        >
          <Plus size={20} />
        </button>
        <button
          type="button"
          aria-label="Uitzoomen"
          disabled={!loaded || failed}
          onClick={() => map.current?.zoomOut()}
        >
          <Minus size={20} />
        </button>
        <button
          type="button"
          aria-label="Route centreren"
          disabled={!loaded || failed}
          onClick={center}
        >
          <LocateFixed size={20} />
        </button>
      </div>
      <div className="bk-map-caption">
        <Map size={15} />
        <span>
          {failed
            ? "Kaart niet beschikbaar. U kunt gewoon verder boeken."
            : pickup && destination
              ? "Schematische verbinding · Geen live routeberekening"
              : "Uw reis begint met een bestemming."}
        </span>
        {failed && (
          <button
            type="button"
            aria-label="Kaart opnieuw laden"
            onClick={() => {
              setFailed(false);
              setLoaded(false);
              setAttempt((value) => value + 1);
            }}
          >
            <RotateCcw size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
