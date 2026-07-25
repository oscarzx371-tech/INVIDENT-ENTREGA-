import { z } from "zod";

const envSchema = z.object({
  LOCATIONIQ_API_KEY: z.string().min(1, "Falta LOCATIONIQ_API_KEY"),
  OPENROUTESERVICE_API_KEY: z.string().min(1, "Falta OPENROUTESERVICE_API_KEY"),
});

let cached: z.infer<typeof envSchema> | null = null;

// Validación perezosa: recién se ejecuta al atender un request, no al
// importar el módulo. `next build` importa los Route Handlers para
// recolectar metadata de las rutas, y si esto se evaluara a nivel de
// módulo, el build fallaría en cualquier entorno sin las API keys
// configuradas (por ejemplo, en local antes de crear el .env.local).
export function getEnv() {
  if (!cached) {
    cached = envSchema.parse({
      LOCATIONIQ_API_KEY: process.env.LOCATIONIQ_API_KEY,
      OPENROUTESERVICE_API_KEY: process.env.OPENROUTESERVICE_API_KEY,
    });
  }
  return cached;
}
