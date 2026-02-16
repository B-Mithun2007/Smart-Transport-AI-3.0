"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  startFleetSimOnce,
  subscribeFleet,
  getFleetSnapshot,
  getServiceCandidates,
  type FleetBus,
} from "../../../components/fleet/fleetSim";

export default function GovServicePage() {
  useEffect(() => {
    startFleetSimOnce();
  }, []);

  const fleet = useSyncExternalStore(subscribeFleet, getFleetSnapshot, getFleetSnapshot);
  const candidates = useMemo(() => getServiceCandidates(fleet), [fleet]);

  // local demo state: mark serviced
  const [serviced, setServiced] = useState<Record<string, boolean>>({});

  function toggleServiced(bus: FleetBus) {
    setServiced((prev) => ({ ...prev, [bus.id]: !prev[bus.id] }));
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="text-xl font-semibold">Service Queue</div>
        <div className="text-sm text-zinc-400">
          Auto-generated from bottom 2% rating. (Demo: toggle “Serviced”.)
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-zinc-300">
        Fleet size: <span className="text-white font-semibold">{fleet.length}</span> •
        Service candidates: <span className="text-white font-semibold">{candidates.length}</span>
      </div>

      <div className="space-y-2">
        {candidates.map((b) => {
          const done = !!serviced[b.id];

          return (
            <div
              key={b.id}
              className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">
                  {b.id} • Route {b.routeId} • {b.routeName}
                </div>
                <div className="mt-1 text-xs text-zinc-400">{b.routeType}</div>

                <div className="mt-2 text-xs text-zinc-300">
                  Driver: <span className="text-white">{b.driverName}</span>
                </div>

                <div className="mt-2 text-xs text-zinc-300">
                  Speed: <span className="text-white">{b.speed.toFixed(0)} km/h</span> •
                  Occupancy: <span className="text-white">{Math.round(b.occupancy)}/{b.capacity}</span>
                </div>
              </div>

              <div className="shrink-0 text-right space-y-2">
                <div className="inline-flex items-center rounded-xl px-3 py-1 text-xs font-semibold bg-red-500/15 text-red-200 border border-red-500/20">
                  ⭐ {b.rating.toFixed(1)}
                </div>

                <button
                  onClick={() => toggleServiced(b)}
                  className={
                    "w-full rounded-xl px-3 py-2 text-xs font-semibold border transition " +
                    (done
                      ? "bg-emerald-500/15 text-emerald-200 border-emerald-500/20 hover:bg-emerald-500/20"
                      : "bg-white/10 text-white border-white/10 hover:bg-white/15")
                  }
                >
                  {done ? "Serviced ✓" : "Mark as serviced"}
                </button>
              </div>
            </div>
          );
        })}

        {candidates.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
            No buses flagged for service right now.
          </div>
        )}
      </div>
    </div>
  );
}
