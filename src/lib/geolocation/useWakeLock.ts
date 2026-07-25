"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Mantiene la pantalla encendida mientras `active` sea true. Si el navegador
 * no soporta Wake Lock, degrada silenciosamente (la navegación sigue
 * funcionando, solo que la pantalla podría apagarse).
 */
export function useWakeLock(active: boolean): void {
  const lockRef = useRef<WakeLockSentinel | null>(null);

  const requestLock = useCallback(async () => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
    try {
      lockRef.current = await navigator.wakeLock.request("screen");
    } catch {
      // Degradación aceptable: sin wake lock, no bloqueante.
      lockRef.current = null;
    }
  }, []);

  const releaseLock = useCallback(() => {
    lockRef.current?.release().catch(() => {});
    lockRef.current = null;
  }, []);

  useEffect(() => {
    if (!active) {
      releaseLock();
      return;
    }

    requestLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && active) {
        requestLock();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      releaseLock();
    };
  }, [active, requestLock, releaseLock]);
}
