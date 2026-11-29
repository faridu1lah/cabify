import { useId } from "react";
/** Local vector artwork, no remote image dependency or manufacturer logo. */
export function VehicleArt({
  van = false,
  luxury = false,
}: {
  van?: boolean;
  luxury?: boolean;
}) {
  const id = useId().replaceAll(":", "");
  return (
    <svg viewBox="0 0 280 140" className="bk-car-art" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0.3" y2="1">
          <stop stopColor={luxury ? "#c5cedd" : "#8c98a9"} />
          <stop offset=".36" stopColor="#424e61" />
          <stop offset=".55" stopColor="#202a3a" />
          <stop offset=".77" stopColor="#404b5e" />
          <stop offset="1" stopColor="#0c1423" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8b9bac" />
          <stop offset=".45" stopColor="#25364a" />
          <stop offset="1" stopColor="#101928" />
        </linearGradient>
        <radialGradient id={`${id}-rim`}>
          <stop stopColor="#3c4658" />
          <stop offset=".25" stopColor="#bac4d0" />
          <stop offset=".35" stopColor="#273142" />
          <stop offset=".8" stopColor="#8190a2" />
          <stop offset="1" stopColor="#283447" />
        </radialGradient>
      </defs>
      <ellipse cx="144" cy="118" rx="119" ry="9" fill="#050914" opacity=".3" />
      {van ? (
        <>
          <path
            d="M24 96 29 47Q30 36 46 34L171 35Q186 39 202 63L242 74Q253 77 255 89L254 108 24 109Z"
            fill={`url(#${id}-body)`}
            stroke="#8491a4"
            strokeWidth="1"
          />
          <path
            d="m43 42 48 0 0 33-52 0zm56 0 55 0 9 32-64 0zm65 0 12 3 20 26-24 0z"
            fill={`url(#${id}-glass)`}
            stroke="#101a29"
            strokeWidth="2"
          />
          <path
            d="M96 42v58M167 76l3 26M32 84h134"
            fill="none"
            stroke="#647186"
            strokeWidth="1"
          />
          <path d="m211 79 27 1 9 7-29 0z" fill="#dcecff" />
          <path d="m228 93 23 0-2 10-22 0z" fill="#0c1422" />
        </>
      ) : (
        <>
          <path
            d="m23 93 9-16 36-10Q99 33 143 38L180 43l34 26 36 10Q264 83 261 103L247 111H37L22 104Z"
            fill={`url(#${id}-body)`}
            stroke="#8491a4"
            strokeWidth="1"
          />
          <path
            d="M78 65q25-23 62-21l34 5 26 20-122-4Z"
            fill={`url(#${id}-glass)`}
            stroke="#b0b9c8"
            strokeWidth="1"
          />
          <path
            d="m135 45-1 22m43-17 12 18M77 71l-2 31m63-32 0 34m67-30-3 27"
            stroke="#152032"
            strokeWidth="2"
          />
          <path d="m31 81 25-4-4 9-24 3m196-6 27 4 5 7-34-4" fill="#e3edff" />
          <path d="m229 98 28 0-6 8-24 0z" fill="#0a1120" />
          <path d="m41 94 166 0" stroke="#8995a7" opacity=".5" />
          <path d="m110 75 10 0m44 1 10 0" stroke="#c3cbd5" strokeWidth="2" />
        </>
      )}
      {[66, 216].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="106" r="21" fill="#0b101a" />
          <circle cx={cx} cy="106" r="15" fill={`url(#${id}-rim)`} />
          {[0, 60, 120].map((angle) => (
            <path
              key={angle}
              d={`M${cx} 93v26`}
              transform={`rotate(${angle} ${cx} 106)`}
              stroke="#c4cbd5"
              strokeWidth="2"
            />
          ))}
          <circle cx={cx} cy="106" r="4" fill="#1c2738" />
        </g>
      ))}
    </svg>
  );
}
