/**
 * Geographic projection, slippy-tile math, and route geometry helpers.
 * Uses a local tangent plane in meters centered at an adjustable origin:
 *   +X = East, -Z = North, +Y = Up (Three.js right-handed Y-up).
 */

export const EARTH_RADIUS = 6378137;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const METERS_PER_DEG_LAT = 111320;

export class LocalProjection {
  constructor(lat = 37.7749, lon = -122.4194) {
    this.setOrigin(lat, lon);
  }

  setOrigin(lat, lon) {
    this.originLat = lat;
    this.originLon = lon;
    this.cosOriginLat = Math.cos(lat * DEG2RAD);
  }

  /** Convert WGS84 (lat, lon) -> Three.js local meters { x, z } */
  latLonToXZ(lat, lon) {
    const x = (lon - this.originLon) * METERS_PER_DEG_LAT * this.cosOriginLat;
    const z = -(lat - this.originLat) * METERS_PER_DEG_LAT;
    return { x, z };
  }

  /** Convert Three.js local meters (x, z) -> WGS84 { lat, lon } */
  xzToLatLon(x, z) {
    const lat = this.originLat - z / METERS_PER_DEG_LAT;
    const lon = this.originLon + x / (METERS_PER_DEG_LAT * this.cosOriginLat);
    return { lat, lon };
  }
}

/** Slippy map tile coordinates (x, y) at zoom z */
export function latLonToTile(lat, lon, z) {
  const n = 2 ** z;
  const x = Math.floor(((lon + 180) / 360) * n);
  const latRad = lat * DEG2RAD;
  const y = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return { x, y, z };
}

/** Convert MVT pixel coordinates (px, py in [0, extent]) inside tile (tx, ty, z) to WGS84 */
export function tilePointToLatLon(tx, ty, z, px, py, extent = 4096) {
  const n = 2 ** z;
  const lon = ((tx + px / extent) / n) * 360 - 180;
  const mercN = Math.PI - (2 * Math.PI * (ty + py / extent)) / n;
  const lat = RAD2DEG * Math.atan(0.5 * (Math.exp(mercN) - Math.exp(-mercN)));
  return { lat, lon };
}

/** Haversine distance in meters */
export function haversineMeters(lat1, lon1, lat2, lon2) {
  const dLat = (lat2 - lat1) * DEG2RAD;
  const dLon = (lon2 - lon1) * DEG2RAD;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG2RAD) * Math.cos(lat2 * DEG2RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Compass bearing in radians (0 = North, +PI/2 = East, clockwise) */
export function bearingRad(lat1, lon1, lat2, lon2) {
  const phi1 = lat1 * DEG2RAD;
  const phi2 = lat2 * DEG2RAD;
  const dLon = (lon2 - lon1) * DEG2RAD;
  const y = Math.sin(dLon) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
  return Math.atan2(y, x);
}

/** Compass bearing in radians from Three.js XZ delta (0 = North/-Z, +PI/2 = East/+X) */
export function xzBearingRad(dx, dz) {
  return Math.atan2(dx, -dz);
}

/** Shortest signed angle difference (a -> b) in [-PI, PI] */
export function shortestAngleDiff(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Smooth angular interpolation */
export function lerpAngle(a, b, t) {
  return a + shortestAngleDiff(a, b) * t;
}

/** Format distance in meters for automotive HUD (imperial or metric) */
export function formatDistance(meters, imperial = true) {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (imperial) {
    const feet = meters * 3.28084;
    if (feet < 1000) {
      const rounded = Math.max(10, Math.round(feet / 10) * 10);
      return `${rounded} ft`;
    }
    const miles = meters / 1609.344;
    return miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;
  }
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

/** Format duration in seconds */
export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '—';
  const mins = Math.max(1, Math.round(seconds / 60));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}
