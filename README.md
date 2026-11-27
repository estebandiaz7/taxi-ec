# Taxi Meter Ecuador

A Next.js app that estimates a fare from the device GPS while a trip is running.

The amounts in this app are sample values. They do not reflect official or typical taxi fares in Ecuador.

## Install

Requires Node.js and Yarn.

```bash
yarn install
```

## Run

Development server:

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000). The browser must allow location access. GPS works on a device with location hardware; a desktop without it will not accumulate distance.

Production build:

```bash
yarn build
yarn start
```

## How it works

1. **Start** calls `startMeter()` in `src/app/utils/taximeter.utils.ts`. That function calls `navigator.geolocation.watchPosition`, which asks the browser for location and keeps receiving updates.
2. From the second GPS fix onward, distance to the previous fix is calculated with the haversine formula. Movement greater than 3 meters is added to the trip distance.
3. The amount on screen is `$1.50` plus `$0.80` per kilometer. The page reads that value once per second.
4. **Stop** clears the GPS watch and leaves the last amount on screen. **Reset** sets the display back to `$0.00`.
