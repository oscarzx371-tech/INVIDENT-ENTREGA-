export interface LatLng {
  lat: number;
  lon: number;
}

export interface GeocodeResult {
  label: string;
  lat: number;
  lon: number;
}

export type GeocodeErrorCode = "NO_RESULTS" | "UPSTREAM_ERROR" | "RATE_LIMITED";

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
  location: LatLng;
}

export interface RouteGeometry {
  type: "LineString";
  coordinates: [number, number][];
}

export interface RouteResult {
  distanceMeters: number;
  durationSeconds: number;
  geometry: RouteGeometry;
  steps: RouteStep[];
}

export type RouteErrorCode = "NO_ROUTE_FOUND" | "UPSTREAM_ERROR" | "RATE_LIMITED";
