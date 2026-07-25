"use client";

import { useCallback, useMemo } from "react";
import { announcer, type AnnouncementPriority } from "./announcer";

export function useSpeechSynthesis() {
  const isSupported = useMemo(
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    [],
  );

  const speak = useCallback(
    (text: string, priority: AnnouncementPriority = "normal") =>
      announcer.speak(text, priority),
    [],
  );

  const stop = useCallback(() => announcer.stopAll(), []);

  return { isSupported, speak, stop };
}
