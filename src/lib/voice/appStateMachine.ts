import type { AppErrorReason, AppStatus } from "@/types/voice";
import type { LatLng, RouteResult } from "@/types/navigation";

export interface AppState {
  status: AppStatus;
  transcript: string | null;
  destinationLabel: string | null;
  origin: LatLng | null;
  route: RouteResult | null;
  currentStepIndex: number;
  error: { reason: AppErrorReason; message: string } | null;
}

export const initialAppState: AppState = {
  status: "idle",
  transcript: null,
  destinationLabel: null,
  origin: null,
  route: null,
  currentStepIndex: 0,
  error: null,
};

export type AppAction =
  | { type: "START" }
  | { type: "GREETING_DONE" }
  | { type: "TRANSCRIPT_RECEIVED"; transcript: string }
  | { type: "ORIGIN_RESOLVED"; origin: LatLng }
  | { type: "DESTINATION_RESOLVED"; label: string }
  | { type: "ROUTE_RESOLVED"; route: RouteResult }
  | { type: "NAVIGATION_STARTED" }
  | { type: "STEP_ADVANCED"; stepIndex: number }
  | { type: "OFF_ROUTE_RECALCULATING" }
  | { type: "ARRIVED" }
  | { type: "RESET" }
  | { type: "ERROR"; reason: AppErrorReason; message: string };

export function appStateReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "START":
      return { ...initialAppState, status: "greeting" };

    case "GREETING_DONE":
      return { ...state, status: "listening_destination" };

    case "TRANSCRIPT_RECEIVED":
      return { ...state, status: "geocoding", transcript: action.transcript };

    case "ORIGIN_RESOLVED":
      return { ...state, origin: action.origin };

    case "DESTINATION_RESOLVED":
      return { ...state, destinationLabel: action.label };

    case "ROUTE_RESOLVED":
      return {
        ...state,
        status: "confirming_route",
        route: action.route,
        currentStepIndex: 0,
      };

    case "NAVIGATION_STARTED":
      return { ...state, status: "navigating" };

    case "STEP_ADVANCED":
      return { ...state, currentStepIndex: action.stepIndex };

    case "OFF_ROUTE_RECALCULATING":
      // Se mantiene en "navigating": el recálculo ocurre en segundo plano
      // mientras el usuario sigue caminando, solo cambia la ruta interna
      // cuando llegue el próximo ROUTE_RESOLVED.
      return { ...state, status: "navigating" };

    case "ARRIVED":
      return { ...state, status: "arrived" };

    case "RESET":
      return { ...initialAppState };

    case "ERROR":
      return {
        ...state,
        status: "error",
        error: { reason: action.reason, message: action.message },
      };

    default:
      return state;
  }
}
