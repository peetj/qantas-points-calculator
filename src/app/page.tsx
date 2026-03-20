import PointsCalculator from '@/components/PointsCalculator';

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <header className="card overflow-hidden">
        <div className="brand-gradient px-5 py-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs/5 opacity-90">AU Domestic · Economy</div>
              <h1 className="text-xl font-semibold tracking-tight">Points Trip Calculator</h1>
            </div>
            <div className="pill border-white/20 bg-white/10 text-white">
              <span className="h-2 w-2 rounded-full bg-white" />
              Classic Reward zones
            </div>
          </div>
        </div>
        <div className="px-5 py-4 text-sm">
          <p className="text-muted">
            Calculates the Qantas Points required for an <strong>Economy Classic Flight Reward</strong> using Qantas’ published
            distance (miles) zones.
          </p>
        </div>
      </header>

      <div className="mt-6">
        <PointsCalculator defaultFromIata="SYD" />
      </div>

      <footer className="mt-8 card p-4 text-xs">
        <div className="space-y-2 text-muted">
          <p>
            Disclaimer: This is an independent tool and is not affiliated with or endorsed by Qantas. No logos or official
            branding are used.
          </p>
          <p>
            Notes: Points shown exclude taxes/fees/carrier charges and this app does not check reward-seat availability.
            Zone selection uses great-circle distance and rounds to the nearest mile.
          </p>
        </div>
      </footer>
    </main>
  );
}
