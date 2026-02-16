"use client";

import { ROUTES, stopById, type RouteDef } from "../map/cbeData";

export type FleetBus = {
  id: string;
  routeId: string;
  routeName: string;
  routeType: string;

  lat: number;
  lng: number;

  speed: number; // km/h
  occupancy: number;
  capacity: number;

  rating: number; // 1..5
  driverName: string;

  // movement state on polyline
  seg: number;
  t: number;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// Haversine distance in meters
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

    const remainingOnSeg = (1 - t) * segLen;

    if (meters < remainingOnSeg) {
      t += meters / segLen;
      meters = 0;
    } else {
      meters -= remainingOnSeg;
      seg += 1;
      t = 0;
    }
  }

  if (coords.length < 2) return { seg: 0, t: 0, lat: 11.0168, lng: 76.9558 };

  if (seg >= coords.length - 1) {
    seg = 0;
    t = 0;
  }

  const a = coords[seg];
  const b = coords[seg + 1];

  const lng = a[0] + (b[0] - a[0]) * t;
  const lat = a[1] + (b[1] - a[1]) * t;

  return { seg, t, lat, lng };
}

// ---------------------
// Simple module store
// ---------------------
let started = false;
let buses: FleetBus[] = [];
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function pickDriver(i: number) {
  const first = ["Arun", "Karthik", "Suresh", "Vijay", "Mani", "Ravi", "Prakash", "Saravanan"];
  const last = ["K", "S", "M", "R", "P", "V", "N", "G"];
  return `${first[i % first.length]} ${last[i % last.length]}.`;
}

// Deterministic bottom 2% index selection (at least 1)
function makeLowIndexSet(count: number) {
  const lowCount = Math.max(1, Math.floor(count * 0.02));
  const set = new Set<number>();
  while (set.size < lowCount) set.add(Math.floor(Math.random() * count));
  return set;
}

export function startFleetSimOnce() {
  if (started) return;
  started = true;

  const count = 60; // more buses for government view
  const lowIds = makeLowIndexSet(count);

  const routeCoordsMap = new Map<string, [number, number][]>();
  for (const r of ROUTES) routeCoordsMap.set(r.id, routeCoords(r));

  buses = Array.from({ length: count }).map((_, i) => {
    const route = ROUTES[i % ROUTES.length];
    const coords = routeCoordsMap.get(route.id)!;

    const isLow = lowIds.has(i);
    const rating = isLow
      ? clamp(2.3 + Math.random() * 1.1, 1, 3.4)
      : clamp(3.6 + Math.random() * 1.4, 3.6, 5);

    const capacity = i % 3 === 0 ? 45 : 55;
    const startSeg = Math.floor(Math.random() * Math.max(1, coords.length - 1));
    const startT = Math.random();

    const a = coords[startSeg] ?? [76.9558, 11.0168];
    const b = coords[startSeg + 1] ?? a;

    const lng = a[0] + (b[0] - a[0]) * startT;
    const lat = a[1] + (b[1] - a[1]) * startT;

    return {
      id: `TN-${String(i + 1).padStart(3, "0")}`,
      routeId: route.id,
      routeName: route.name,
      routeType: route.type,
      lat,
      lng,
      speed: 15 + Math.random() * 18, // 15..33
      occupancy: Math.round(10 + Math.random() * (capacity - 10)),
      capacity,
      rating,
      driverName: pickDriver(i),
      seg: startSeg,
      t: startT,
    };
  });

  // tick
  const tickMs = 2500;
  setInterval(() => {
    buses = buses.map((b) => {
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
    });

    emit();
  }, tickMs);
}

export function subscribeFleet(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getFleetSnapshot() {
  return buses;
}

// Bottom 2% by rating (at least 1)
export function getServiceCandidates(snapshot: FleetBus[]) {
  const n = snapshot.length;
  const k = Math.max(1, Math.floor(n * 0.02));
  const sorted = [...snapshot].sort((a, b) => a.rating - b.rating);
  return sorted.slice(0, k);
}
