"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import MapLibreMap, { type MapBus, type MapRouteLine } from "../../../components/map/MapLibreMap";
import { ROUTES, stopById } from "../../../components/map/cbeData";
import {
  startFleetSimOnce,
  subscribeFleet,
  getFleetSnapshot,
  getServiceCandidates,
  type FleetBus,
} from "../../../components/fleet/fleetSim";

function routeCoords(routeId: string): [number, number][] {
  const r = ROUTES.find((x) => x.id === routeId);
  if (!r) return [];
  return r.stops.map((sid) => {
    const s = stopById(sid);
    return [s.lng, s.lat];
  });
}

export default function GovDashboardPage() {
  useEffect(() => {
    startFleetSimOnce();
  }, []);

  const fleet = useSyncExternalStore(subscribeFleet, getFleetSnapshot, getFleetSnapshot);

  const service = useMemo(() => getServiceCandidates(fleet), [fleet]);
  const serviceIdSet = useMemo(() => new Set(service.map((b) => b.id)), [service]);

  const routeLines: MapRouteLine[] = useMemo(() => {
    return ROUTES.map((r) => ({
      routeId: r.id,
      name: `${r.name} • ${r.type}`,
      coords: routeCoords(r.id),
    }));
  }, []);

  // highlight routes that have service candidates
  const highlightedRouteIds = useMemo(() => {
    const s = new Set<string>();
    for (const b of service) s.add(b.routeId);
    return s;
  }, [service]);

  const mapBuses: MapBus[] = useMemo(() => {
    return fleet.map((b) => ({
      id: b.id,
      lat: b.lat,
      lng: b.lng,
      speed: b.speed,
      occupancy: Math.round(b.occupancy),
      rating: b.rating,
      routeId: b.routeId,
      driverName: b.driverName as any, // used for marker hover title
    })) as any;
  }, [fleet]);

  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);

  const selectedBus: FleetBus | null = useMemo(() => {
    if (!selectedBusId) return null;
    return fleet.find((b) => b.id === selectedBusId) ?? null;
  }, [fleet, selectedBusId]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xl font-semibold">Government Fleet Dashboard</div>
          <div className="text-sm text-zinc-400">
            Click a bus to open details. Hover marker to see driver.
          </div>
        </div>

        <div className="flex gap-2 text-xs">
          <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-zinc-300">
            Fleet: <span className="text-white font-semibold">{fleet.length}</span>
          </span>
          <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1 text-zinc-300">
            Service: <span className="text-white font-semibold">{service.length}</span>
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* MAP */}
        <div className="h-[560px] w-full overflow-hidden rounded-2xl border border-white/10 bg-black/30">
          <MapLibreMap
            buses={mapBuses}
            routes={routeLines}
            highlightedRouteIds={highlightedRouteIds}
            onBusClick={(bus) => setSelectedBusId(bus.id)}
          />
        </div>

        {/* RIGHT PANEL */}
        <div className="space-y-3">
          {/* Selected bus details */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Bus Details</div>
              {selectedBusId && (
                <button
                  className="text-xs text-zinc-300 hover:text-white underline underline-offset-4"
                  onClick={() => setSelectedBusId(null)}
                >
                  Clear
                </button>
              )}
            </div>

            {!selectedBus ? (
              <div className="mt-2 text-sm text-zinc-400">
                Click any bus marker to view details here.
              </div>
            ) : (
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">
                      {selectedBus.id} • Route {selectedBus.routeId} • {selectedBus.routeName}
                    </div>
                    <div className="text-xs text-zinc-400">{selectedBus.routeType}</div>
                  </div>

                  <div
                    className={
                      "shrink-0 inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold border " +
                      (selectedBus.rating < 3.5
                        ? "bg-red-500/15 text-red-200 border-red-500/20"
                        : "bg-emerald-500/15 text-emerald-200 border-emerald-500/20")
                    }
                  >
                    ⭐ {selectedBus.rating.toFixed(1)}
                  </div>
                </div>

                <div className="text-xs text-zinc-300">
                  Driver: <span className="text-white">{selectedBus.driverName}</span>
                </div>
                <div className="text-xs text-zinc-300">
                  Speed: <span className="text-white">{selectedBus.speed.toFixed(0)} km/h</span> • Occupancy:{" "}
                  <span className="text-white">
                    {Math.round(selectedBus.occupancy)}/{selectedBus.capacity}
                  </span>
                </div>
                <div className="text-xs text-zinc-500">
                  Lat/Lng: {selectedBus.lat.toFixed(5)}, {selectedBus.lng.toFixed(5)}
                </div>

                {serviceIdSet.has(selectedBus.id) && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-200">
                    This bus is in the bottom 2% rating and should be moved to service.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Service candidates list */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-sm font-semibold">Auto Service Flag (Bottom 2%)</div>
            <div className="text-xs text-zinc-400">
              Click an item to jump it into details panel.
            </div>
          </div>

          <div className="max-h-[360px] space-y-2 overflow-auto pr-1">
            {service.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBusId(b.id)}
                className="w-full text-left rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{b.id} • Route {b.routeId}</div>
                    <div className="mt-1 text-xs text-zinc-400">{b.driverName}</div>
                  </div>
                  <div className="shrink-0 inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold bg-red-500/15 text-red-200 border border-red-500/20">
                    ⭐ {b.rating.toFixed(1)}
                  </div>
                </div>
              </button>
            ))}

            {service.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
                No service candidates right now.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
