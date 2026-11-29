import type { ReactNode } from 'react';
type IconProps = { size?: number };
function VehicleDrawing({ size = 26, kind }: IconProps & { kind: string }) {
  const van = kind === 'VAN' || kind === 'ACCESSIBLE';
  const suv = kind === 'SUV';
  let badge: ReactNode = null;
  if (kind === 'TAXI') badge = <path d="M13 7V4h6v3" />;
  if (kind === 'ELECTRIC') badge = <path d="m17 10-3 4h4l-3 4" />;
  if (kind === 'ACCESSIBLE') badge = <><circle cx="16" cy="9" r="1" fill="currentColor" stroke="none" /><path d="M16 11v3h3l1 3m-6-4a3 3 0 1 0 3 5" /></>;
  return <svg width={size} height={size} viewBox="0 0 32 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={van ? 'M3 18V7q0-2 2-2h16l6 6 2 2v5h-3M11 18h10M3 18h3' : suv ? 'M3 18v-6l3-2 3-5h13l5 7 2 1v5h-3M11 18h10M3 18h3' : 'M3 18v-5l4-2 4-4h10l5 5 3 1v5h-3M11 18h10M3 18h3'} />
    <circle cx="8.5" cy="18" r="2.5" /><circle cx="23.5" cy="18" r="2.5" />
    {van ? <path d="M20 7v5h6M6 8h5v4H6z" /> : <path d={suv ? 'M10 7h10l3 5H8l2-5Zm5 0v5' : 'M12 9h8l3 3H9l3-3Zm3 0v3'} />}
    <path d="M3 14h2m22 0h2" />{badge}
  </svg>;
}
const Sedan = (props: IconProps) => <VehicleDrawing {...props} kind="SEDAN" />;
const Taxi = (props: IconProps) => <VehicleDrawing {...props} kind="TAXI" />;
const Suv = (props: IconProps) => <VehicleDrawing {...props} kind="SUV" />;
const Van = (props: IconProps) => <VehicleDrawing {...props} kind="VAN" />;
const Electric = (props: IconProps) => <VehicleDrawing {...props} kind="ELECTRIC" />;
const Accessible = (props: IconProps) => <VehicleDrawing {...props} kind="ACCESSIBLE" />;
export const vehicleIcons = [
  { value: 'SEDAN', label: 'Sedan', Icon: Sedan },
  { value: 'TAXI', label: 'Taxi', Icon: Taxi },
  { value: 'SUV', label: 'SUV', Icon: Suv },
  { value: 'VAN', label: 'Taxibus', Icon: Van },
  { value: 'ELECTRIC', label: 'Elektrisch', Icon: Electric },
  { value: 'ACCESSIBLE', label: 'Rolstoeltaxi', Icon: Accessible },
] as const;
export type VehicleIconName = typeof vehicleIcons[number]['value'];
export function VehicleSymbol({ name, size = 26 }: { name: string; size?: number }) {
  const { Icon, label } = vehicleIcons.find(icon => icon.value === name) ?? vehicleIcons[0];
  return <span title={label} className="pf-vehicle-symbol"><Icon size={size} /><span className="sr-only">{label}</span></span>;
}
