import type { PlaceSelection, RouteEstimate } from '@/features/demo/types';
/** Shared contract for the demo and future Google Maps adapters. Geometry stays in memory. */
export interface MapAdapter {
  search(query: string): Promise<PlaceSelection[]>;
  route(origin: PlaceSelection, destination: PlaceSelection): Promise<RouteEstimate>;
}
