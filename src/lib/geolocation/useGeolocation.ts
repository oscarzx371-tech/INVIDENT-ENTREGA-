"use client";

import { useCallback, useRef } from "react";
import type { LatLng } from "@/types/navigation";

export type GeolocationErrorReason = "permission_denied" | "unavailable" | "timeout";

function mapError(error: GeolocationPositionError): GeolocationErrorReason {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return "permission_denied";
    case error.TIMEOUT:
      return "timeout";
    default:
      return "unavailable";
  }
}

const POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15_000,
  maximumAge: 5_000,
};

export function useGeolocation() {
  const watchIdRef = useRef<number | null>(null);

  const isSupported =
    typeof navigator !== "undefined" && "geolocation" in navigator;

  const getCurrentPosition = useCallback((): Promise<LatLng> => {
    if (!isSupported) {
      return Promise.reject({ reason: "unavailable" as GeolocationErrorReason });
    }
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) =>
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          }),
        (error) => reject({ reason: mapError(error) }),
        POSITION_OPTIONS,
      );
    });
  }, [isSupported]);

  const watchPosition = useCallback(
    (
      onPosition: (position: LatLng) => void,
      onError: (reason: GeolocationErrorReason) => void,
    ): (() => void) => {
      if (!isSupported) {
        onError("unavailable");
        return () => {};
      }

      const id = navigator.geolocation.watchPosition(
        (position) =>
          onPosition({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          }),
        (error) => onError(mapError(error)),
        POSITION_OPTIONS,
      );
      watchIdRef.current = id;

      return () => {
        navigator.geolocation.clearWatch(id);
        if (watchIdRef.current === id) watchIdRef.current = null;
      };
    },
    [isSupported],
  );

  return { isSupported, getCurrentPosition, watchPosition };
}
