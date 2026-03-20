import fs from 'node:fs/promises';
import path from 'node:path';
import Papa from 'papaparse';

/**
 * Generates a compact AU airports dataset for the app.
 * Source: OurAirports airports.csv
 * https://ourairports.com/data/
 */

const AIRPORTS_CSV_URL = 'https://ourairports.com/data/airports.csv';

type AirportRow = {
  ident: string;
  type: string;
  name: string;
  latitude_deg: string;
  longitude_deg: string;
  iso_country: string;
  iata_code: string;
  scheduled_service: string;
  municipality: string;
};

type Airport = {
  iata: string;
  name: string;
  city?: string;
  lat: number;
  lon: number;
};

async function main() {
  const res = await fetch(AIRPORTS_CSV_URL);
  if (!res.ok) throw new Error(`Failed to download airports.csv: ${res.status} ${res.statusText}`);
  const csv = await res.text();

  const parsed = Papa.parse<AirportRow>(csv, {
    header: true,
    skipEmptyLines: true,
  });

  if (parsed.errors?.length) {
    throw new Error(`CSV parse errors: ${parsed.errors.slice(0, 3).map((e) => e.message).join('; ')}`);
  }

  const airports: Airport[] = (parsed.data || [])
    .filter((r) => r && r.iso_country === 'AU')
    .filter((r) => (r.iata_code || '').trim().length === 3)
    // Keep only airport-like facilities
    .filter((r) => ['large_airport', 'medium_airport', 'small_airport'].includes((r.type || '').trim()))
    // Scheduled service is useful for relevance, but it can be blank for some regional airports.
    // We'll include both yes/blank, but drop explicit "no" if present.
    .filter((r) => (r.scheduled_service || '').trim().toLowerCase() !== 'no')
    .map((r) => ({
      iata: r.iata_code.trim().toUpperCase(),
      name: r.name?.trim() || r.iata_code.trim().toUpperCase(),
      city: r.municipality?.trim() || undefined,
      lat: Number(r.latitude_deg),
      lon: Number(r.longitude_deg),
    }))
    .filter((a) => Number.isFinite(a.lat) && Number.isFinite(a.lon));

  airports.sort((a, b) => a.iata.localeCompare(b.iata));

  const outPath = path.join(process.cwd(), 'src', 'data', 'airports-au.json');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify({
    source: AIRPORTS_CSV_URL,
    generatedAt: new Date().toISOString(),
    count: airports.length,
    airports,
  }, null, 2) + '\n');

  console.log(`Wrote ${airports.length} airports to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
