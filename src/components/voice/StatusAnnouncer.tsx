import type { AppStatus } from "@/types/voice";

const STATUS_LABELS: Record<AppStatus, string> = {
  idle: "Presioná el botón para empezar.",
  greeting: "Saludando…",
  listening_destination: "Escuchando el destino…",
  geocoding: "Buscando la dirección…",
  confirming_route: "Ruta encontrada.",
  navigating: "Navegando…",
  arrived: "Llegaste a tu destino.",
  error: "Ocurrió un problema.",
};

interface StatusAnnouncerProps {
  status: AppStatus;
  transcript: string | null;
  errorMessage: string | null;
}

// El texto acá refleja lo que la app YA dijo por voz (TTS), así que se
// renderiza sin aria-live: evita que un lector de pantalla lo narre de
// nuevo por encima de la voz de la app.
export function StatusAnnouncer({ status, transcript, errorMessage }: StatusAnnouncerProps) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <p aria-live="off" className="text-xl font-medium text-white">
        {errorMessage ?? STATUS_LABELS[status]}
      </p>
      {transcript && status !== "idle" && (
        <p aria-live="off" className="text-slate-400">
          Escuché: “{transcript}”
        </p>
      )}
    </div>
  );
}
