let watchId: number | null = null;
let lastPos: { lat: number; lon: number; timestamp: number } | null = null;
let totalMeters = 0;
let fare = 0;

// Tariff settings
const baseFare = 1.5;
const perKm = 0.8; // per km
const perMinWaiting = 0.2; // per minute when not moving

const haversine = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const updateFare = (dtSeconds: number, moved: boolean) => {
  const km = totalMeters / 1000;
  const waitingMinutes = moved ? 0 : dtSeconds / 60;
  fare = baseFare + km * perKm + waitingMinutes * perMinWaiting;
  return "$" + fare.toFixed(2);
};

export const startMeter = (): string => {
  if (watchId) return updateFare(0, false); // already running, return current fare
  fare = 0;
  totalMeters = 0;
  lastPos = null;

  watchId = navigator.geolocation.watchPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const timestamp = pos.timestamp;

      if (lastPos) {
        const dt = (timestamp - lastPos.timestamp) / 1000;
        const d = haversine(lastPos.lat, lastPos.lon, latitude, longitude);
        const moved = d > 3; // ignore <3 m jitter
        if (moved) totalMeters += d;
        updateFare(dt, moved);
      }

      lastPos = { lat: latitude, lon: longitude, timestamp };
    },
    (err) => {
      alert("GPS error: " + err.message);
    },
    { enableHighAccuracy: true }
  );

  return updateFare(0, false); // return initial fare
};

export const getCurrentFare = (): string => {
  return updateFare(0, false);
};

export const stopMeter = (): string => {
  if (watchId) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
  return updateFare(0, false); // return final fare
};
