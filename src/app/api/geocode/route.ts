import { NextResponse } from "next/server";
import { z } from "zod";
import { getEnv } from "@/lib/env";
import type { GeocodeErrorCode, GeocodeResult } from "@/types/navigation";

export const runtime = "nodejs";

const requestSchema = z.object({
  query: z.string().trim().min(1).max(200),
});

const locationIqResultSchema = z.array(
  z.object({
    display_name: z.string(),
    lat: z.string(),
    lon: z.string(),
  }),
);

function errorResponse(error: GeocodeErrorCode, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse("UPSTREAM_ERROR", 400);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const url = new URL("https://us1.locationiq.com/v1/search");
    url.searchParams.set("key", getEnv().LOCATIONIQ_API_KEY);
    url.searchParams.set("q", parsed.data.query);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");

    const upstreamResponse = await fetch(url, {
      signal: controller.signal,
      headers: {
        // Requerido por la política de uso de LocationIQ/Nominatim.
        "User-Agent": "invident-pwa (contacto: soporte@invident.app)",
      },
    });

    if (upstreamResponse.status === 429) {
      return errorResponse("RATE_LIMITED", 429);
    }
    // LocationIQ responde 404 (en vez de un array vacío) cuando no hay resultados.
    if (upstreamResponse.status === 404) {
      return errorResponse("NO_RESULTS", 404);
    }
    if (!upstreamResponse.ok) {
      return errorResponse("UPSTREAM_ERROR", 502);
    }

    const body = await upstreamResponse.json();
    const results = locationIqResultSchema.safeParse(body);

    if (!results.success || results.data.length === 0) {
      return errorResponse("NO_RESULTS", 404);
    }

    const [first] = results.data;
    const result: GeocodeResult = {
      label: first.display_name,
      lat: parseFloat(first.lat),
      lon: parseFloat(first.lon),
    };

    return NextResponse.json({ result });
  } catch {
    return errorResponse("UPSTREAM_ERROR", 502);
  } finally {
    clearTimeout(timeout);
  }
}
