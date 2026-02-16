"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import MapLibreMap, {
  type MapBus,
  type MapRouteLine,
} from "../../../components/map/MapLibreMap";
import {
  ROUTES,
  STOPS,
  stopById,
  type StopId,
  type RouteDef,
} from "../../../components/map/cbeData";

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// Haversine distance (meters)
function distM(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(s));
}

function routeCoords(route: RouteDef): [number, number][] {
  return route.stops.map((sid) => {
    const s = stopById(sid);
    return [s.lng, s.lat];
  });
}

// Move along polyline by meters (loops at end for demo)
function stepAlong(
  coords: [number, number][],
  state: { seg: number; t: number },
  meters: number
) {
  let seg = state.seg;
  let t = state.t;

  while (meters > 0 && coords.length >= 2) {
    if (seg >= coords.length - 1) {
      seg = 0;
      t = 0;
    }

    const a = { lng: coords[seg][0], lat: coords[seg][1] };
    const b = { lng: coords[seg + 1][0], lat: coords[seg + 1][1] };
    const segLen = distM(a, b);

    if (segLen < 0.5) {
      seg += 1;
      t = 0;
      continue;
    }

    const remaining = (1 - t) * segLen;

    if (meters < remaining) {
      t += meters / segLen;
      meters = 0;
    } else {
      meters -= remaining;
      seg += 1;
      t = 0;
    }
  }

  if (coords.length < 2) return { seg: 0, t: 0, lat: 11.0168, lng: 76.9558 };

  if (seg >= coords.length - 1) {
    seg = 0;
    t = 0;
  }

  const p0 = coords[seg];
  const p1 = coords[seg + 1];

  const lng = p0[0] + (p1[0] - p0[0]) * t;
  const lat = p0[1] + (p1[1] - p0[1]) * t;

  return { seg, t, lat, lng };
}

type SimBus = MapBus & {
  capacity: number;
  routeName: string;
  routeType: string;
  seg: number;
  t: number;
};

export default function PublicMapPage() {
  const router = useRouter();

  const stopOptions = useMemo(
    () => STOPS.map((s) => ({ id: s.id, name: s.name })),
    []
  );

  const [fromStop, setFromStop] = useState<StopId>("GANDHIPURAM");
  const [toStop, setToStop] = useState<StopId>("UKKADAM");

  // Routes containing fromStop before toStop (direction matters)
  const matchingRoutes = useMemo(() => {
    return ROUTES.filter((r) => {
      const i = r.stops.indexOf(fromStop);
      const j = r.stops.indexOf(toStop);
      return i !== -1 && j !== -1 && i < j;
    });
  }, [fromStop, toStop]);

  const highlightedRouteIds = useMemo(
    () => new Set(matchingRoutes.map((r) => r.id)),
    [matchingRoutes]
  );

  // All route polylines (always drawn)
  const routeLines: MapRouteLine[] = useMemo(() => {
    return ROUTES.map((r) => ({
      routeId: r.id,
      name: `${r.name} • ${r.type}`,
      coords: routeCoords(r),
    }));
  }, []);

  const routeCoordsMap = useMemo(() => {
    const m = new Map<string, [number, number][]>();
    for (const r of ROUTES) m.set(r.id, routeCoords(r));
    return m;
  }, []);

  const [buses, setBuses] = useState<SimBus[]>([]);

  // ✅ Seed fleet: 4 buses per route (guarantees at least 4 buses for any matching route)
  useEffect(() => {
    const busesPerRoute = 4;
    const count = ROUTES.length * busesPerRoute;

    // deterministic bottom 2% (at least 1 bus)
    const lowCount = Math.max(1, Math.floor(count * 0.02));
    const lowIds = new Set<number>();
    while (lowIds.size < lowCount) lowIds.add(Math.floor(Math.random() * count));

    let idx = 0;

    const seeded: SimBus[] = ROUTES.flatMap((route) => {
      const coords = routeCoordsMap.get(route.id) ?? [];

      return Array.from({ length: busesPerRoute }).map((_, k) => {
        const i = idx++;
        const isLow = lowIds.has(i);
        const rating = isLow
          ? clamp(2.3 + Math.random() * 1.1, 1, 3.4)
          : clamp(3.6 + Math.random() * 1.4, 3.6, 5);

        const capacity = (i + k) % 3 === 0 ? 45 : 55;

        const startSeg = Math.floor(Math.random() * Math.max(1, coords.length - 1));
        const startT = Math.random();

        const a = coords[startSeg] ?? [76.9558, 11.0168];
        const b = coords[startSeg + 1] ?? a;

        const lng = a[0] + (b[0] - a[0]) * startT;
        const lat = a[1] + (b[1] - a[1]) * startT;

        return {
          id: `BUS-${i + 1}`,
          routeId: route.id,
          routeName: route.name,
          routeType: route.type,
          lat,
          lng,
          speed: 15 + Math.random() * 18, // 15..33 km/h
          occupancy: Math.round(10 + Math.random() * (capacity - 10)),
          capacity,
          rating,
          seg: startSeg,
          t: startT,
        };
      });
    });

    setBuses(seeded);
  }, [routeCoordsMap]);

  // Move buses along their route polyline (slower)
  useEffect(() => {
    const tickMs = 2500;

    const timer = setInterval(() => {
      setBuses((prev) =>
        prev.map((b) => {
          const coords = routeCoordsMap.get(b.routeId);
          if (!coords || coords.length < 2) return b;

          const metersPerSec = (b.speed * 1000) / 3600;
          const metersThisTick = metersPerSec * (tickMs / 1000);

          const moved = stepAlong(coords, { seg: b.seg, t: b.t }, metersThisTick);

          const nextSpeed = clamp(b.speed + (Math.random() - 0.5) * 2.5, 10, 40);
          const nextOcc = clamp(b.occupancy + (Math.random() - 0.5) * 3, 0, b.capacity);

          return {
            ...b,
            lat: moved.lat,
            lng: moved.lng,
            seg: moved.seg,
            t: moved.t,
            speed: nextSpeed,
            occupancy: nextOcc,
          };
        })
      );
    }, tickMs);

    return () => clearInterval(timer);
  }, [routeCoordsMap]);

  // Filter buses by matching routes; if no match, show all
  const visibleBuses = useMemo(() => {
    if (matchingRoutes.length === 0) return buses;
    const allowed = new Set(matchingRoutes.map((r) => r.id));
    return buses.filter((b) => allowed.has(b.routeId));
  }, [buses, matchingRoutes]);

  const mapBuses: MapBus[] = useMemo(
    () =>
      visibleBuses.map((b) => ({
        id: b.id,
        lat: b.lat,
        lng: b.lng,
        speed: b.speed,
        occupancy: Math.round(b.occupancy),
        rating: b.rating,
        routeId: b.routeId,
      })),
    [visibleBuses]
  );

  const lowRatedCount = useMemo(
    () => buses.filter((b) => b.rating < 3.5).length,
    [buses]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xl font-semibold">Live Map • Coimbatore (Routes A–T)</div>
          <div className="text-sm text-zinc-400">
            Buses move along route polylines. Filter by From → To. Click a bus to book.
          </div>
        </div>

        <div className="flex gap-2 text-xs">
          <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-zinc-300">
            Active: <span className="text-white font-semibold">{buses.length}</span>
          </span>
          <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-zinc-300">
            Low-rated: <span className="text-white font-semibold">{lowRatedCount}</span>
          </span>
        </div>
      </div>

      {/* From/To Filter */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="grid gap-3 md:grid-cols-3 md:items-end">
          <div className="space-y-1">
            <label className="text-xs text-zinc-400">From</label>
            <select
              className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none"
              value={fromStop}
              onChange={(e) => setFromStop(e.target.value as StopId)}
            >
              {stopOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-zinc-400">To</label>
            <select
              className="w-full rounded-xl border border-white/10 bg-zinc-950/40 px-3 py-2 text-sm text-white outline-none"
              value={toStop}
              onChange={(e) => setToStop(e.target.value as StopId)}
            >
              {stopOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="text-sm text-zinc-300">
            Matching routes:{" "}
            <span className="text-white font-semibold">
              {matchingRoutes.length === 0
                ? "None (showing all)"
                : matchingRoutes.map((r) => r.id).join(", ")}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* MAP */}
        <div className="h-[520px] w-full overflow-hidden rounded-2xl border border-white/10 bg-black/30">
          <MapLibreMap
            buses={mapBuses}
            routes={routeLines}
            highlightedRouteIds={highlightedRouteIds}
            onBusClick={(bus) =>
              router.push(`/public/booking/${encodeURIComponent(bus.id)}`)
            }
          />
        </div>

        {/* LIST */}
        <div className="space-y-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold">Buses (filtered)</div>
            <div className="text-xs text-zinc-400">
              Green = rating ≥ 3.5, Red = rating &lt; 3.5 (bottom 2% rule)
            </div>
          </div>

          <div className="max-h-[470px] space-y-2 overflow-auto pr-1">
            {visibleBuses.map((b) => {
              const isLow = b.rating < 3.5;

              return (
                <button
                  key={b.id}
                  onClick={() =>
                    router.push(`/public/booking/${encodeURIComponent(b.id)}`)
                  }
                  className="w-full text-left rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">
                        {b.id} • {b.routeName} ({b.routeId})
                      </div>
                      <div className="mt-1 text-xs text-zinc-400">{b.routeType}</div>

                      <div className="mt-2 text-xs text-zinc-300">
                        Speed:{" "}
                        <span className="text-white">{b.speed.toFixed(0)} km/h</span>{" "}
                        • Occupancy:{" "}
                        <span className="text-white">
                          {Math.round(b.occupancy)}/{b.capacity}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div
                        className={
                          "inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold border " +
                          (isLow
                            ? "bg-red-500/15 text-red-200 border-red-500/20"
                            : "bg-emerald-500/15 text-emerald-200 border-emerald-500/20")
                        }
                      >
                        ⭐ {b.rating.toFixed(1)}
                      </div>
                      <div className="mt-2 text-xs text-zinc-500">Tap to book</div>
                    </div>
                  </div>
                </button>
              );
            })}

            {visibleBuses.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
                No buses for this selection (demo data).
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
