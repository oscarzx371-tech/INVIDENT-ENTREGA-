import { NextResponse } from "next/server";
import { z } from "zod";
import { getEnv } from "@/lib/env";
import type { RouteErrorCode, RouteResult, RouteStep } from "@/types/navigation";

export const runtime = "nodejs";

const latLngSchema = z.object({
  lat: z.number().min(-90).max(90),
  lon: z.number().min(-180).max(180),
});

const requestSchema = z.object({
  start: latLngSchema,
  end: latLngSchema,
});

const orsResponseSchema = z.object({
  features: z.array(
    z.object({
      geometry: z.object({
        type: z.literal("LineString"),
        coordinates: z.array(z.tuple([z.number(), z.number()])),
      }),
      properties: z.object({
        summary: z.object({
          distance: z.number(),
          duration: z.number(),
        }),
        segments: z.array(
          z.object({
            steps: z.array(
              z.object({
                instruction: z.string(),
                distance: z.number(),
                way_points: z.tuple([z.number(), z.number()]),
              }),
            ),
          }),
        ),
      }),
    }),
  ),
});

function errorResponse(error: RouteErrorCode, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse("UPSTREAM_ERROR", 400);
  }

  const { start, end } = parsed.data;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const upstreamResponse = await fetch(
      "https://api.openrouteservice.org/v2/directions/foot-walking/geojson",
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: getEnv().OPENROUTESERVICE_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          coordinates: [
            [start.lon, start.lat],
            [end.lon, end.lat],
          ],
          instructions: true,
          language: "es",
        }),
      },
    );

    if (upstreamResponse.status === 429) {
      return errorResponse("RATE_LIMITED", 429);
    }
    if (upstreamResponse.status === 404 || upstreamResponse.status === 400) {
      return errorResponse("NO_ROUTE_FOUND", 404);
    }
    if (!upstreamResponse.ok) {
      return errorResponse("UPSTREAM_ERROR", 502);
    }

    const body = await upstreamResponse.json();
    const parsedOrs = orsResponseSchema.safeParse(body);
    const feature = parsedOrs.success ? parsedOrs.data.features[0] : undefined;

    if (!feature) {
      return errorResponse("NO_ROUTE_FOUND", 404);
    }

    const coordinates = feature.geometry.coordinates;
    const steps: RouteStep[] = feature.properties.segments.flatMap((segment) =>
      segment.steps.map((step): RouteStep => {
        const [pointIndex] = step.way_points;
        const [lon, lat] = coordinates[pointIndex] ?? coordinates[0];
        return {
          instruction: step.instruction,
          distanceMeters: step.distance,
          location: { lat, lon },
        };
      }),
    );

    const result: RouteResult = {
      distanceMeters: feature.properties.summary.distance,
      durationSeconds: feature.properties.summary.duration,
      geometry: { type: "LineString", coordinates },
      steps,
    };

    return NextResponse.json(result);
  } catch {
    return errorResponse("UPSTREAM_ERROR", 502);
  } finally {
    clearTimeout(timeout);
  }
}
