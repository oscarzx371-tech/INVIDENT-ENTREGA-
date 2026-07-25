"use client";

import { useEffect, useRef } from "react";
import { PermissionCard } from "./PermissionCard";
import { useSpeechSynthesis } from "@/lib/voice/useSpeechSynthesis";
import { copy } from "@/lib/copy";

interface PermissionsOnboardingProps {
  onContinue: () => void;
}

export function PermissionsOnboarding({ onContinue }: PermissionsOnboardingProps) {
  const { speak } = useSpeechSynthesis();
  const hasSpokenRef = useRef(false);

  useEffect(() => {
    if (hasSpokenRef.current) return;
    hasSpokenRef.current = true;
    speak(copy.permissionsIntro);
  }, [speak]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-2xl font-bold text-white">Antes de empezar</h1>
      <p className="max-w-md text-slate-300">{copy.permissionsIntro}</p>

      <div className="flex w-full max-w-md flex-col gap-3">
        <PermissionCard
          icon="🎙️"
          title="Micrófono"
          description="Para escuchar a dónde querés ir."
        />
        <PermissionCard
          icon="📍"
          title="Ubicación"
          description="Para calcular la ruta desde donde estás."
        />
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="mt-4 w-full max-w-md rounded-2xl bg-blue-600 px-6 py-4 text-xl font-semibold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-300 active:bg-blue-700"
      >
        Entendido, continuar
      </button>
    </div>
  );
}
