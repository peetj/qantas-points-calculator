import PointsCalculator from '@/components/PointsCalculator';

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Qantas Points Trip Calculator (AU · Economy)</h1>
        <p className="text-sm text-neutral-600">
          Estimate the Qantas Points required for an <strong>Economy Classic Flight Reward</strong> based on Qantas’ published
          distance (miles) zones.
        </p>
      </div>

      <div className="mt-6">
        <PointsCalculator defaultFromIata="SYD" />
      </div>

      <div className="mt-10 space-y-2 text-xs text-neutral-600">
        <p>
          Notes: This shows points only (excludes taxes/fees/carrier charges) and does not check reward-seat availability.
          Zone selection uses great-circle distance and rounds to the nearest mile.
        </p>
      </div>
    </main>
  );
}
