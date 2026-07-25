"use client";

import { useEffect } from "react";

export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // No es crítico: sin service worker la app sigue funcionando online,
      // solo no será instalable/no tendrá el fallback offline del shell.
    });
  }, []);

  return null;
}
