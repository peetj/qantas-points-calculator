import rewardTable from '@/data/qantas-classic-flight-reward-table.json';

export type Airport = {
  iata: string;
  name: string;
  city?: string;
  lat: number;
  lon: number;
};

export type Zone = {
  zone: number;
  minMiles: number;
  maxMiles: number;
  economyPoints: number;
};

export const QANTAS_CLASSIC_TABLE = rewardTable as {
  source: string;
  effectiveFrom: string;
  zones: Zone[];
};

export function haversineMiles(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R_KM = 6371.0088;

  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.asin(Math.min(1, Math.sqrt(h)));

  const km = R_KM * c;
  return km * 0.621371; // miles
}

/**
 * Qantas tables are defined in whole miles, but Qantas doesn't publicly specify the exact rounding.
 * We round to the nearest mile before zoning to reduce bias.
 */
export function roundMilesForZoning(miles: number) {
  return Math.round(miles);
}

export function zoneForOneWayMiles(oneWayMilesRounded: number): Zone {
  const z = QANTAS_CLASSIC_TABLE.zones.find(
    (zone) => oneWayMilesRounded >= zone.minMiles && oneWayMilesRounded <= zone.maxMiles,
  );
  if (!z) {
    // For AU domestic this should never happen, but keep it safe.
    const max = QANTAS_CLASSIC_TABLE.zones[QANTAS_CLASSIC_TABLE.zones.length - 1];
    if (oneWayMilesRounded > max.maxMiles) return max;
    return QANTAS_CLASSIC_TABLE.zones[0];
  }
  return z;
}

export function economyPointsForRoute(from: Airport, to: Airport) {
  const miles = haversineMiles(from, to);
  const milesRounded = roundMilesForZoning(miles);
  const zone = zoneForOneWayMiles(milesRounded);
  return {
    miles,
    milesRounded,
    zone,
    oneWayPoints: zone.economyPoints,
    returnPoints: zone.economyPoints * 2,
    table: QANTAS_CLASSIC_TABLE,
  };
}
