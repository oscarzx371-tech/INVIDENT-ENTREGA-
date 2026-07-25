export type AppErrorReason =
  | "unsupported_browser"
  | "no_mic_permission"
  | "no_geo_permission"
  | "no_speech_result"
  | "no_geocode_result"
  | "no_route_found"
  | "network_error"
  | "unknown";

export type AppStatus =
  | "idle"
  | "greeting"
  | "listening_destination"
  | "geocoding"
  | "confirming_route"
  | "navigating"
  | "arrived"
  | "error";

export interface AppErrorState {
  reason: AppErrorReason;
  message: string;
}
