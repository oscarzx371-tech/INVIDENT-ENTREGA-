import type { GeocodeErrorCode, GeocodeResult } from "@/types/navigation";

export class GeocodeClientError extends Error {
  code: GeocodeErrorCode;
  constructor(code: GeocodeErrorCode) {
    super(code);
    this.code = code;
  }
}

export async function geocode(query: string): Promise<GeocodeResult> {
  const response = await fetch("/api/geocode", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  const body = await response.json().catch(() => null);

  if (!response.ok || !body?.result) {
    const code: GeocodeErrorCode = body?.error ?? "UPSTREAM_ERROR";
    throw new GeocodeClientError(code);
  }

  return body.result as GeocodeResult;
}
