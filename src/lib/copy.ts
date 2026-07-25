// Todos los strings hablados por la app viven acá, centralizados, para
// facilitar su revisión y traducción futura.

export const copy = {
  permissionsIntro:
    "Para guiarte, invident necesita acceder a tu micrófono, para escucharte, y a tu ubicación, para saber por dónde caminas. Tu navegador te va a pedir estos permisos ahora. Aceptalos para poder continuar.",

  // TODO: confirmar con el usuario "a mi destino" vs "a tu destino" (posible
  // inconsistencia gramatical en el texto original solicitado).
  greeting:
    "Hola, soy invident y te ayudaré a llegar a mi destino, pero primero, ¿a dónde vamos hoy?",

  listening: "Te escucho.",

  destinationNotUnderstood:
    "No te escuché bien. ¿Podrías repetir el destino?",
  destinationNotUnderstoodFinal:
    "No pude entender el destino después de varios intentos. Presioná el botón para volver a intentarlo.",

  locatingUser: "Buscando tu ubicación actual.",
  locationPermissionDenied:
    "Necesito acceso a tu ubicación para poder guiarte. Activá el permiso de ubicación en la configuración del navegador y volvé a intentarlo.",
  locationUnavailable:
    "No pude obtener tu ubicación en este momento. Intentá de nuevo en un lugar con mejor señal.",

  micPermissionDenied:
    "Necesito acceso al micrófono para escucharte. Activá el permiso de micrófono en la configuración del navegador y volvé a intentarlo.",

  unsupportedBrowser:
    "Este navegador no permite reconocimiento de voz. Probá abrir invident desde Chrome en Android para la mejor experiencia.",

  geocodingSearching: "Buscando esa dirección.",
  geocodingNoResults:
    "No encontré esa dirección. ¿Podrías darme otra referencia?",
  geocodingError:
    "Tuve un problema para buscar esa dirección. Vamos a intentar de nuevo.",

  routingSearching: "Calculando la ruta.",
  routingNoRoute:
    "No encontré una ruta peatonal hasta ese destino. ¿Querés intentar con otro lugar?",
  routingError:
    "Tuve un problema para calcular la ruta. Vamos a intentar de nuevo.",

  routeFound: (distanceMeters: number, durationSeconds: number) => {
    const minutes = Math.max(1, Math.round(durationSeconds / 60));
    const distanceText =
      distanceMeters >= 1000
        ? `${(distanceMeters / 1000).toFixed(1)} kilómetros`
        : `${Math.round(distanceMeters)} metros`;
    return `Encontré la ruta. Son ${distanceText}, unos ${minutes} minutos caminando. Empezamos.`;
  },

  offRouteRecalculating: "Te desviaste de la ruta. Recalculando.",
  gpsSignalLost:
    "Perdí tu señal de ubicación. Esperando a que se recupere.",
  networkError:
    "Perdí la conexión a internet. Voy a reintentar cuando vuelva la señal.",

  arrived: "Llegaste a tu destino.",

  genericRetryPrompt: "Presioná el botón para intentar de nuevo.",
} as const;
