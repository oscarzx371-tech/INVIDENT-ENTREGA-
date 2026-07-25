"use client";

import { useCallback, useMemo, useRef } from "react";

const LOCALE = "es-ES";

// Salvaguarda ante el bug conocido de Chrome donde SpeechRecognition a
// veces no dispara ni onresult, ni onerror, ni onend si no detecta nada
// de audio (deja la escucha colgada indefinidamente). Sin esto, un
// usuario ciego quedaría esperando sin ninguna señal de que algo falló.
const LISTEN_TIMEOUT_MS = 12000;

export type SpeechRecognitionErrorReason =
  | "no_speech"
  | "not_allowed"
  | "network"
  | "other";

interface ListenOnceResult {
  transcript: string;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognition) | undefined {
  if (typeof window === "undefined") return undefined;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition;
}

function mapError(error: SpeechRecognitionErrorCode): SpeechRecognitionErrorReason {
  switch (error) {
    case "no-speech":
      return "no_speech";
    case "not-allowed":
    case "service-not-allowed":
      return "not_allowed";
    case "network":
      return "network";
    default:
      return "other";
  }
}

export function useSpeechRecognition() {
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const isSupported = useMemo(() => getSpeechRecognitionCtor() !== undefined, []);

  /** Escucha una sola frase y resuelve con el transcript, o rechaza con la razón del error. */
  const listenOnce = useCallback((): Promise<ListenOnceResult> => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      return Promise.reject({ reason: "other" as SpeechRecognitionErrorReason });
    }

    // Si había una instancia previa escuchando, se cancela antes de arrancar una nueva.
    recognitionRef.current?.abort();

    return new Promise((resolve, reject) => {
      const recognition = new Ctor();
      recognitionRef.current = recognition;
      let settled = false;

      recognition.lang = LOCALE;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      const settle = (run: () => void) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        run();
      };

      const timeoutId = setTimeout(() => {
        settle(() => {
          recognition.abort();
          resolve({ transcript: "" });
        });
      }, LISTEN_TIMEOUT_MS);

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0]?.[0]?.transcript.trim() ?? "";
        settle(() => resolve({ transcript }));
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        settle(() => reject({ reason: mapError(event.error) }));
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        // Si terminó sin resultado ni error (pasa en algunos navegadores),
        // se trata como transcript vacío en vez de dejar la promesa colgada.
        settle(() => resolve({ transcript: "" }));
      };

      recognition.start();
    });
  }, []);

  const cancel = useCallback(() => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
  }, []);

  return { isSupported, listenOnce, cancel };
}
