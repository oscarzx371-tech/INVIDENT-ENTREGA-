"use client";

import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import type { LatLng, RouteResult } from "@/types/navigation";

// Los íconos default de Leaflet rompen con bundlers (rutas de asset
// relativas). Se apunta al CDN de la propia librería en vez de bundlear
// los PNG manualmente.
const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapViewProps {
  route: RouteResult;
  origin: LatLng;
}

function FitBounds({ route, origin }: MapViewProps) {
  const map = useMap();

  useEffect(() => {
    const points: [number, number][] = [
      [origin.lat, origin.lon],
      ...route.geometry.coordinates.map(([lon, lat]): [number, number] => [lat, lon]),
    ];
    map.fitBounds(points, { padding: [24, 24] });
  }, [map, route, origin]);

  return null;
}

export function MapView({ route, origin }: MapViewProps) {
  const positions: [number, number][] = route.geometry.coordinates.map(
    ([lon, lat]): [number, number] => [lat, lon],
  );
  const destination = route.steps[route.steps.length - 1]?.location;

  return (
    <MapContainer
      center={[origin.lat, origin.lon]}
      zoom={16}
      scrollWheelZoom={false}
      aria-hidden="true"
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={positions} pathOptions={{ color: "#2563eb", weight: 5 }} />
      <Marker position={[origin.lat, origin.lon]} icon={defaultIcon} />
      {destination && (
        <Marker position={[destination.lat, destination.lon]} icon={defaultIcon} />
      )}
      <FitBounds route={route} origin={origin} />
    </MapContainer>
  );
}
