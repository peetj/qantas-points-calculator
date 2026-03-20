'use client';

import airportsData from '@/data/airports-au.json';
import { economyPointsForRoute, type Airport } from '@/lib/qantas';
import { useMemo, useState } from 'react';

type AirportsFile = {
  airports: Airport[];
};

function formatAirportLabel(a: Airport) {
  const city = a.city ? ` — ${a.city}` : '';
  return `${a.iata} — ${a.name}${city}`;
}

export default function PointsCalculator({ defaultFromIata }: { defaultFromIata: string }) {
  const airports = (airportsData as unknown as AirportsFile).airports;

  const byIata = useMemo(() => {
    const m = new Map<string, Airport>();
    for (const a of airports) m.set(a.iata.toUpperCase(), a);
    return m;
  }, [airports]);

  const [from, setFrom] = useState(defaultFromIata);
  const [to, setTo] = useState('');
  const [tripType, setTripType] = useState<'oneway' | 'return'>('oneway');

  const fromAirport = byIata.get(from.trim().toUpperCase());
  const toAirport = byIata.get(to.trim().toUpperCase());

  const result = useMemo(() => {
    if (!fromAirport || !toAirport) return null;
    if (fromAirport.iata === toAirport.iata) return null;
    return economyPointsForRoute(fromAirport, toAirport);
  }, [fromAirport, toAirport]);

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">From (IATA)</label>
          <input
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            list="airports"
            placeholder="SYD"
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
          <div className="mt-1 text-xs text-neutral-500">Default: SYD</div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">To (IATA)</label>
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            list="airports"
            placeholder="e.g. BNK"
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
          <div className="mt-1 text-xs text-neutral-500">Type an IATA code (or choose from the list).</div>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium">Trip</label>
          <div className="flex gap-3 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="trip"
                checked={tripType === 'oneway'}
                onChange={() => setTripType('oneway')}
              />
              One-way
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="radio"
                name="trip"
                checked={tripType === 'return'}
                onChange={() => setTripType('return')}
              />
              Return
            </label>
          </div>
        </div>
      </div>

      <datalist id="airports">
        {airports.map((a) => (
          <option key={a.iata} value={a.iata} label={formatAirportLabel(a)} />
        ))}
      </datalist>

      <div className="mt-6 rounded-lg bg-neutral-50 p-4">
        {!fromAirport && (
          <div className="text-sm text-neutral-700">
            Unknown <strong>From</strong> airport code.
          </div>
        )}
        {fromAirport && (
          <div className="text-xs text-neutral-600">From: {formatAirportLabel(fromAirport)}</div>
        )}

        {!toAirport && to.trim().length > 0 && (
          <div className="mt-1 text-sm text-neutral-700">
            Unknown <strong>To</strong> airport code.
          </div>
        )}
        {toAirport && (
          <div className="mt-1 text-xs text-neutral-600">To: {formatAirportLabel(toAirport)}</div>
        )}

        {result && (
          <div className="mt-4 space-y-1">
            <div className="text-lg font-semibold">
              {tripType === 'oneway' ? result.oneWayPoints.toLocaleString() : result.returnPoints.toLocaleString()} points
            </div>
            <div className="text-xs text-neutral-600">
              One-way distance: {result.milesRounded.toLocaleString()} miles (raw {result.miles.toFixed(1)}). Zone {result.zone.zone}{' '}
              ({result.zone.minMiles}–{result.zone.maxMiles}).
            </div>
            <div className="text-xs text-neutral-600">
              Source table effective from {result.table.effectiveFrom}.
            </div>
          </div>
        )}

        {!result && fromAirport && toAirport && fromAirport.iata === toAirport.iata && (
          <div className="mt-2 text-sm text-neutral-700">Choose two different airports.</div>
        )}
      </div>
    </div>
  );
}
