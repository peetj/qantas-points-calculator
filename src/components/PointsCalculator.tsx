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

  const primaryPoints = result ? (tripType === 'oneway' ? result.oneWayPoints : result.returnPoints) : null;

  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="pill">
          <span className="text-muted">From</span>
          <span className="font-semibold">{from.trim().toUpperCase() || '—'}</span>
          <span className="text-muted">→</span>
          <span className="font-semibold">{to.trim().toUpperCase() || '—'}</span>
        </div>
        <div className="pill">
          <span className="text-muted">Trip</span>
          <span className="font-semibold">{tripType === 'oneway' ? 'One-way' : 'Return'}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">From (IATA)</label>
          <input value={from} onChange={(e) => setFrom(e.target.value)} list="airports" placeholder="SYD" className="input" />
          <div className="mt-1 text-xs text-muted">Default: SYD</div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">To (IATA)</label>
          <input value={to} onChange={(e) => setTo(e.target.value)} list="airports" placeholder="e.g. BNK" className="input" />
          <div className="mt-1 text-xs text-muted">Type an IATA code (or choose from the list).</div>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium">Trip</label>
          <div className="flex gap-3 text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="radio" name="trip" checked={tripType === 'oneway'} onChange={() => setTripType('oneway')} />
              One-way
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="radio" name="trip" checked={tripType === 'return'} onChange={() => setTripType('return')} />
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

      <div className="mt-6 rounded-xl border border-[var(--border)] bg-[color:var(--surface-2)] p-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-muted">Points required</div>
            <div className="text-3xl font-semibold tracking-tight">
              {primaryPoints !== null ? primaryPoints.toLocaleString() : '—'}
              <span className="ml-2 text-base font-semibold text-muted">pts</span>
            </div>
          </div>

          {result && (
            <div className="pill">
              <span className="text-muted">Zone</span>
              <span className="font-semibold">{result.zone.zone}</span>
              <span className="text-muted">·</span>
              <span className="text-muted">{result.milesRounded.toLocaleString()} mi</span>
            </div>
          )}
        </div>

        <div className="mt-3 space-y-1 text-xs text-muted">
          {!fromAirport && <div>Unknown <strong>From</strong> airport code.</div>}
          {fromAirport && <div>From: {formatAirportLabel(fromAirport)}</div>}
          {!toAirport && to.trim().length > 0 && (
            <div>Unknown <strong>To</strong> airport code.</div>
          )}
          {toAirport && <div>To: {formatAirportLabel(toAirport)}</div>}

          {result && (
            <>
              <div>
                One-way distance: {result.milesRounded.toLocaleString()} miles (raw {result.miles.toFixed(1)}). Zone {result.zone.zone} ({result.zone.minMiles}–
                {result.zone.maxMiles}).
              </div>
              <div>Source table effective from {result.table.effectiveFrom}.</div>
            </>
          )}

          {!result && fromAirport && toAirport && fromAirport.iata === toAirport.iata && <div>Choose two different airports.</div>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={() => setTo('BNK')}>
          Try: BNK
        </button>
        <button type="button" className="btn" onClick={() => setTo('MEL')}>
          Try: MEL
        </button>
        <button type="button" className="btn btn-primary" onClick={() => setTo('')}>
          Clear destination
        </button>
      </div>
    </div>
  );
}
