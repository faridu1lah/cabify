---
name: Obsidian Metropole
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#76767e'
  outline-variant: '#c6c6ce'
  surface-tint: '#545d7c'
  primary: '#06102b'
  on-primary: '#ffffff'
  primary-container: '#1c2541'
  on-primary-container: '#838cae'
  inverse-primary: '#bdc5e9'
  secondary: '#835500'
  on-secondary: '#ffffff'
  secondary-container: '#feae2c'
  on-secondary-container: '#6b4500'
  tertiary: '#00160b'
  on-tertiary: '#ffffff'
  tertiary-container: '#002d1c'
  on-tertiary-container: '#00a16f'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#bdc5e9'
  on-primary-fixed: '#111a36'
  on-primary-fixed-variant: '#3d4664'
  secondary-fixed: '#ffddb4'
  secondary-fixed-dim: '#ffb955'
  on-secondary-fixed: '#291800'
  on-secondary-fixed-variant: '#633f00'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
  metric-tabular:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-lg: 1.5rem
  margin: 1rem
  margin-md: 1.5rem
  margin-lg: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style
The design system powers an executive-tier urban mobility and fleet orchestration platform. Balancing dual workflows—high-urgency consumer passenger dispatching and complex back-office fleet telematics—the aesthetic is rooted in sleek modern minimalism infused with functional high-contrast tactical cues. 

The interface projects precision, unyielding dependability, and premium refinement. Deep midnight tones frame the experience, creating calm operational clarity while luminous amber highlights focal routes, active dispatches, and key driver actions. The visual tone avoids playful consumer frivolousness, committing instead to crisp lines, dense data legibility, and effortless spatial composure tailored for Dutch corporate transport and municipal operations.

## Colors
The palette balances deep nautical obsidian foundations with sharp, iconic municipal taxi amber. 

- **Primary (`#1C2541`):** Represents structural authority, operational command bars, primary navigation, and high-emphasis typography.
- **Secondary (`#F5A623`):** The signature fleet accent. Applied strictly to primary actions, active ride progression paths, pending requests, and pivotal status badges.
- **Tertiary (`#10B981`):** Active status indicator. Designated for available vehicles, online drivers, completed payments, and active network health.
- **Destructive/Busy (`#F43F5E`):** Rose red indicating cancelled rides, mechanical alerts, or occupied units.
- **Neutral (`#64748B`):** Structural borders, secondary text, metadata labels, and subdued icons.
- **Backgrounds:** Slate canvas (`#F8FAFC`) with crisp optical white (`#FFFFFF`) component cards to elevate tabular readability and interactive map interfaces.

## Typography
Plus Jakarta Sans provides geometric geometric authority paired with approachable humanist contours. Strict typographic hierarchy ensures swift scanning during live fleet tracking.

- **Tabular Numerals (`font-feature-settings: 'tnum'`):** Compulsory across all fare tables, ETAs, trip odometers, license plates, and monetary tallies (e.g., `€ 48,50`) to avoid visual jitter during live updates.
- **Dutch Localization Considerations:** Account for elongated noun compounds common in Dutch UI (e.g., *Voertuigbeheer*, *Ritgeschiedenis*, *Chauffeurstatus*) by ensuring container widths and flex layouts accommodate 20–30% wider string lengths compared to English.

## Layout & Spacing
A fluid 12-column grid anchors the platform layout, transitioning to 8 columns on tablet devices and 4 columns on mobile handsets.

- **Desktop (1280px+):** Fixed full-height side navigation (`260px`) accompanied by a primary split view: left/center operational dashboards, tables, or booking cards, paired with a full-viewport contextual map canvas.
- **Tablet (768px - 1279px):** Navigation collapses into an iconified rail (`72px`), and tables introduce horizontal scrolling with pinned status columns.
- **Mobile (<768px):** Navigation transitions to a bottom bar or persistent top utility bar. Maps expand to 100% viewport with draggable bottom sheets (`peek`, `half`, `full`) for ride booking parameters and driver details.
- **Rhythm:** Spacing follows an 8pt structural rhythm (`0.5rem`, `1rem`, `1.5rem`, `2rem`) with a micro 4pt scale (`0.25rem`) reserved for tight metadata chips and inline status dots.

## Elevation & Depth
Elevation conveys operational priority rather than mere aesthetic separation:

- **Base Layer:** Pure slate canvas (`#F8FAFC`) with structural borders (`#E2E8F0`) providing flat, grounded clarity.
- **Surface Elevation (Cards & Panels):** Subtle, diffused drop-shadow with a cool ambient tint: `0 1px 3px 0 rgba(11, 19, 43, 0.05), 0 1px 2px -1px rgba(11, 19, 43, 0.05)`.
- **Floating Overlays (Map Controls, Bottom Sheets, Popovers):** Higher physical elevation to separate telemetry controls from underlying vector map layers: `0 10px 15px -3px rgba(11, 19, 43, 0.1), 0 4px 6px -4px rgba(11, 19, 43, 0.05)`.
- **Ghost Borders:** All cards, floating map panels, and flyouts enforce a crisp 1px perimeter border (`#E2E8F0` in light mode, `#1C2541` in high-contrast contexts) ensuring clear edge fidelity even over complex cartographic street graphics.

## Shapes
A disciplined, soft radius profile (`0.25rem` standard, `0.5rem` for cards and dialogs) creates a dependable, enterprise-grade feel. Pill rounding is strictly prohibited on data inputs and cards, reserved exclusively for circular vehicle markers, telemetry icon containers, and condensed status chips.

## Components

### Knoppen (Buttons)
- **Primair:** Taxi Amber (`#F5A623`) background, `#0B132B` high-contrast typography, `0.25rem` radius. Used for actions like *Rit Bevestigen* or *Nieuwe Boeking*.
- **Secundair:** Deep Obsidian (`#1C2541`) background with crisp white typography. Used for administrative fleet actions (*Voertuig Toewijzen*).
- **Subtiel / Ghost:** Transparent background, `#1C2541` text, 1px `#E2E8F0` border. Hover transitions to `#F1F5F9`.

### Status Badges & Chips
- Compact, auto-layout horizontal containers with `0.75rem` pill borders.
- **Beschikbaar (Available):** `#ECFDF5` background, `#065F46` text, with an active `#10B981` leading pulse dot.
- **Onderweg (En-Route):** `#FFFBEB` background, `#92400E` text, amber indicator.
- **Bezet / Geannuleerd (Busy/Cancelled):** `#FFF1F2` background, `#9F1239` text.

### Invoervelden (Form Inputs)
- Clean rectangular containers (`rounded-sm`), 40px height for rapid data entry.
- 1px neutral border (`#CBD5E1`), focusing to a 2px `#F5A623` ring with zero shadow blur.
- Origin/Destination address bars feature integrated dual-dot transport connector iconography (green departure pin, obsidian arrival terminal).

### Data Tabellen (Fleet Tables)
- Dense, highly scannable rows with 48px row height.
- Alternating hover state (`#F8FAFC`), border-bottom `1px solid #E2E8F0`.
- All monetary columns (tarieven, fooien, omzet) and telemetry markers aligned right with `metric-tabular` monospace tracking.

### Kaart Containers & Modals (Map Overlays)
- Crisp map frame overlays using optical white (`#FFFFFF`) with 1px border `#E2E8F0` and `elevation-3`.
- In-map floating telemetry cards feature concise driver avatars, vehicle class indicators (*Standaard*, *Elektrisch*, *Zakelijk / VIP*), and real-time arrival estimates.