"use client";

import maplibregl, { Marker, type LngLatLike } from "maplibre-gl";
import { useEffect, useMemo, useRef } from "react";

export type MapBus = {
  id: string;
  lat: number;
  lng: number;
  speed: number;
  occupancy: number;
  rating: number;   // 1..5
  routeId: string;  // "A".."T"
};

export type MapRouteLine = {
  routeId: string;
  name: string;
  coords: [number, number][]; // [lng,lat][]
};

function routeSourceId(routeId: string) {
  return `route-src-${routeId}`;
}
function routeLayerId(routeId: string) {
  return `route-line-${routeId}`;
}

export default function MapLibreMap({
  buses,
  routes,
  highlightedRouteIds,
  onBusClick,
}: {
  buses: MapBus[];
  routes: MapRouteLine[];
  highlightedRouteIds: Set<string>;
  onBusClick: (bus: MapBus) => void;
}) {
  const mapRef = useRef<maplibregl.Map | null>(null);
  const divRef = useRef<HTMLDivElement | null>(null);

  // IMPORTANT: this must be JS Map, not MapLibre Map
  const markersRef = useRef<Map<string, Marker>>(new globalThis.Map());

  const center = useMemo<LngLatLike>(() => [76.9558, 11.0168], []);

  useEffect(() => {
    if (!divRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: divRef.current,
style: {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: [
        "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm",
      type: "raster",
      source: "osm",
    },
  ],
} as any,
      center,
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    mapRef.current = map;

    return () => {
      // cleanup markers too
      for (const m of markersRef.current.values()) m.remove();
      markersRef.current.clear();

      map.remove();
      mapRef.current = null;
    };
  }, [center]);

  // Draw/update route polylines
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const ensureRoutes = () => {
      for (const r of routes) {
        const srcId = routeSourceId(r.routeId);
        const layerId = routeLayerId(r.routeId);

        const geojson = {
          type: "FeatureCollection" as const,
          features: [
            {
              type: "Feature" as const,
              properties: { routeId: r.routeId, name: r.name },
              geometry: { type: "LineString" as const, coordinates: r.coords },
            },
          ],
        };

        const src = map.getSource(srcId);
        if (!src) {
          map.addSource(srcId, { type: "geojson", data: geojson as any });
          map.addLayer({
            id: layerId,
            type: "line",
            source: srcId,
            paint: {
              "line-width": 4,
              "line-opacity": highlightedRouteIds.has(r.routeId) ? 0.9 : 0.25,
            },
          });
        } else {
          (src as any).setData(geojson);
          map.setPaintProperty(
            layerId,
            "line-opacity",
            highlightedRouteIds.has(r.routeId) ? 0.9 : 0.25
          );
        }
      }
    };

    if (!map.isStyleLoaded()) {
      map.once("load", ensureRoutes);
      return;
    }

    ensureRoutes();
  }, [routes, highlightedRouteIds]);

  // Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const activeIds = new Set(buses.map((b) => b.id));

    // remove stale markers
    for (const [id, m] of markersRef.current.entries()) {
      if (!activeIds.has(id)) {
        m.remove();
        markersRef.current.delete(id);
      }
    }

    // add/update markers
    for (const b of buses) {
      const isLow = b.rating < 3.5;

      let m = markersRef.current.get(b.id);
      if (!m) {
        const el = document.createElement("button");
        el.type = "button";
        el.className =
          "grid place-items-center rounded-full border border-white/30 shadow transition hover:scale-105";
        el.style.width = "22px";
        el.style.height = "22px";
        el.style.background = isLow
          ? "rgba(239,68,68,0.85)" // red
          : "rgba(34,197,94,0.85)"; // green

const driver = (b as any).driverName ? ` • Driver: ${(b as any).driverName}` : "";
el.title = `${b.id}${driver} • ${b.speed.toFixed(0)} km/h • ${b.occupancy} pax • ⭐ ${b.rating.toFixed(1)}`;
        el.addEventListener("click", () => onBusClick(b));

        m = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat([b.lng, b.lat])
          .addTo(map);

        markersRef.current.set(b.id, m);
      } else {
        m.setLngLat([b.lng, b.lat]);
        const el = m.getElement() as HTMLButtonElement;
        el.style.background = isLow
          ? "rgba(239,68,68,0.85)"
          : "rgba(34,197,94,0.85)";
const driver = (b as any).driverName ? ` • Driver: ${(b as any).driverName}` : "";
el.title = `${b.id}${driver} • ${b.speed.toFixed(0)} km/h • ${b.occupancy} pax • ⭐ ${b.rating.toFixed(1)}`;
      }
    }
  }, [buses, onBusClick]);

  return <div ref={divRef} className="h-full w-full rounded-2xl" />;
}
