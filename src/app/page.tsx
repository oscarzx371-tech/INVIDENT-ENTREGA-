"use client";
import * as Bluetooth from "@/lib/bluetooth/useBluetooth";
import { useEffect, useRef, useReducer, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { VoiceButton } from "@/components/voice/VoiceButton";
import { StatusAnnouncer } from "@/components/voice/StatusAnnouncer";
import { PermissionsOnboarding } from "@/components/permissions/PermissionsOnboarding";
import { useSpeechSynthesis } from "@/lib/voice/useSpeechSynthesis";
import {
  useSpeechRecognition,
  type SpeechRecognitionErrorReason,
} from "@/lib/voice/useSpeechRecognition";
import { useGeolocation, type GeolocationErrorReason } from "@/lib/geolocation/useGeolocation";
import { useWakeLock } from "@/lib/geolocation/useWakeLock";
import { appStateReducer, initialAppState } from "@/lib/voice/appStateMachine";
import { NavigationEngine } from "@/lib/navigation/NavigationEngine";
import { geocode, GeocodeClientError } from "@/lib/api-client/geocodeClient";
import { getRoute, RouteClientError } from "@/lib/api-client/routeClient";
import { copy } from "@/lib/copy";
import type { LatLng } from "@/types/navigation";

const MapView = dynamic(
  () => import("@/components/navigation/MapView").then((m) => m.MapView),
  { ssr: false },
);

const MAX_DESTINATION_ATTEMPTS = 3;
const ONBOARDING_STORAGE_KEY = "invident_onboarding_seen";
const ARRIVAL_DISPLAY_MS = 4000;

function noopSubscribe() {
  return () => {};
}
function getOnboardingSnapshot() {
  return window.localStorage.getItem(ONBOARDING_STORAGE_KEY) === "1";
}
function getOnboardingServerSnapshot() {
  return false;
}

export default function Home() {
  const [state, dispatch] = useReducer(appStateReducer, initialAppState);
  const [onboardingJustCompleted, setOnboardingJustCompleted] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const onboardingSeenBefore = useSyncExternalStore(
    noopSubscribe,
    getOnboardingSnapshot,
    getOnboardingServerSnapshot,
  );
  const onboardingDone = onboardingSeenBefore || onboardingJustCompleted;

  const { speak } = useSpeechSynthesis();
  const { isSupported: sttSupported, listenOnce } = useSpeechRecognition();
  const { getCurrentPosition, watchPosition } = useGeolocation();
  useWakeLock(state.status === "navigating");

  const engineRef = useRef<NavigationEngine | null>(null);
  const destinationRef = useRef<LatLng | null>(null);
  const stopWatchRef = useRef<(() => void) | null>(null);
  const isRecalculatingRef = useRef(false);
  const gpsIssueSpokenRef = useRef(false);
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      stopWatchRef.current?.();
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, []);

  function handleOnboardingContinue() {
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    setOnboardingJustCompleted(true);
  }

  async function resolveDestination() {
    if (!sttSupported) {
      dispatch({ type: "ERROR", reason: "unsupported_browser", message: copy.unsupportedBrowser });
      await speak(copy.unsupportedBrowser);
      return null;
    }

    for (let attempt = 0; attempt < MAX_DESTINATION_ATTEMPTS; attempt++) {
      dispatch({ type: "GREETING_DONE" });

      let transcript = "";
      try {
        const result = await listenOnce();
        transcript = result.transcript;
      } catch (err) {
        const reason = (err as { reason?: SpeechRecognitionErrorReason })?.reason;
        if (reason === "not_allowed") {
          dispatch({ type: "ERROR", reason: "no_mic_permission", message: copy.micPermissionDenied });
          await speak(copy.micPermissionDenied);
          return null;
        }
      }

      if (!transcript) {
        if (attempt < MAX_DESTINATION_ATTEMPTS - 1) {
          await speak(copy.destinationNotUnderstood);
          continue;
        }
        break;
      }

      dispatch({ type: "TRANSCRIPT_RECEIVED", transcript });
      await speak(copy.geocodingSearching);

      try {
        const result = await geocode(transcript);
        dispatch({ type: "DESTINATION_RESOLVED", label: result.label });
        return result;
      } catch (err) {
        const code = (err as GeocodeClientError)?.code;
        if (code === "NO_RESULTS") {
          await speak(copy.geocodingNoResults);
          continue;
        }
        dispatch({ type: "ERROR", reason: "network_error", message: copy.geocodingError });
        await speak(copy.geocodingError);
        return null;
      }
    }

    dispatch({
      type: "ERROR",
      reason: "no_speech_result",
      message: copy.destinationNotUnderstoodFinal,
    });
    await speak(copy.destinationNotUnderstoodFinal);
    return null;
  }

  async function fetchAndStartRoute(origin: LatLng, destination: LatLng) {
    await speak(copy.routingSearching);
    let route;
    try {
      route = await getRoute(origin, destination);
    } catch (err) {
      const code = (err as RouteClientError)?.code;
      if (code === "NO_ROUTE_FOUND") {
        dispatch({ type: "ERROR", reason: "no_route_found", message: copy.routingNoRoute });
        await speak(copy.routingNoRoute);
      } else {
        dispatch({ type: "ERROR", reason: "network_error", message: copy.routingError });
        await speak(copy.routingError);
      }
      return;
    }

    dispatch({ type: "ROUTE_RESOLVED", route });
    await speak(copy.routeFound(route.distanceMeters, route.durationSeconds));

    engineRef.current = new NavigationEngine(route);
    dispatch({ type: "NAVIGATION_STARTED" });
    gpsIssueSpokenRef.current = false;

    stopWatchRef.current = watchPosition(
      (position) => {
        const engine = engineRef.current;
        if (!engine) return;

        const update = engine.update(position);
        dispatch({ type: "STEP_ADVANCED", stepIndex: update.currentStepIndex });

        if (update.instructionToAnnounce) {
          gpsIssueSpokenRef.current = false;
          speak(update.instructionToAnnounce);
        } else if (update.arrived) {
          stopWatchRef.current?.();
          stopWatchRef.current = null;
          dispatch({ type: "ARRIVED" });
          speak(copy.arrived);
          resetTimeoutRef.current = setTimeout(() => {
            dispatch({ type: "RESET" });
          }, ARRIVAL_DISPLAY_MS);
        } else if (update.offRoute && !isRecalculatingRef.current) {
          isRecalculatingRef.current = true;
          dispatch({ type: "OFF_ROUTE_RECALCULATING" });
          speak(copy.offRouteRecalculating, "interrupt").then(async () => {
            const target = destinationRef.current;
            stopWatchRef.current?.();
            stopWatchRef.current = null;
            if (target) {
              await fetchAndStartRoute(position, target);
            }
            isRecalculatingRef.current = false;
          });
        }
      },
      (reason) => {
        if (reason === "unavailable" && !gpsIssueSpokenRef.current) {
          gpsIssueSpokenRef.current = true;
          speak(copy.gpsSignalLost);
        }
      },
    );
  }

  async function handleStart() {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    dispatch({ type: "START" });
    await speak(copy.greeting);

    const destination = await resolveDestination();
    if (!destination) return;
    destinationRef.current = { lat: destination.lat, lon: destination.lon };

    await speak(copy.locatingUser);
    let origin: LatLng;
    try {
      origin = await getCurrentPosition();
    } catch (err) {
      const reason = (err as { reason?: GeolocationErrorReason })?.reason;
      const message =
        reason === "permission_denied" ? copy.locationPermissionDenied : copy.locationUnavailable;
      dispatch({ type: "ERROR", reason: "no_geo_permission", message });
      await speak(message);
      return;
    }
    dispatch({ type: "ORIGIN_RESOLVED", origin });

    await fetchAndStartRoute(origin, destinationRef.current);
  }

  const isBusy = state.status !== "idle" && state.status !== "error" && state.status !== "arrived";

  if (!onboardingDone) {
    return <PermissionsOnboarding onContinue={handleOnboardingContinue} />;
  }

  return (
  <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-slate-950 p-6">

    <VoiceButton
      onPress={handleStart}
      disabled={isBusy}
      label={
        state.status === "idle"
          ? "Iniciar navegación por voz"
          : "Navegación en curso"
      }
    />

    {/* Botón de prueba para Bluetooth */}
    <button
  type="button"
  onClick={() => Bluetooth.conectarBluetooth()}
  className="rounded-xl bg-blue-600 px-6 py-3 text-white"
>
  Conectar bastón
</button>

    {/* <StatusAnnouncer
      // status={state.status}
      // transcript={state.transcript}
      // errorMessage={state.error?.message ?? null}
    /> */}

    {state.route && (
      <button
        type="button"
        onClick={() => setShowMap((v) => !v)}
        className="rounded-xl bg-slate-800 px-4 py-2 text-sm text-slate-200"
      >
        {showMap ? "Ocultar mapa" : "Mostrar mapa"}
      </button>
    )}

    {showMap && state.route && state.origin && (
      <div className="h-72 w-full max-w-2xl overflow-hidden rounded-2xl">
        <MapView route={state.route} origin={state.origin} />
      </div>
    )}

  </main>
  )}