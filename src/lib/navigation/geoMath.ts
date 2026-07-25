import type { LatLng } from "@/types/navigation";

const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Distancia en metros entre dos coordenadas (fórmula de Haversine). */
export function haversineDistanceMeters(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Distancia perpendicular aproximada (en metros) de un punto a un segmento
 * de recta, proyectando en un plano local equirectangular. Suficiente para
 * distancias cortas de navegación peatonal (no se usa para rutas de cientos
 * de kilómetros).
 */
export function distanceToSegmentMeters(
  point: LatLng,
  segmentStart: LatLng,
  segmentEnd: LatLng,
): number {
  const cosLat = Math.cos(toRadians(point.lat));

  const toXY = (p: LatLng) => ({
    x: toRadians(p.lon) * cosLat * EARTH_RADIUS_METERS,
    y: toRadians(p.lat) * EARTH_RADIUS_METERS,
  });

  const p = toXY(point);
  const a = toXY(segmentStart);
  const b = toXY(segmentEnd);

  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const lengthSquared = abx * abx + aby * aby;

  let t = lengthSquared === 0 ? 0 : ((p.x - a.x) * abx + (p.y - a.y) * aby) / lengthSquared;
  t = Math.max(0, Math.min(1, t));

  const closest = { x: a.x + t * abx, y: a.y + t * aby };
  const dx = p.x - closest.x;
  const dy = p.y - closest.y;
  return Math.sqrt(dx * dx + dy * dy);
}
