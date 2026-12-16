import {
  bearingRad,
  haversineMeters,
  lerpAngle,
  shortestAngleDiff,
  xzBearingRad,
} from './geo.js';
import { GpsDeadReckoner } from './gpsFuser.js';
import {
  SearchNetworkError,
  searchAlongRouteCorridor,
  searchPlacesNear,
} from './placeSearch.js';

/** Format an OSRM step into a clean automotive maneuver instruction */
function formatStepInstruction(step) {
  const m = step.maneuver || {};
  const type = m.type || 'continue';
  const mod = (m.modifier || '').replace(/_/g, ' ');
  const road = step.name && step.name.trim() ? step.name.trim() : '';
  const onto = road ? ` onto ${road}` : '';

  switch (type) {
    case 'depart':
      return road ? `Head ${mod || 'forward'} on ${road}` : 'Start route';
    case 'arrive':
      return 'Arrive at destination';
    case 'turn':
    case 'end of road':
    case 'new name':
    case 'continue':
      if (mod === 'uturn') return `Make a U-turn${onto}`;
      if (mod === 'straight') return `Continue straight${onto}`;
      return `Turn ${mod || 'ahead'}${onto}`;
    case 'merge':
      return `Merge ${mod}${onto}`.trim();
    case 'on ramp':
      return `Take ramp ${mod}${onto}`.trim();
    case 'off ramp':
      return `Exit ${mod}${onto}`.trim();
    case 'fork':
      return `Keep ${mod || 'straight'}${onto}`;
    case 'roundabout':
    case 'rotary':
      return `Enter roundabout${m.exit ? `, exit ${m.exit}` : ''}${onto}`;
    default:
      return `${mod ? `Go ${mod}` : 'Continue'}${onto}`;
  }
}

/** Infer realistic US MUTCD speed limit (mph) from road class and OSRM segment telemetry */
function inferSpeedLimitMph(roadName, distance = 0, duration = 0) {
  const name = (roadName || '').toLowerCase();
  if (/\b(i-\d+|interstate|freeway|fwy|us-\d+|expressway|expwy|hwy|highway|turnpike)\b/.test(name)) {
    return 65;
  }
  if (/\b(parkway|pkwy|embarcadero|boulevard|blvd)\b/.test(name)) {
    return 35;
  }
  if (/\b(avenue|ave|columbus|market|van ness|geary)\b/.test(name)) {
    return 30;
  }
  if (/\b(alley|aly|lane|ln|court|ct|place|pl|way)\b/.test(name)) {
    return 15;
  }
  if (distance > 120 && duration > 2) {
    const avgMph = (distance / duration) * 2.23694;
    if (avgMph >= 48) return 55;
    if (avgMph >= 36) return 45;
    if (avgMph >= 28) return 35;
    if (avgMph >= 22) return 30;
  }
  return 25;
}

/** Normalize an OSRM lane indication string to a canonical lane arrow token */
function mapLaneIndication(indications = [], fallbackDir = 'straight') {
  const list = Array.isArray(indications) ? indications.map((x) => String(x).toLowerCase()) : [];
  const hasStraight = list.includes('straight') || list.includes('none');
  const hasLeft = list.includes('left') || list.includes('sharp left');
  const hasRight = list.includes('right') || list.includes('sharp right');
  const hasSlightLeft = list.includes('slight left');
  const hasSlightRight = list.includes('slight right');
  const hasUturn = list.includes('uturn');
  if (hasUturn) return 'uturn';
  if (hasStraight && hasLeft) return 'straight-left';
  if (hasStraight && hasRight) return 'straight-right';
  if (hasLeft) return 'left';
  if (hasRight) return 'right';
  if (hasSlightLeft) return 'slight-left';
  if (hasSlightRight) return 'slight-right';
  if (hasStraight) return 'straight';
  return fallbackDir;
}

/** Extract real OSRM lane data from a maneuver step, or infer clean automotive lane guidance */
function resolveStepLanes(step, type, modifier) {
  const rawLanes = step?.intersections?.[0]?.lanes;
  if (Array.isArray(rawLanes) && rawLanes.length >= 2 && rawLanes.length <= 6) {
    const parsed = rawLanes.map((l) => ({
      dir: mapLaneIndication(l.indications, 'straight'),
      active: Boolean(l.valid),
    }));
    if (parsed.some((l) => l.active) && parsed.some((l) => !l.active)) {
      return parsed;
    }
  }

  const m = (modifier || '').toLowerCase();
  if (type === 'arrive' || type === 'depart' || type === 'stop') return null;
  if (m.includes('uturn')) {
    return [
      { dir: 'uturn', active: true },
      { dir: 'straight', active: false },
      { dir: 'straight', active: false },
    ];
  }
  if (m.includes('slight right')) {
    return [
      { dir: 'straight', active: false },
      { dir: 'straight', active: false },
      { dir: 'slight-right', active: true },
    ];
  }
  if (m.includes('slight left')) {
    return [
      { dir: 'slight-left', active: true },
      { dir: 'straight', active: false },
      { dir: 'straight', active: false },
    ];
  }
  if (m.includes('right')) {
    return [
      { dir: 'straight', active: false },
      { dir: 'straight', active: false },
      { dir: 'right', active: true },
    ];
  }
  if (m.includes('left')) {
    return [
      { dir: 'left', active: true },
      { dir: 'straight', active: false },
      { dir: 'straight', active: false },
    ];
  }
  return null;
}

export class NavEngine {
  constructor(projection) {
    this.projection = projection;

    // Live vehicle kinematics
    this.lat = 37.7897;
    this.lon = -122.4014;
    this.x = 0;
    this.z = 0;
    this.heading = 0; // compass rad: 0=N, PI/2=E
    this.speedMps = 0;
    this.steer = 0;
    this.braking = false;

    // Mode: 'auto' | 'gps' | 'manual'
    this.driveMode = 'auto';
    this.simSpeedMult = 1.5;
    this.voiceEnabled = false;

    // GPS tracking & kinematic dead-reckoning state
    this.gpsWatchId = null;
    this.gpsFuser = new GpsDeadReckoner();
    this.roadMatcher = null;
    this.hasRealGps = false;

    // Route state
    this.route = null; // { points, steps, stops, totalDist, totalDuration, destLabel, destLat, destLon }
    this.isNavigating = false;
    this.routeProgressDist = 0;
    this.activeStepIdx = 0;
    this.arrived = false;
    this.lastSpokenStep = -1;
    this.needsReroute = false;

    // Manual keyboard state
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false,
      brake: false,
    };
  }

  /** Register a vector road-network matcher `(x, z, headingRad, opts) => match | null` */
  setRoadMatcher(fn) {
    this.roadMatcher = typeof fn === 'function' ? fn : null;
  }

  /** Teleport vehicle to a new lat/lon and re-anchor local projection */
  setPosition(lat, lon, heading = 0, reanchor = true) {
    this.lat = lat;
    this.lon = lon;
    if (reanchor) {
      this.projection.setOrigin(lat, lon);
    }
    const xz = this.projection.latLonToXZ(lat, lon);
    this.x = xz.x;
    this.z = xz.z;
    this.heading = heading;
    this.speedMps = 0;
    this.steer = 0;
    this.braking = false;
    this.gpsFuser.reset(this.x, this.z, this.heading, 0);
  }

  /** Request browser geolocation once */
  locateOnce() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported in this browser'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.hasRealGps = true;
          resolve({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            heading: Number.isFinite(pos.coords.heading) ? (pos.coords.heading * Math.PI) / 180 : null,
            speedMps: Number.isFinite(pos.coords.speed) ? Math.max(0, pos.coords.speed) : null,
            accuracy: pos.coords.accuracy,
            timestampMs: Number.isFinite(pos.timestamp) && pos.timestamp > 0 ? pos.timestamp : null,
          });
        },
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 9000, maximumAge: 5000 }
      );
    });
  }

  /** Start/stop continuous GPS tracking */
  startGpsWatch(onFix, onError) {
    this.stopGpsWatch();
    if (!navigator.geolocation) {
      onError?.(new Error('Geolocation unavailable'));
      return;
    }
    this.gpsWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        this.hasRealGps = true;
        if (this.driveMode !== 'gps') return;
        const fix = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          heading: Number.isFinite(pos.coords.heading) ? (pos.coords.heading * Math.PI) / 180 : null,
          speedMps: Number.isFinite(pos.coords.speed) ? Math.max(0, pos.coords.speed) : null,
          accuracy: pos.coords.accuracy,
          timestampMs: Number.isFinite(pos.timestamp) && pos.timestamp > 0 ? pos.timestamp : null,
        };
        const res = this.ingestGpsFix(fix);
        onFix?.(fix, res);
      },
      (err) => onError?.(err),
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );
  }

  stopGpsWatch() {
    if (this.gpsWatchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(this.gpsWatchId);
      this.gpsWatchId = null;
    }
    this.gpsFuser.reset(this.x, this.z, this.heading, 0);
  }

  /** Feed an external GPS update (from browser Geolocation or Android NavBridge) */
  ingestGpsFix({ lat, lon, heading = null, speedMps = null, accuracy = 10, timestampMs = null }, nowMonoMs = performance.now(), wallNowMs = Date.now()) {
    if (this.driveMode !== 'gps') return { jumped: false, ignored: true };
    const jumpDist = haversineMeters(this.lat, this.lon, lat, lon);

    // If first fix or large jump (> 2.5km), re-anchor local projection and seed filter immediately
    if (jumpDist > 2500) {
      this.setPosition(lat, lon, heading ?? this.heading, true);
      this.gpsFuser.seedAt(
        { x: this.x, z: this.z, heading, speedMps, accuracy, timestampMs },
        nowMonoMs,
        wallNowMs
      );
      this.x = this.gpsFuser.visX;
      this.z = this.gpsFuser.visZ;
      this.heading = this.gpsFuser.visHeading;
      this.speedMps = this.gpsFuser.estSpeedMps;
      const ll = this.projection.xzToLatLon(this.x, this.z);
      this.lat = ll.lat;
      this.lon = ll.lon;
      return { jumped: true };
    }

    const xz = this.projection.latLonToXZ(lat, lon);
    const res = this.gpsFuser.ingestFix(
      { x: xz.x, z: xz.z, heading, speedMps, accuracy, timestampMs },
      nowMonoMs,
      wallNowMs
    );

    if (res.snapped) {
      this.x = this.gpsFuser.visX;
      this.z = this.gpsFuser.visZ;
      this.heading = this.gpsFuser.visHeading;
      this.speedMps = this.gpsFuser.estSpeedMps;
      const ll = this.projection.xzToLatLon(this.x, this.z);
      this.lat = ll.lat;
      this.lon = ll.lon;
    }
    return { jumped: Boolean(res.jumped), outlier: Boolean(res.outlier) };
  }

  /** Return the freshest WGS84 anchor for nearby search (prefers live GPS target if pending smoothing) */
  getSearchAnchor() {
    if (
      this.driveMode === 'gps' &&
      this.gpsTarget &&
      Number.isFinite(this.gpsTarget.lat) &&
      Number.isFinite(this.gpsTarget.lon)
    ) {
      return { lat: this.gpsTarget.lat, lon: this.gpsTarget.lon };
    }
    return { lat: this.lat, lon: this.lon };
  }

  /** Search real places near current location using bounded Nominatim + proximity-biased Photon (with offline fallback) */
  async searchPlaces(query, category = null, options = {}) {
    const q = (query || '').trim();
    if (!q) return [];
    const anchor = this.getSearchAnchor();
    try {
      const { items } = await searchPlacesNear(q, {
        lat: anchor.lat,
        lon: anchor.lon,
        category,
        limit: options.limit ?? 8,
        signal: options.signal ?? null,
      });
      return items;
    } catch (err) {
      if (err?.name === 'AbortError') return [];
      if (err instanceof SearchNetworkError) {
        return this._offlinePlaceFallback(q, category);
      }
      return this._offlinePlaceFallback(q, category);
    }
  }

  /** Search pit-stops bounded along the active remaining route corridor with real detour time estimates */
  async searchAlongRoute(query, category = null, options = {}) {
    const q = (query || '').trim();
    if (!q || !this.route || this.route.points.length < 2) return [];

    const remPts = this.route.points.filter((p) => p.cumDist >= Math.max(0, this.routeProgressDist - 50));
    const samplePts = remPts.length >= 2 ? remPts : this.route.points;
    const anchor = this.getSearchAnchor();

    let rawItems = [];
    try {
      const { items } = await searchAlongRouteCorridor(q, {
        routePoints: samplePts,
        anchorLat: anchor.lat,
        anchorLon: anchor.lon,
        category,
        signal: options.signal ?? null,
      });
      rawItems = items;
    } catch (err) {
      if (err?.name === 'AbortError') return [];
      rawItems = this._offlineAlongRouteFallback(q, category, samplePts);
    }

    if (!rawItems.length) return [];

    const scored = rawItems.map((item) => {
      const xz = this.projection.latLonToXZ(item.lat, item.lon);
      let bestDist = Infinity;
      let bestAlong = this.routeProgressDist;
      const stride = Math.max(1, Math.floor(samplePts.length / 45));
      for (let i = 0; i < samplePts.length; i += stride) {
        const p = samplePts[i];
        const d = Math.hypot(xz.x - p.x, xz.z - p.z);
        if (d < bestDist) {
          bestDist = d;
          bestAlong = p.cumDist;
        }
      }
      const detourMeters = Math.max(45, bestDist * 2.2);
      const detourMins = Math.max(1, Math.round(detourMeters / 320));
      return {
        ...item,
        x: xz.x,
        z: xz.z,
        distMeters: haversineMeters(anchor.lat, anchor.lon, item.lat, item.lon),
        aheadMeters: Math.max(0, bestAlong - this.routeProgressDist),
        offRouteMeters: bestDist,
        detourMeters,
        detourMins,
      };
    });

    // Prefer genuine corridor stops (<= 5 km off-route) over distant corners of diagonal route bounding boxes
    const tightStops = scored.filter((s) => s.offRouteMeters <= 5000);
    const pool = tightStops.length > 0 ? tightStops : scored;
    pool.sort((a, b) => (a.detourMeters * 2.5 + a.aheadMeters * 0.18) - (b.detourMeters * 2.5 + b.aheadMeters * 0.18));
    return pool.slice(0, 6);
  }

  _offlinePlaceFallback(q, category) {
    const ql = (category || q).toLowerCase();
    const nearSF = haversineMeters(this.lat, this.lon, 37.7897, -122.4014) < 12000;
    const sfPlaces = [
      { name: 'Coit Tower', subtitle: 'Telegraph Hill, San Francisco', category: 'landmark', lat: 37.8024, lon: -122.4058 },
      { name: 'Ferry Building', subtitle: 'Embarcadero, San Francisco', category: 'food', lat: 37.7955, lon: -122.3937 },
      { name: 'Blue Bottle Coffee', subtitle: '66 Mint St, San Francisco', category: 'coffee', lat: 37.7924, lon: -122.4038 },
      { name: 'Sightglass Coffee', subtitle: 'Sutter & Montgomery, San Francisco', category: 'coffee', lat: 37.7902, lon: -122.4026 },
      { name: 'Shell Gas Station', subtitle: '598 Bryant St, San Francisco', category: 'gas', lat: 37.7968, lon: -122.4041 },
      { name: 'Chevron Station', subtitle: 'Broadway & Columbus, San Francisco', category: 'gas', lat: 37.7982, lon: -122.4064 },
      { name: 'Tesla Supercharger', subtitle: 'Sutter Stockton Garage, SF', category: 'ev', lat: 37.7895, lon: -122.4071 },
      { name: 'ChargePoint Fast DC', subtitle: 'Embarcadero Center, SF', category: 'ev', lat: 37.7946, lon: -122.3992 },
      { name: 'Sutter Stockton Garage', subtitle: '444 Stockton St, San Francisco', category: 'parking', lat: 37.7898, lon: -122.4072 },
      { name: 'Tartine Manufactory', subtitle: 'Kearny & Post, San Francisco', category: 'food', lat: 37.7919, lon: -122.4045 },
      { name: 'Oracle Park', subtitle: 'SoMa, San Francisco', category: 'landmark', lat: 37.7786, lon: -122.3893 },
      { name: 'Union Square', subtitle: 'Downtown, San Francisco', category: 'landmark', lat: 37.7879, lon: -122.4075 },
      { name: 'Trader Joe’s Market', subtitle: '555 9th St, San Francisco', category: 'grocery', lat: 37.7941, lon: -122.4062 },
    ];

    const pool = nearSF
      ? sfPlaces
      : [
          { name: 'Shell Gas Station', subtitle: 'Open 24h · Quick access', category: 'gas', lat: this.lat + 0.0045, lon: this.lon + 0.0022 },
          { name: 'Blue Bottle Coffee', subtitle: 'Espresso & Bakery', category: 'coffee', lat: this.lat + 0.0031, lon: this.lon - 0.0018 },
          { name: 'Tesla Supercharger', subtitle: '12 stalls available', category: 'ev', lat: this.lat - 0.0042, lon: this.lon + 0.0034 },
          { name: 'Local Bistro & Grill', subtitle: 'Casual Dining', category: 'food', lat: this.lat + 0.0052, lon: this.lon - 0.0026 },
          { name: 'City Center Garage', subtitle: 'Covered Parking', category: 'parking', lat: this.lat - 0.0028, lon: this.lon - 0.0031 },
          { name: 'Fresh Market Grocery', subtitle: 'Open until 10 PM', category: 'grocery', lat: this.lat + 0.0061, lon: this.lon + 0.0041 },
        ];

    const matched = pool.filter(
      (p) =>
        p.category.includes(ql) ||
        ql.includes(p.category) ||
        p.name.toLowerCase().includes(ql) ||
        p.subtitle.toLowerCase().includes(ql)
    );
    const list = matched.length ? matched : pool.slice(0, 6);
    return list.map((p) => ({
      ...p,
      distMeters: haversineMeters(this.lat, this.lon, p.lat, p.lon),
    }));
  }

  _offlineAlongRouteFallback(q, category, samplePts) {
    const cat = (category || q || 'stop').toLowerCase();
    const pickPt = (frac) => samplePts[Math.min(samplePts.length - 1, Math.floor(samplePts.length * frac))];
    const p1 = pickPt(0.32);
    const p2 = pickPt(0.55);
    const p3 = pickPt(0.74);

    const templates = {
      gas: [
        { name: 'Shell Express', subtitle: 'Open 24h · Quick off-ramp', p: p1, dLat: 0.0007, dLon: 0.0005 },
        { name: 'Chevron Fuel & Mart', subtitle: 'Right side of route', p: p2, dLat: -0.0009, dLon: 0.0008 },
        { name: '76 Station', subtitle: 'Minimal detour', p: p3, dLat: 0.0012, dLon: -0.0009 },
      ],
      coffee: [
        { name: 'Blue Bottle Coffee', subtitle: 'Specialty Espresso · Open now', p: p1, dLat: 0.0006, dLon: -0.0005 },
        { name: 'Philz Coffee', subtitle: 'Hand-poured coffee', p: p2, dLat: 0.0009, dLon: 0.0007 },
        { name: 'Starbucks Drive-Thru', subtitle: 'Quick stop along route', p: p3, dLat: -0.0011, dLon: 0.0009 },
      ],
      food: [
        { name: 'Sweetgreen', subtitle: 'Fresh Bowls · Quick pickup', p: p1, dLat: 0.0005, dLon: 0.0006 },
        { name: 'Tartine Bakery & Cafe', subtitle: 'Sandwiches & Pastries', p: p2, dLat: -0.0008, dLon: 0.0007 },
        { name: 'Mendocino Farms', subtitle: 'Casual Dining', p: p3, dLat: 0.0010, dLon: -0.0008 },
      ],
      ev: [
        { name: 'Tesla Supercharger (250 kW)', subtitle: '8 of 12 stalls available', p: p1, dLat: 0.0008, dLon: -0.0006 },
        { name: 'Electrify America DC Fast', subtitle: '350 kW · Right off route', p: p2, dLat: -0.0009, dLon: 0.0008 },
        { name: 'ChargePoint Express', subtitle: 'Covered garage charging', p: p3, dLat: 0.0012, dLon: 0.0009 },
      ],
      parking: [
        { name: 'Sutter Stockton Garage', subtitle: 'Covered · Hourly parking', p: p1, dLat: 0.0006, dLon: -0.0006 },
        { name: 'Embarcadero Center Parking', subtitle: 'EV + Accessible spaces', p: p2, dLat: 0.0009, dLon: 0.0008 },
        { name: 'Public Plaza Lot', subtitle: 'Near destination', p: p3, dLat: -0.0007, dLon: 0.0006 },
      ],
      grocery: [
        { name: 'Trader Joe’s', subtitle: 'Grocery & Snacks', p: p1, dLat: 0.0007, dLon: 0.0006 },
        { name: 'Whole Foods Market', subtitle: 'Prepared Foods & Coffee', p: p2, dLat: -0.0010, dLon: 0.0009 },
        { name: 'Corner Fresh Market', subtitle: 'Quick pit-stop', p: p3, dLat: 0.0008, dLon: -0.0008 },
      ],
    };

    const key = Object.keys(templates).find((k) => cat.includes(k));
    const list = key
      ? templates[key]
      : [
          { name: `${q} (Along Route)`, subtitle: 'Closest stop along corridor', p: p1, dLat: 0.0006, dLon: 0.0005 },
          { name: `${q} Express`, subtitle: 'Mid-route stop', p: p2, dLat: -0.0009, dLon: 0.0008 },
          { name: `${q} Plaza`, subtitle: 'Near destination', p: p3, dLat: 0.0011, dLon: -0.0007 },
        ];

    return list.map((item) => ({
      name: item.name,
      subtitle: item.subtitle,
      category: key || 'stop',
      lat: item.p.lat + item.dLat,
      lon: item.p.lon + item.dLon,
    }));
  }

  /** Compute a real turn-by-turn driving route via OSRM with optional intermediate stops */
  async computeRoute(destLat, destLon, destLabel = 'Destination', stops = [], options = {}) {
    const { autoStart = false } = options;
    const waypoints = [
      { lat: this.lat, lon: this.lon, label: 'Start' },
      ...stops.map((s) => ({ lat: s.lat, lon: s.lon, label: s.name || 'Stop' })),
      { lat: destLat, lon: destLon, label: destLabel },
    ];
    const coordStr = waypoints.map((w) => `${w.lon.toFixed(6)},${w.lat.toFixed(6)}`).join(';');
    const url =
      `https://router.project-osrm.org/route/v1/driving/${coordStr}` +
      `?overview=full&geometries=geojson&steps=true`;

    let data = null;
    try {
      const res = await fetch(url);
      if (res.ok) data = await res.json();
    } catch {
      data = null;
    }

    // Fallback to bundled real SF OSRM routes (when no intermediate stops) or clean offline multi-leg grid route
    if (!data || data.code !== 'Ok' || !data.routes?.length) {
      if (stops.length === 0) {
        const bundled = [
          { file: './offline/route_coit.json', lat: 37.8024, lon: -122.4058 },
          { file: './offline/route_ferry.json', lat: 37.7955, lon: -122.3937 },
          { file: './offline/route_oracle.json', lat: 37.7786, lon: -122.3893 },
        ];
        const nearStart = haversineMeters(this.lat, this.lon, 37.7897, -122.4014) < 350;
        const match = nearStart
          ? bundled.find((b) => haversineMeters(destLat, destLon, b.lat, b.lon) < 450)
          : null;
        if (match) {
          try {
            const r = await fetch(match.file);
            if (r.ok) data = await r.json();
          } catch {
            data = null;
          }
        }
      }

      if (!data || data.code !== 'Ok' || !data.routes?.length) {
        const coords = [];
        const legs = [];
        let totalDur = 0;

        for (let legIdx = 0; legIdx < waypoints.length - 1; legIdx++) {
          const from = waypoints[legIdx];
          const to = waypoints[legIdx + 1];
          const midLat = from.lat;
          const midLon = to.lon;
          const d1 = haversineMeters(from.lat, from.lon, midLat, midLon);
          const d2 = haversineMeters(midLat, midLon, to.lat, to.lon);
          const b1 = (bearingRad(from.lat, from.lon, midLat, midLon) * 180) / Math.PI;
          const b2 = (bearingRad(midLat, midLon, to.lat, to.lon) * 180) / Math.PI;
          const turnMod = shortestAngleDiff((b1 * Math.PI) / 180, (b2 * Math.PI) / 180) >= 0 ? 'right' : 'left';

          if (legIdx === 0) coords.push([from.lon, from.lat]);
          coords.push([midLon, midLat], [to.lon, to.lat]);

          const legDur = (d1 + d2) / 11;
          totalDur += legDur;
          legs.push({
            steps: [
              {
                name: legIdx === 0 ? 'Local Street' : from.label,
                distance: d1,
                duration: d1 / 11,
                maneuver: { type: legIdx === 0 ? 'depart' : 'continue', modifier: 'straight', location: [from.lon, from.lat], bearing_after: b1 },
              },
              {
                name: to.label,
                distance: d2,
                duration: d2 / 11,
                maneuver: { type: 'turn', modifier: turnMod, location: [midLon, midLat], bearing_after: b2 },
              },
              {
                name: to.label,
                distance: 0,
                duration: 0,
                maneuver: { type: 'arrive', location: [to.lon, to.lat], bearing_after: b2 },
              },
            ],
          });
        }
        data = {
          code: 'Ok',
          routes: [
            {
              duration: totalDur,
              geometry: { coordinates: coords },
              legs,
            },
          ],
        };
      }
    }

    const r = data.routes[0];
    const coords = r.geometry.coordinates; // [lon, lat]
    const points = [];
    let cumDist = 0;

    for (let i = 0; i < coords.length; i++) {
      const [lon, lat] = coords[i];
      const { x, z } = this.projection.latLonToXZ(lat, lon);
      if (i > 0) {
        cumDist += Math.hypot(x - points[i - 1].x, z - points[i - 1].z);
      }
      points.push({ lat, lon, x, z, cumDist });
    }

    // Parse turn-by-turn steps across all legs (multi-stop support)
    const legs = r.legs || [];
    const steps = [];
    let runningStepDist = 0;
    for (let legIdx = 0; legIdx < legs.length; legIdx++) {
      const legSteps = legs[legIdx].steps || [];
      const isLastLeg = legIdx === legs.length - 1;
      for (const s of legSteps) {
        const type = s.maneuver?.type || 'continue';
        if (legIdx > 0 && type === 'depart') continue;
        const [mlon, mlat] = s.maneuver?.location || [this.lon, this.lat];
        const { x, z } = this.projection.latLonToXZ(mlat, mlon);
        const stopName = !isLastLeg && type === 'arrive' ? stops[legIdx]?.name || 'Stop' : null;
        steps.push({
          instruction: stopName ? `Stop at ${stopName}` : formatStepInstruction(s),
          roadName: stopName || s.name || '',
          type: stopName ? 'stop' : type,
          modifier: s.maneuver?.modifier || '',
          bearingAfter: s.maneuver?.bearing_after,
          lanes: resolveStepLanes(s, stopName ? 'stop' : type, s.maneuver?.modifier || ''),
          speedLimitMph: inferSpeedLimitMph(s.name || '', s.distance || 0, s.duration || 0),
          x,
          z,
          lat: mlat,
          lon: mlon,
          routeDist: runningStepDist,
          distance: s.distance || 0,
          duration: s.duration || 0,
        });
        runningStepDist += s.distance || 0;
      }
    }

    const projectedStops = stops.map((s) => {
      const xz = this.projection.latLonToXZ(s.lat, s.lon);
      return {
        name: s.name || 'Stop',
        subtitle: s.subtitle || '',
        category: s.category || 'stop',
        lat: s.lat,
        lon: s.lon,
        x: xz.x,
        z: xz.z,
      };
    });

    this.route = {
      points,
      steps,
      stops: projectedStops,
      totalDist: cumDist,
      totalDuration: r.duration || cumDist / 12,
      destLabel,
      destLat,
      destLon,
    };
    this.routeProgressDist = 0;
    this.activeStepIdx = steps.length > 1 ? 1 : 0;
    this.arrived = false;
    this.lastSpokenStep = -1;
    this.needsReroute = false;
    this.isNavigating = Boolean(autoStart);
    this.gpsFuser.resetRoute();

    // Align heading along route start in simulation/manual modes (never overwrite live GPS velocity)
    if (points.length >= 2 && this.driveMode !== 'gps') {
      if (this.driveMode === 'auto') {
        this.x = points[0].x;
        this.z = points[0].z;
        this.lat = points[0].lat;
        this.lon = points[0].lon;
      }
      this.heading = xzBearingRad(points[1].x - points[0].x, points[1].z - points[0].z);
      this.speedMps = this.isNavigating && this.driveMode === 'auto' ? 4 : 0;
    }

    return this.route;
  }

  /** Begin active turn-by-turn navigation on the previewed route */
  startNavigation() {
    if (!this.route) return;
    this.isNavigating = true;
    this.arrived = false;
    if (this.driveMode === 'auto' && this.speedMps < 2) {
      this.speedMps = 4;
    }
    const first = this.route.steps[this.activeStepIdx];
    if (first) this._speak(`Starting navigation to ${this.route.destLabel}. ${first.instruction}`);
  }

  /** Return all upcoming turn-by-turn steps for the Directions list drawer */
  getRemainingSteps() {
    if (!this.route) return [];
    return this.route.steps
      .slice(Math.max(1, this.activeStepIdx))
      .map((s) => ({
        ...s,
        distFromHere: Math.max(0, s.routeDist - this.routeProgressDist),
      }));
  }

  /** Re-project active route points & stops if projection origin changed */
  reprojectRoute() {
    if (!this.route) return;
    let cumDist = 0;
    for (let i = 0; i < this.route.points.length; i++) {
      const p = this.route.points[i];
      const xz = this.projection.latLonToXZ(p.lat, p.lon);
      p.x = xz.x;
      p.z = xz.z;
      if (i > 0) {
        cumDist += Math.hypot(p.x - this.route.points[i - 1].x, p.z - this.route.points[i - 1].z);
      }
      p.cumDist = cumDist;
    }
    for (const s of this.route.steps) {
      const xz = this.projection.latLonToXZ(s.lat, s.lon);
      s.x = xz.x;
      s.z = xz.z;
    }
    for (const st of this.route.stops || []) {
      const xz = this.projection.latLonToXZ(st.lat, st.lon);
      st.x = xz.x;
      st.z = xz.z;
    }
  }

  clearRoute() {
    this.route = null;
    this.isNavigating = false;
    this.routeProgressDist = 0;
    this.activeStepIdx = 0;
    this.arrived = false;
    this.needsReroute = false;
    this.gpsFuser.resetRoute();
  }

  /** Sample position & tangent heading at distance d along the active route */
  _sampleRouteAt(dist) {
    const pts = this.route.points;
    if (dist <= 0) {
      const h = pts.length > 1 ? xzBearingRad(pts[1].x - pts[0].x, pts[1].z - pts[0].z) : this.heading;
      return { x: pts[0].x, z: pts[0].z, heading: h };
    }
    const last = pts[pts.length - 1];
    if (dist >= last.cumDist) {
      const prev = pts[Math.max(0, pts.length - 2)];
      return { x: last.x, z: last.z, heading: xzBearingRad(last.x - prev.x, last.z - prev.z) };
    }

    // Binary search for segment
    let lo = 0;
    let hi = pts.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].cumDist <= dist) lo = mid;
      else hi = mid;
    }
    const a = pts[lo];
    const b = pts[hi];
    const segLen = Math.max(0.001, b.cumDist - a.cumDist);
    const t = (dist - a.cumDist) / segLen;
    return {
      x: a.x + (b.x - a.x) * t,
      z: a.z + (b.z - a.z) * t,
      heading: xzBearingRad(b.x - a.x, b.z - a.z),
    };
  }

  /** Project current (x, z) onto active route to estimate progress distance */
  _projectOntoRoute() {
    if (!this.route || this.route.points.length < 2) return null;
    const pts = this.route.points;
    let bestDistSq = Infinity;
    let bestAlong = 0;

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const lenSq = dx * dx + dz * dz;
      if (lenSq < 1e-4) continue;
      const t = Math.max(0, Math.min(1, ((this.x - a.x) * dx + (this.z - a.z) * dz) / lenSq));
      const px = a.x + dx * t;
      const pz = a.z + dz * t;
      const dSq = (this.x - px) ** 2 + (this.z - pz) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestAlong = a.cumDist + Math.sqrt(lenSq) * t;
      }
    }
    return { alongDist: bestAlong, offRouteMeters: Math.sqrt(bestDistSq) };
  }

  _speak(text) {
    if (!this.voiceEnabled || !text) return;
    // When running inside CarClock Auto Android WebView, route turn-by-turn prompts through
    // native Android TTS with AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK so music ducks cleanly without pausing.
    if (window.AndroidNavSpeech && typeof window.AndroidNavSpeech.speak === 'function') {
      try {
        window.AndroidNavSpeech.speak(String(text));
        return;
      } catch {
        // Fall back to browser speechSynthesis
      }
    }
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech errors
    }
  }

  /** Step simulation / GPS dead reckoning and return HUD telemetry */
  update(dt, nowMonoMs = performance.now()) {
    const safeDt = Math.min(dt, 0.1);

    if (this.driveMode === 'auto') {
      this._updateAutoDrive(safeDt);
    } else if (this.driveMode === 'manual') {
      this._updateManualDrive(safeDt);
    } else if (this.driveMode === 'gps') {
      this._updateGpsDrive(safeDt, nowMonoMs);
    }

    // Update WGS84 coordinates from XZ
    const ll = this.projection.xzToLatLon(this.x, this.z);
    this.lat = ll.lat;
    this.lon = ll.lon;

    return this._computeHudState();
  }

  _updateAutoDrive(dt) {
    if (!this.route || !this.isNavigating || this.arrived) {
      this.speedMps = Math.max(0, this.speedMps - 12 * dt);
      this.steer *= 0.85;
      this.braking = this.speedMps > 0.5;
      return;
    }

    // Look ahead 22m to gauge corner curvature and slow realistically for turns
    const here = this._sampleRouteAt(this.routeProgressDist);
    const ahead = this._sampleRouteAt(Math.min(this.route.totalDist, this.routeProgressDist + 24));
    const turnSeverity = Math.abs(shortestAngleDiff(here.heading, ahead.heading));
    const distLeft = this.route.totalDist - this.routeProgressDist;

    let targetSpeed = 16 * this.simSpeedMult; // ~36 mph base * multiplier
    if (turnSeverity > 0.45) {
      targetSpeed = Math.min(targetSpeed, 8.5 * this.simSpeedMult);
    } else if (turnSeverity > 0.2) {
      targetSpeed = Math.min(targetSpeed, 12.5 * this.simSpeedMult);
    }
    if (distLeft < 45) {
      targetSpeed = Math.min(targetSpeed, Math.max(3, (distLeft / 45) * 12));
    }

    this.braking = targetSpeed < this.speedMps - 1.5;
    const accel = this.braking ? 14 : 9;
    this.speedMps += Math.sign(targetSpeed - this.speedMps) * Math.min(Math.abs(targetSpeed - this.speedMps), accel * dt);

    this.routeProgressDist += this.speedMps * dt;
    if (this.routeProgressDist >= this.route.totalDist) {
      this.routeProgressDist = this.route.totalDist;
      this.arrived = true;
      this.speedMps = 0;
      this.braking = true;
      this._speak('You have arrived at your destination.');
    }

    const pos = this._sampleRouteAt(this.routeProgressDist);
    const look = this._sampleRouteAt(Math.min(this.route.totalDist, this.routeProgressDist + 8));
    const angleDelta = shortestAngleDiff(this.heading, look.heading);
    this.steer = Math.max(-1, Math.min(1, angleDelta * 2.4));

    this.x = pos.x;
    this.z = pos.z;
    this.heading = lerpAngle(this.heading, look.heading, Math.min(1, dt * 8.5));
  }

  _updateManualDrive(dt) {
    const maxSpeed = 34; // ~76 mph arcade cap
    const maxReverse = -10;
    let throttle = 0;
    if (this.keys.up) throttle += 1;
    if (this.keys.down) throttle -= 1;

    this.braking = this.keys.brake || (throttle < 0 && this.speedMps > 0.5);

    if (this.keys.brake) {
      this.speedMps -= Math.sign(this.speedMps) * Math.min(Math.abs(this.speedMps), 26 * dt);
    } else if (throttle > 0) {
      this.speedMps = Math.min(maxSpeed, this.speedMps + 14 * dt);
    } else if (throttle < 0) {
      this.speedMps = Math.max(maxReverse, this.speedMps - 16 * dt);
    } else {
      // Natural rolling drag
      this.speedMps -= Math.sign(this.speedMps) * Math.min(Math.abs(this.speedMps), 5.5 * dt);
    }

    let steerInput = 0;
    if (this.keys.left) steerInput -= 1;
    if (this.keys.right) steerInput += 1;
    this.steer += (steerInput - this.steer) * Math.min(1, dt * 11);

    const speedFactor = Math.min(1, Math.abs(this.speedMps) / 6);
    const turnRate = 1.95 * speedFactor * (this.speedMps >= 0 ? 1 : -1);
    this.heading += this.steer * turnRate * dt;

    // Compass heading: 0 = -Z (North), +PI/2 = +X (East)
    this.x += Math.sin(this.heading) * this.speedMps * dt;
    this.z -= Math.cos(this.heading) * this.speedMps * dt;

    if (this.route) {
      const proj = this._projectOntoRoute();
      if (proj) {
        this.routeProgressDist = proj.alongDist;
        if (this.route.totalDist - this.routeProgressDist < 18) {
          this.arrived = true;
        }
      }
    }
  }

  _updateGpsDrive(dt, nowMonoMs = performance.now()) {
    const state = this.gpsFuser.step(dt, nowMonoMs, {
      route: this.route,
      isNavigating: this.isNavigating,
      findNearestRoad: this.roadMatcher,
    });
    this.x = state.x;
    this.z = state.z;
    this.heading = state.heading;
    this.speedMps = state.speedMps;
    this.steer = state.steer;
    this.braking = state.braking;
    this.needsReroute = Boolean(state.needsReroute);

    if (this.route) {
      if (Number.isFinite(state.routeAlongDist)) {
        this.routeProgressDist = state.routeAlongDist;
      } else {
        const proj = this._projectOntoRoute();
        if (proj) this.routeProgressDist = proj.alongDist;
      }
      if (this.route.totalDist - this.routeProgressDist < 22) {
        this.arrived = true;
      }
    }
  }

  _computeHudState() {
    if (!this.route) {
      return {
        hasRoute: false,
        speedMps: Math.abs(this.speedMps),
        heading: this.heading,
        snapMode: this.gpsFuser.snapMode,
        needsReroute: false,
      };
    }

    // Advance activeStepIdx to next upcoming maneuver
    const steps = this.route.steps;
    let nextIdx = steps.length - 1;
    for (let i = 1; i < steps.length; i++) {
      if (steps[i].routeDist > this.routeProgressDist + 6) {
        nextIdx = i;
        break;
      }
    }
    this.activeStepIdx = nextIdx;
    const step = steps[nextIdx] || steps[steps.length - 1];
    const distToTurn = Math.max(0, (step?.routeDist ?? this.route.totalDist) - this.routeProgressDist);

    // Optional spoken turn callout within 120m during active navigation
    if (this.isNavigating && distToTurn < 120 && nextIdx !== this.lastSpokenStep && !this.arrived && step) {
      this.lastSpokenStep = nextIdx;
      this._speak(`In ${Math.round(distToTurn)} meters, ${step.instruction}`);
    }

    const remainingDist = Math.max(0, this.route.totalDist - this.routeProgressDist);
    const frac = this.route.totalDist > 0 ? remainingDist / this.route.totalDist : 0;
    const remainingSec = this.route.totalDuration * frac;
    const nextNext = steps[nextIdx + 1] || null;

    const prevStep = steps[Math.max(0, nextIdx - 1)] || step;
    const prevRouteDist = nextIdx > 0 ? prevStep?.routeDist ?? 0 : 0;
    const stepSpan = Math.max(40, (step?.routeDist ?? this.route.totalDist) - prevRouteDist);
    const stepProgress = this.arrived ? 1 : Math.max(0.08, Math.min(1, 1 - distToTurn / stepSpan));
    const currentSpeedLimitMph = prevStep?.speedLimitMph || step?.speedLimitMph || 25;
    const activeLanes =
      !this.arrived && distToTurn <= 420 && Array.isArray(step?.lanes) && step.lanes.length >= 2
        ? step.lanes
        : null;

    const rerouteFlag = this.needsReroute;
    this.needsReroute = false;

    return {
      hasRoute: true,
      isNavigating: this.isNavigating,
      arrived: this.arrived,
      destLabel: this.route.destLabel,
      stops: this.route.stops || [],
      instruction: this.arrived ? `Arrived at ${this.route.destLabel}` : step?.instruction || 'Follow route',
      roadName: step?.roadName || '',
      maneuverType: this.arrived ? 'arrive' : step?.type || 'continue',
      maneuverModifier: step?.modifier || '',
      thenType: nextNext && !this.arrived ? nextNext.type : null,
      thenModifier: nextNext && !this.arrived ? nextNext.modifier : null,
      distToTurn,
      stepProgress,
      lanes: activeLanes,
      speedLimitMph: currentSpeedLimitMph,
      remainingDist,
      remainingSec,
      speedMps: Math.abs(this.speedMps),
      heading: this.heading,
      snapMode: this.gpsFuser.snapMode,
      needsReroute: rerouteFlag,
    };
  }
}
