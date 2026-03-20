# Qantas Points Trip Calculator (AU · Economy)

A small web app to estimate **Qantas Classic Flight Reward** points required for an **Economy** trip within Australia.

It calculates great-circle distance (miles) between airports, maps it to the published Qantas Classic Flight Reward zones,
then returns the points required (excluding taxes/fees/carrier charges).

## Data sources

- Airports: OurAirports `airports.csv` (AU only)
  - https://ourairports.com/data/
- Qantas Classic Flight Reward table (effective for bookings from 5 Aug 2025)
  - https://www.qantas.com/au/en/frequent-flyer/use-points/classic-flight-rewards/tables.html

## Development

```bash
pnpm install
pnpm gen:airports
pnpm dev
```

Then open http://localhost:3000

## Notes / disclaimers

- Points shown are for **Economy Classic Flight Rewards** only.
- Taxes, fees and carrier charges are payable in addition to the points.
- The app does not check Classic Reward availability for specific dates.
- Qantas does not publicly specify exact rounding rules for miles-to-zone; this app rounds to the nearest mile for zoning.

## License

MIT
