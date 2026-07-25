import type { LatLng, RouteErrorCode, RouteResult } from "@/types/navigation";

export class RouteClientError extends Error {
  code: RouteErrorCode;
  constructor(code: RouteErrorCode) {
    super(code);
    this.code = code;
  }
}

export async function getRoute(start: LatLng, end: LatLng): Promise<RouteResult> {
  const response = await fetch("/api/route", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ start, end }),
  });

  const body = await response.json().catch(() => null);

  if (!response.ok || !body?.steps) {
    const code: RouteErrorCode = body?.error ?? "UPSTREAM_ERROR";
    throw new RouteClientError(code);
  }

  return body as RouteResult;
}
