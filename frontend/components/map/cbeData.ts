export type StopId =
  | "GANDHIPURAM"
  | "RSPURAM"
  | "TOWNHALL"
  | "UKKADAM"
  | "LAKSHMI_MILLS"
  | "HOPES"
  | "KMCH"
  | "SINGANALLUR"
  | "PEELAMEDU"
  | "KALAPATTI"
  | "SARAVANAMPATTI"
  | "THUDIYALUR"
  | "PERIYANAICKENPALAYAM"
  | "RAILWAY"
  | "VADAVALLI"
  | "OMNI"
  | "BHARATHIYAR"
  | "SUNDARAPURAM"
  | "PODANUR"
  | "KURICHI";

export type Stop = {
  id: StopId;
  name: string;
  lat: number;
  lng: number;
};

export type RouteDef = {
  id: string; // "A".."T"
  name: string; // "Route A"
  type: string; // route type label
  stops: StopId[]; // ordered
};

export const STOPS: Stop[] = [
  // NOTE: Approx coords near Coimbatore for demo.
  // Replace with real coordinates later (dataset / geocoding).
  { id: "GANDHIPURAM", name: "Gandhipuram Bus Stand", lat: 11.0176, lng: 76.9674 },
  { id: "RSPURAM", name: "RS Puram", lat: 11.0077, lng: 76.9489 },
  { id: "TOWNHALL", name: "Town Hall", lat: 10.9951, lng: 76.9608 },
  { id: "UKKADAM", name: "Ukkadam Bus Stand", lat: 10.9912, lng: 76.9613 },
  { id: "LAKSHMI_MILLS", name: "Lakshmi Mills", lat: 11.0070, lng: 76.9738 },
  { id: "HOPES", name: "Hopes College", lat: 11.0272, lng: 77.0021 },
  { id: "KMCH", name: "KMCH", lat: 11.0402, lng: 77.0362 },
  { id: "SINGANALLUR", name: "Singanallur Bus Stand", lat: 11.0014, lng: 77.0292 },
  { id: "PEELAMEDU", name: "Peelamedu", lat: 11.0351, lng: 77.0186 },
  { id: "KALAPATTI", name: "Kalapatti", lat: 11.0776, lng: 77.0552 },
  { id: "SARAVANAMPATTI", name: "Saravanampatti", lat: 11.0798, lng: 77.0017 },
  { id: "THUDIYALUR", name: "Thudiyalur", lat: 11.0819, lng: 76.9366 },
  { id: "PERIYANAICKENPALAYAM", name: "Periyanaickenpalayam", lat: 11.1512, lng: 76.9389 },
  { id: "RAILWAY", name: "Railway Station", lat: 10.9994, lng: 76.9629 },
  { id: "VADAVALLI", name: "Vadavalli", lat: 11.0227, lng: 76.8866 },
  { id: "OMNI", name: "Omni Bus Stand", lat: 11.0420, lng: 76.9990 },
  { id: "BHARATHIYAR", name: "Bharathiyar University", lat: 11.0310, lng: 76.8750 },
  { id: "SUNDARAPURAM", name: "Sundarapuram", lat: 10.9688, lng: 76.9887 },
  { id: "PODANUR", name: "Podanur", lat: 10.9536, lng: 76.9996 },
  { id: "KURICHI", name: "Kurichi", lat: 10.9629, lng: 76.9749 },
];

export const ROUTES: RouteDef[] = [
  { id: "A", name: "Route A", type: "Central City Loop", stops: ["GANDHIPURAM","RSPURAM","TOWNHALL","UKKADAM"] },
  { id: "B", name: "Route B", type: "Avinashi Road Corridor", stops: ["GANDHIPURAM","LAKSHMI_MILLS","HOPES","KMCH"] },
  { id: "C", name: "Route C", type: "South City Route", stops: ["UKKADAM","SUNDARAPURAM","PODANUR","KURICHI"] },
  { id: "D", name: "Route D", type: "IT Corridor Route", stops: ["SINGANALLUR","PEELAMEDU","KALAPATTI","SARAVANAMPATTI"] },
  { id: "E", name: "Route E", type: "North Connector", stops: ["THUDIYALUR","PERIYANAICKENPALAYAM","GANDHIPURAM","RSPURAM"] },
  { id: "F", name: "Route F", type: "West Residential Route", stops: ["RAILWAY","TOWNHALL","RSPURAM","VADAVALLI"] },
  { id: "G", name: "Route G", type: "Intercity Link Route", stops: ["OMNI","GANDHIPURAM","LAKSHMI_MILLS","HOPES"] },
  { id: "H", name: "Route H", type: "University Route", stops: ["BHARATHIYAR","THUDIYALUR","PERIYANAICKENPALAYAM","GANDHIPURAM"] },
  { id: "I", name: "Route I", type: "Transit Connector", stops: ["SINGANALLUR","RAILWAY","TOWNHALL","UKKADAM"] },
  { id: "J", name: "Route J", type: "Medical & IT Route", stops: ["PEELAMEDU","LAKSHMI_MILLS","HOPES","KMCH"] },
  { id: "K", name: "Route K", type: "East IT Loop", stops: ["SARAVANAMPATTI","KALAPATTI","PEELAMEDU","SINGANALLUR"] },
  { id: "L", name: "Route L", type: "South Urban Loop", stops: ["PODANUR","KURICHI","SUNDARAPURAM","UKKADAM"] },
  { id: "M", name: "Route M", type: "West City Corridor", stops: ["VADAVALLI","RSPURAM","TOWNHALL","RAILWAY"] },
  { id: "N", name: "Route N", type: "Medical Main Line", stops: ["KMCH","HOPES","LAKSHMI_MILLS","GANDHIPURAM"] },
  { id: "O", name: "Route O", type: "North City Route", stops: ["PERIYANAICKENPALAYAM","THUDIYALUR","GANDHIPURAM","OMNI"] },
  { id: "P", name: "Route P", type: "South Transit Line", stops: ["KURICHI","PODANUR","UKKADAM","TOWNHALL"] },
  { id: "Q", name: "Route Q", type: "IT–Medical Link", stops: ["KALAPATTI","SARAVANAMPATTI","PEELAMEDU","HOPES"] },
  { id: "R", name: "Route R", type: "Core Connector", stops: ["SUNDARAPURAM","UKKADAM","TOWNHALL","RSPURAM"] },
  { id: "S", name: "Route S", type: "East Transit Line", stops: ["RAILWAY","SINGANALLUR","PEELAMEDU","LAKSHMI_MILLS"] },
  { id: "T", name: "Route T", type: "West Extended Route", stops: ["GANDHIPURAM","RSPURAM","VADAVALLI","BHARATHIYAR"] },
];

export function stopById(id: StopId) {
  const s = STOPS.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown stop: ${id}`);
  return s;
}
