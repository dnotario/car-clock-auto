import {
  bearingRad,
  haversineMeters,
  lerpAngle,
  shortestAngleDiff,
  xzBearingRad,
} from './geo.js';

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

    // GPS tracking state
    this.gpsWatchId = null;
    this.gpsTarget = null; // { x, z, heading, speedMps, accuracy }
    this.hasRealGps = false;

    // Route state
    this.route = null; // { points, steps, totalDist, totalDuration, destLabel, destLat, destLon }
    this.routeProgressDist = 0;
    this.activeStepIdx = 0;
    this.arrived = false;
    this.lastSpokenStep = -1;

    // Manual keyboard state
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false,
      brake: false,
    };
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
    this.gpsTarget = null;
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
            speedMps: Number.isFinite(pos.coords.speed) ? pos.coords.speed : 0,
            accuracy: pos.coords.accuracy,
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
        const fix = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          heading: Number.isFinite(pos.coords.heading) ? (pos.coords.heading * Math.PI) / 180 : null,
          speedMps: Number.isFinite(pos.coords.speed) ? Math.max(0, pos.coords.speed) : 0,
          accuracy: pos.coords.accuracy,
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
  }

  /** Feed an external GPS update (from browser Geolocation or Android NavBridge) */
  ingestGpsFix({ lat, lon, heading = null, speedMps = 0, accuracy = 10 }) {
    const prevLat = this.lat;
    const prevLon = this.lon;
    const jumpDist = haversineMeters(prevLat, prevLon, lat, lon);

    // If first fix or large jump (> 2.5km), snap immediately
    if (jumpDist > 2500) {
      this.setPosition(lat, lon, heading ?? this.heading, true);
      return { jumped: true };
    }

    const xz = this.projection.latLonToXZ(lat, lon);
    let computedHeading = heading;
    if (computedHeading === null && jumpDist > 2.5) {
      computedHeading = bearingRad(prevLat, prevLon, lat, lon);
    }
    this.gpsTarget = {
      lat,
      lon,
      x: xz.x,
      z: xz.z,
      heading: computedHeading ?? this.heading,
      speedMps: Number.isFinite(speedMps) ? speedMps : 0,
      accuracy,
    };
    return { jumped: false };
  }

  /** Search real places near current location using OpenStreetMap Nominatim (with offline SF fallback) */
  async searchPlaces(query) {
    const q = query.trim();
    if (!q) return [];
    const delta = 0.16;
    const viewbox = [
      (this.lon - delta).toFixed(5),
      (this.lat + delta).toFixed(5),
      (this.lon + delta).toFixed(5),
      (this.lat - delta).toFixed(5),
    ].join(',');

    const url =
      `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6` +
      `&viewbox=${encodeURIComponent(viewbox)}&q=${encodeURIComponent(q)}`;

    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`Search failed (${res.status})`);
      const items = await res.json();
      return items.map((item) => {
        const lat = parseFloat(item.lat);
        const lon = parseFloat(item.lon);
        const parts = (item.display_name || '').split(',').map((s) => s.trim());
        return {
          name: item.name || parts[0] || q,
          subtitle: parts.slice(1, 3).join(', '),
          lat,
          lon,
          distMeters: haversineMeters(this.lat, this.lon, lat, lon),
        };
      });
    } catch {
      // Offline fallback landmarks in Downtown San Francisco
      const offlinePlaces = [
        { name: 'Coit Tower', subtitle: 'Telegraph Hill, San Francisco (Offline)', lat: 37.8024, lon: -122.4058 },
        { name: 'Ferry Building', subtitle: 'Embarcadero, San Francisco (Offline)', lat: 37.7955, lon: -122.3937 },
        { name: 'Oracle Park', subtitle: 'SoMa, San Francisco (Offline)', lat: 37.7786, lon: -122.3893 },
        { name: 'Union Square', subtitle: 'Downtown, San Francisco (Offline)', lat: 37.7879, lon: -122.4075 },
        { name: 'Salesforce Park', subtitle: 'Mission St, San Francisco (Offline)', lat: 37.7897, lon: -122.3969 },
        { name: 'Chinatown Dragon Gate', subtitle: 'Grant Ave, San Francisco (Offline)', lat: 37.7906, lon: -122.4056 },
      ];
      const ql = q.toLowerCase();
      const matched = offlinePlaces.filter(
        (p) => p.name.toLowerCase().includes(ql) || p.subtitle.toLowerCase().includes(ql)
      );
      const list = matched.length ? matched : offlinePlaces;
      return list.map((p) => ({
        ...p,
        distMeters: haversineMeters(this.lat, this.lon, p.lat, p.lon),
      }));
    }
  }

  /** Compute a real turn-by-turn driving route via OSRM (with offline bundled fallback) */
  async computeRoute(destLat, destLon, destLabel = 'Destination') {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${this.lon.toFixed(6)},${this.lat.toFixed(6)};${destLon.toFixed(6)},${destLat.toFixed(6)}` +
      `?overview=full&geometries=geojson&steps=true`;

    let data = null;
    try {
      const res = await fetch(url);
      if (res.ok) data = await res.json();
    } catch {
      data = null;
    }

    // Fallback to bundled real SF OSRM routes or local offline L-route when external network is blocked
    if (!data || data.code !== 'Ok' || !data.routes?.length) {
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
      if (!data || data.code !== 'Ok' || !data.routes?.length) {
        // Synthesize a clean 2-leg Manhattan-grid offline route so clicking anywhere still works offline
        const midLat = this.lat;
        const midLon = destLon;
        const d1 = haversineMeters(this.lat, this.lon, midLat, midLon);
        const d2 = haversineMeters(midLat, midLon, destLat, destLon);
        const b1 = (bearingRad(this.lat, this.lon, midLat, midLon) * 180) / Math.PI;
        const b2 = (bearingRad(midLat, midLon, destLat, destLon) * 180) / Math.PI;
        const turnMod = shortestAngleDiff((b1 * Math.PI) / 180, (b2 * Math.PI) / 180) >= 0 ? 'right' : 'left';
        data = {
          code: 'Ok',
          routes: [
            {
              duration: (d1 + d2) / 11,
              geometry: {
                coordinates: [
                  [this.lon, this.lat],
                  [midLon, midLat],
                  [destLon, destLat],
                ],
              },
              legs: [
                {
                  steps: [
                    { name: 'Local Street', distance: d1, duration: d1 / 11, maneuver: { type: 'depart', modifier: 'straight', location: [this.lon, this.lat], bearing_after: b1 } },
                    { name: destLabel, distance: d2, duration: d2 / 11, maneuver: { type: 'turn', modifier: turnMod, location: [midLon, midLat], bearing_after: b2 } },
                    { name: destLabel, distance: 0, duration: 0, maneuver: { type: 'arrive', location: [destLon, destLat], bearing_after: b2 } },
                  ],
                },
              ],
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

    // Parse turn-by-turn steps and align each maneuver to route distance
    const rawSteps = r.legs?.[0]?.steps || [];
    const steps = [];
    let runningStepDist = 0;
    for (const s of rawSteps) {
      const [mlon, mlat] = s.maneuver?.location || [this.lon, this.lat];
      const { x, z } = this.projection.latLonToXZ(mlat, mlon);
      steps.push({
        instruction: formatStepInstruction(s),
        roadName: s.name || '',
        type: s.maneuver?.type || 'continue',
        modifier: s.maneuver?.modifier || '',
        bearingAfter: s.maneuver?.bearing_after,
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

    this.route = {
      points,
      steps,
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

    // Align car onto start of route when in Auto-Drive
    if (this.driveMode === 'auto' && points.length >= 2) {
      this.x = points[0].x;
      this.z = points[0].z;
      this.lat = points[0].lat;
      this.lon = points[0].lon;
      this.heading = xzBearingRad(points[1].x - points[0].x, points[1].z - points[0].z);
      this.speedMps = 4;
    }

    return this.route;
  }

  /** Re-project active route points if projection origin changed */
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
  }

  clearRoute() {
    this.route = null;
    this.routeProgressDist = 0;
    this.activeStepIdx = 0;
    this.arrived = false;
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
    if (!this.voiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech errors
    }
  }

  /** Step simulation / GPS smoothing and return HUD telemetry */
  update(dt) {
    const safeDt = Math.min(dt, 0.1);

    if (this.driveMode === 'auto') {
      this._updateAutoDrive(safeDt);
    } else if (this.driveMode === 'manual') {
      this._updateManualDrive(safeDt);
    } else if (this.driveMode === 'gps') {
      this._updateGpsDrive(safeDt);
    }

    // Update WGS84 coordinates from XZ
    const ll = this.projection.xzToLatLon(this.x, this.z);
    this.lat = ll.lat;
    this.lon = ll.lon;

    return this._computeHudState();
  }

  _updateAutoDrive(dt) {
    if (!this.route || this.arrived) {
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

  _updateGpsDrive(dt) {
    if (!this.gpsTarget) {
      this.speedMps *= 0.9;
      this.steer *= 0.9;
      return;
    }
    const dx = this.gpsTarget.x - this.x;
    const dz = this.gpsTarget.z - this.z;
    const smooth = Math.min(1, dt * 5.5);
    this.x += dx * smooth;
    this.z += dz * smooth;

    const angleDelta = shortestAngleDiff(this.heading, this.gpsTarget.heading);
    this.steer = Math.max(-1, Math.min(1, angleDelta * 2.0));
    this.heading = lerpAngle(this.heading, this.gpsTarget.heading, Math.min(1, dt * 6));
    this.speedMps += (this.gpsTarget.speedMps - this.speedMps) * Math.min(1, dt * 5);
    this.braking = false;

    if (this.route) {
      const proj = this._projectOntoRoute();
      if (proj) {
        this.routeProgressDist = proj.alongDist;
        if (this.route.totalDist - this.routeProgressDist < 22) {
          this.arrived = true;
        }
      }
    }
  }

  _computeHudState() {
    if (!this.route) {
      return {
        hasRoute: false,
        speedMps: Math.abs(this.speedMps),
        heading: this.heading,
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

    // Optional spoken turn callout within 120m
    if (distToTurn < 120 && nextIdx !== this.lastSpokenStep && !this.arrived && step) {
      this.lastSpokenStep = nextIdx;
      this._speak(`In ${Math.round(distToTurn)} meters, ${step.instruction}`);
    }

    const remainingDist = Math.max(0, this.route.totalDist - this.routeProgressDist);
    const frac = this.route.totalDist > 0 ? remainingDist / this.route.totalDist : 0;
    const remainingSec = this.route.totalDuration * frac;
    const nextNext = steps[nextIdx + 1] || null;

    return {
      hasRoute: true,
      arrived: this.arrived,
      destLabel: this.route.destLabel,
      instruction: this.arrived ? `Arrived at ${this.route.destLabel}` : step?.instruction || 'Follow route',
      roadName: step?.roadName || '',
      maneuverType: this.arrived ? 'arrive' : step?.type || 'continue',
      maneuverModifier: step?.modifier || '',
      thenType: nextNext && !this.arrived ? nextNext.type : null,
      thenModifier: nextNext && !this.arrived ? nextNext.modifier : null,
      distToTurn,
      remainingDist,
      remainingSec,
      speedMps: Math.abs(this.speedMps),
      heading: this.heading,
    };
  }
}
