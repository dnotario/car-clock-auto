import { lerpAngle, shortestAngleDiff, xzBearingRad } from './geo.js';
import { matchPointToRoute, sampleRoutePoint } from './roadMatcher.js';

const MAX_FIX_AGE_SEC = 1.8;
const MAX_PLAUSIBLE_SPEED_MPS = 65; // ~145 mph
const MAX_YAW_RATE_RAD_S = 0.85; // ~49 deg/s
const FULL_DR_WINDOW_SEC = 2.2;
const DR_COAST_END_SEC = 4.5;
const TELEPORT_SNAP_METERS = 2500;
const HARD_CORRECTION_METERS = 180;
const ROUTE_FULL_SNAP_M = 18;
const ROUTE_RELEASE_M = 34;
const ROAD_FULL_SNAP_M = 14;
const ROAD_RELEASE_M = 26;
const OFF_ROUTE_REROUTE_SEC = 3.2;
const REROUTE_COOLDOWN_MS = 10_000;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function computeFixAgeSec(timestampMs, wallNowMs) {
  if (!Number.isFinite(timestampMs) || timestampMs <= 0 || !Number.isFinite(wallNowMs)) {
    return 0;
  }
  const ageSec = (wallNowMs - timestampMs) / 1000;
  if (ageSec < -0.25 || ageSec > 10) return 0;
  return clamp(ageSec, 0, MAX_FIX_AGE_SEC);
}

/**
 * Kinematic GPS dead-reckoning, map-matching (route + vector road snapping), and
 * accuracy-weighted error-correction filter.
 *
 * Bridges 0.5–1 Hz GPS fixes into smooth 60 fps road-locked vehicle motion by:
 *  - Compensating for fix pipeline latency using the hardware fix timestamp
 *  - Continuously predicting position & curved heading forward at 60 fps between fixes
 *  - Blending GPS measurement innovations using accuracy-weighted adaptive gain
 *  - Snapping position & heading onto the active route corridor or nearby vector road centerlines
 *  - Absorbing residual corrections with zero-steady-state-lag visual smoothing
 *  - Freezing heading while stationary or creeping (< 1.5 m/s) to stop stoplight spinning
 *  - Smoothly coasting to a stop if GPS drops out instead of drifting indefinitely
 */
export class GpsDeadReckoner {
  constructor() {
    this.reset(0, 0, 0, 0);
  }

  reset(x = 0, z = 0, heading = 0, speedMps = 0) {
    this.estX = x;
    this.estZ = z;
    this.estHeading = Number.isFinite(heading) ? heading : 0;
    this.estSpeedMps = Number.isFinite(speedMps) && speedMps >= 0 ? speedMps : 0;
    this.yawRate = 0;

    this.visX = x;
    this.visZ = z;
    this.visHeading = this.estHeading;

    this.steer = 0;
    this.braking = false;
    this.stationary = this.estSpeedMps < 0.7;
    this.accuracyM = 12;

    this.hasFix = false;
    this.lastFixMonoMs = null;
    this.lastRawFix = null;
    this.lastHeadingSample = null;

    // Map-matching state
    this.snapMode = 'raw';
    this.onRoute = false;
    this.routeAlongDist = null;
    this.offRouteSec = 0;
    this.lastRerouteMonoMs = -Infinity;
    this.lockedRoadId = null;
  }

  resetRoute() {
    this.onRoute = false;
    this.routeAlongDist = null;
    this.offRouteSec = 0;
    if (this.snapMode === 'route') this.snapMode = 'raw';
  }

  /**
   * Seed filter state immediately after a projection re-anchor / teleport so the very next
   * fix computes deltas and dead-reckons cleanly without an extra cold-start tick.
   */
  seedAt({ x = 0, z = 0, heading = null, speedMps = null, accuracy = 10, timestampMs = null }, nowMonoMs, wallNowMs) {
    const safeAcc = Number.isFinite(accuracy) && accuracy > 0 ? accuracy : 12;
    const initSpeed = Number.isFinite(speedMps) && speedMps >= 0 ? Math.min(speedMps, MAX_PLAUSIBLE_SPEED_MPS) : 0;
    const hasHeading = Number.isFinite(heading);
    const initHeading = hasHeading ? heading : this.estHeading;
    const ageSec = computeFixAgeSec(timestampMs, wallNowMs);

    let projX = x;
    let projZ = z;
    if (initSpeed >= 1.5 && hasHeading && ageSec > 0) {
      projX += Math.sin(initHeading) * initSpeed * ageSec;
      projZ -= Math.cos(initHeading) * initSpeed * ageSec;
    }

    this.reset(projX, projZ, initHeading, initSpeed);
    this.accuracyM = safeAcc;
    this.hasFix = true;
    this.lastFixMonoMs = nowMonoMs;
    this.lastRawFix = {
      x,
      z,
      monoMs: nowMonoMs,
      timestampMs: Number.isFinite(timestampMs) && timestampMs > 0 ? timestampMs : null,
      heading: hasHeading ? heading : null,
      speedMps: initSpeed,
      accuracy: safeAcc,
    };
    if (hasHeading && initSpeed >= 1.5) {
      this.lastHeadingSample = { heading: initHeading, monoMs: nowMonoMs, timestampMs: this.lastRawFix.timestampMs };
    }
  }

  /**
   * Ingest a projected GPS fix `{ x, z, heading, speedMps, accuracy, timestampMs }`.
   * Coordinates `(x, z)` are local tangent-plane meters (+X East, -Z North).
   * `heading` is compass radians (0 = North/-Z, +PI/2 = East/+X) or `null`.
   */
  ingestFix(fix, nowMonoMs = performance.now(), wallNowMs = Date.now()) {
    const { x, z, heading = null, speedMps = null, accuracy = 12, timestampMs = null } = fix;
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      return { accepted: false, invalid: true };
    }

    const safeAcc = Number.isFinite(accuracy) && accuracy > 0 ? accuracy : 12;
    const validTs = Number.isFinite(timestampMs) && timestampMs > 0 ? timestampMs : null;

    if (!this.hasFix) {
      this.seedAt({ x, z, heading, speedMps, accuracy: safeAcc, timestampMs: validTs }, nowMonoMs, wallNowMs);
      return { accepted: true, snapped: true, jumped: false, outlier: false };
    }

    const prevRaw = this.lastRawFix;
    // Reject strictly out-of-order stale timestamps
    if (validTs !== null && prevRaw?.timestampMs !== null && validTs < prevRaw.timestampMs) {
      return { accepted: false, stale: true, jumped: false, outlier: false };
    }

    // Determine elapsed time between measurements (prefer hardware fix timestamps when sane)
    let dtFixSec = (nowMonoMs - this.lastFixMonoMs) / 1000;
    if (validTs !== null && prevRaw?.timestampMs !== null) {
      const tsDt = (validTs - prevRaw.timestampMs) / 1000;
      if (tsDt >= 0.05 && tsDt <= 15) {
        dtFixSec = tsDt;
      }
    }
    dtFixSec = Math.max(0.05, dtFixSec);

    const distFromEst = Math.hypot(x - this.estX, z - this.estZ);
    if (distFromEst > TELEPORT_SNAP_METERS) {
      this.seedAt({ x, z, heading, speedMps, accuracy: safeAcc, timestampMs: validTs }, nowMonoMs, wallNowMs);
      return { accepted: true, snapped: true, jumped: true, outlier: false };
    }

    // Reject degraded urban-canyon multipath spikes when we recently had a tight fix
    const prevWasTight = prevRaw && prevRaw.accuracy <= 20 && (nowMonoMs - prevRaw.monoMs) < 4000;
    const maxPlausibleJump = Math.max(60, this.estSpeedMps * dtFixSec * 2.5 + 35);
    if (prevWasTight && safeAcc >= 55 && distFromEst > maxPlausibleJump) {
      return { accepted: false, outlier: true, jumped: false };
    }

    // Inter-fix displacement & derived speed/course
    const rawDx = x - prevRaw.x;
    const rawDz = z - prevRaw.z;
    const rawDist = Math.hypot(rawDx, rawDz);
    const derivedSpeed =
      dtFixSec >= 0.18 && dtFixSec <= 6.0 ? Math.min(rawDist / dtFixSec, MAX_PLAUSIBLE_SPEED_MPS) : null;

    const reportedSpeed = Number.isFinite(speedMps) && speedMps >= 0 ? Math.min(speedMps, MAX_PLAUSIBLE_SPEED_MPS) : null;
    let fixSpeed;
    if (reportedSpeed !== null) {
      fixSpeed = reportedSpeed;
    } else if (derivedSpeed !== null) {
      // Suppress pure stationary GPS wander when speed isn't provided by receiver
      fixSpeed = rawDist < 1.2 && derivedSpeed < 1.2 ? 0 : derivedSpeed;
    } else {
      fixSpeed = this.estSpeedMps * 0.8;
    }

    // Longitudinal braking detection for 3D vehicle brake lights
    if (dtFixSec >= 0.15 && dtFixSec <= 4.0) {
      const accel = (fixSpeed - this.estSpeedMps) / dtFixSec;
      this.braking = accel < -2.2 && this.estSpeedMps > 2.0;
    } else {
      this.braking = false;
    }

    // Stationary hysteresis: lock position & heading cleanly at red lights / parking
    const wasStationary = this.stationary;
    if (this.stationary) {
      const movedClearly = rawDist >= Math.max(4.5, safeAcc * 0.45) && (derivedSpeed === null || derivedSpeed >= 1.2);
      if (fixSpeed >= 1.5 || movedClearly) {
        this.stationary = false;
      }
    } else if (fixSpeed < 0.65 && (rawDist < 2.2 || (reportedSpeed !== null && reportedSpeed < 0.5))) {
      this.stationary = true;
    }

    // Smooth speed update (drop promptly when receiver explicitly reports a stop so we don't overshoot intersections)
    if (this.stationary) {
      this.estSpeedMps = 0;
    } else if (reportedSpeed !== null && reportedSpeed < 0.7) {
      this.estSpeedMps = reportedSpeed;
    } else {
      this.estSpeedMps += (fixSpeed - this.estSpeedMps) * 0.72;
    }

    // Heading & angular velocity (yaw rate) estimation — frozen below ~1.5 m/s
    let measHeading = null;
    if (!this.stationary && Math.max(fixSpeed, this.estSpeedMps) >= 1.5) {
      if (Number.isFinite(heading)) {
        measHeading = heading;
      } else if (rawDist >= 3.0) {
        measHeading = xzBearingRad(rawDx, rawDz);
      }

      if (measHeading !== null) {
        // Estimate turn rate across consecutive moving fixes for smooth curve dead reckoning
        if (this.lastHeadingSample) {
          let dtH = (nowMonoMs - this.lastHeadingSample.monoMs) / 1000;
          if (validTs !== null && this.lastHeadingSample.timestampMs !== null) {
            const tsDtH = (validTs - this.lastHeadingSample.timestampMs) / 1000;
            if (tsDtH >= 0.2 && tsDtH <= 3.0) dtH = tsDtH;
          }
          if (dtH >= 0.2 && dtH <= 2.5) {
            const dAngle = shortestAngleDiff(this.lastHeadingSample.heading, measHeading);
            const rawYaw = clamp(dAngle / dtH, -MAX_YAW_RATE_RAD_S, MAX_YAW_RATE_RAD_S);
            const cleanedYaw = Math.abs(rawYaw) < 0.03 ? 0 : rawYaw;
            this.yawRate = this.yawRate * 0.45 + cleanedYaw * 0.55;
          } else if (dtH > 2.5) {
            this.yawRate = 0;
          }
        }
        this.lastHeadingSample = { heading: measHeading, monoMs: nowMonoMs, timestampMs: validTs };

        const speedTrust = clamp((Math.max(fixSpeed, this.estSpeedMps) - 1.2) / 10, 0.35, 1.0);
        const accTrust = clamp(15 / Math.max(6, safeAcc), 0.4, 1.0);
        const kHeading = clamp(0.35 + 0.45 * speedTrust * accTrust, 0.35, 0.8);
        this.estHeading = lerpAngle(this.estHeading, measHeading, kHeading);
      }
    } else {
      this.yawRate = 0;
    }

    // Timestamp latency compensation: project the raw fix forward to "now"
    const fixAgeSec = computeFixAgeSec(validTs, wallNowMs);
    let measX = x;
    let measZ = z;
    if (!this.stationary && this.estSpeedMps >= 1.0 && fixAgeSec > 0.01) {
      const projHeading = (measHeading ?? this.estHeading) + this.yawRate * fixAgeSec * 0.5;
      measX += Math.sin(projHeading) * this.estSpeedMps * fixAgeSec;
      measZ -= Math.cos(projHeading) * this.estSpeedMps * fixAgeSec;
    }

    // Adaptive accuracy-weighted innovation update (Kalman-like alpha-beta gain)
    const errX = measX - this.estX;
    const errZ = measZ - this.estZ;
    const errDist = Math.hypot(errX, errZ);

    if (errDist > HARD_CORRECTION_METERS) {
      // Very large gap (e.g. long tunnel exit): snap cleanly instead of sliding across city blocks
      this.estX = measX;
      this.estZ = measZ;
      this.visX = measX;
      this.visZ = measZ;
      this.visHeading = this.estHeading;
    } else if (wasStationary && this.stationary) {
      // Deadband tiny GPS jitter once already stopped so the puck sits rock-solid at stoplights
      if (errDist > 3.0) {
        const kRest = clamp(10 / Math.max(8, safeAcc), 0.15, 0.35);
        this.estX += errX * kRest;
        this.estZ += errZ * kRest;
      }
    } else {
      let gain = clamp(12 / Math.max(5, safeAcc), 0.22, 0.75);
      // Ramp correction gain smoothly if we drifted significantly (e.g. post-tunnel recovery)
      if (errDist > 30) {
        const recovery = clamp((errDist - 30) / 50, 0, 1);
        gain = Math.max(gain, 0.75 + recovery * 0.18);
      }
      this.estX += errX * gain;
      this.estZ += errZ * gain;
    }

    this.accuracyM = safeAcc;
    this.lastFixMonoMs = nowMonoMs;
    this.lastRawFix = {
      x,
      z,
      monoMs: nowMonoMs,
      timestampMs: validTs,
      heading: Number.isFinite(heading) ? heading : null,
      speedMps: fixSpeed,
      accuracy: safeAcc,
    };

    return { accepted: true, snapped: false, jumped: false, outlier: false };
  }

  /**
   * Advance kinematic dead reckoning, road/route map-matching, and zero-lag visual smoothing by `dt` seconds.
   * `mapContext`: optional `{ route, isNavigating, findNearestRoad }`.
   */
  step(dt, nowMonoMs = performance.now(), mapContext = null) {
    const safeDt = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.1);

    if (!this.hasFix || this.lastFixMonoMs === null) {
      this.estSpeedMps *= Math.exp(-6 * safeDt);
      this.steer *= Math.exp(-8 * safeDt);
      this.braking = false;
      return {
        x: this.visX,
        z: this.visZ,
        heading: this.visHeading,
        speedMps: this.estSpeedMps,
        steer: this.steer,
        braking: this.braking,
        stationary: true,
        snapMode: this.snapMode,
        routeAlongDist: this.routeAlongDist,
        needsReroute: false,
      };
    }

    const sinceFixSec = Math.max(0, (nowMonoMs - this.lastFixMonoMs) / 1000);

    // Full dead reckoning through 2.2s (bridges 1 Hz / 0.5 Hz GPS seamlessly), then smooth coast to 0
    let drScale = 1;
    if (sinceFixSec > FULL_DR_WINDOW_SEC) {
      drScale = clamp(1 - (sinceFixSec - FULL_DR_WINDOW_SEC) / (DR_COAST_END_SEC - FULL_DR_WINDOW_SEC), 0, 1);
    }

    const effSpeed = this.stationary ? 0 : this.estSpeedMps * drScale;

    // Decay yaw rate over time so delayed fixes don't spiral
    this.yawRate *= Math.exp(-1.6 * safeDt);
    if (Math.abs(this.yawRate) < 0.005) this.yawRate = 0;

    const yawStep = !this.stationary && effSpeed >= 1.2 ? this.yawRate * safeDt : 0;
    const midHeading = this.estHeading + yawStep * 0.5;
    this.estHeading += yawStep;

    const stepDx = Math.sin(midHeading) * effSpeed * safeDt;
    const stepDz = -Math.cos(midHeading) * effSpeed * safeDt;
    this.estX += stepDx;
    this.estZ += stepDz;

    // Map-matching: Priority 1 = Active route corridor, Priority 2 = Vector tile road network, Priority 3 = Raw estimate
    let targetX = this.estX;
    let targetZ = this.estZ;
    let targetHeading = this.estHeading;
    let snapped = false;
    let needsReroute = false;

    const route = mapContext?.route || null;
    const isNavigating = Boolean(mapContext?.isNavigating);
    const findNearestRoad = typeof mapContext?.findNearestRoad === 'function' ? mapContext.findNearestRoad : null;

    if (route && route.points?.length >= 2) {
      const routeMatch = matchPointToRoute(route, this.estX, this.estZ, this.estHeading, {
        prevAlongDist: this.routeAlongDist,
        speedMps: effSpeed,
        wasOnRoute: this.onRoute,
      });

      if (routeMatch && routeMatch.matched) {
        this.onRoute = true;
        this.offRouteSec = 0;
        this.snapMode = 'route';
        this.lockedRoadId = null;

        // Prevent tiny backward GPS longitudinal jitter from ticking route progress backwards while moving
        let alongDist = routeMatch.alongDist;
        if (
          this.routeAlongDist !== null &&
          !this.stationary &&
          alongDist < this.routeAlongDist &&
          this.routeAlongDist - alongDist < 6.0 &&
          routeMatch.headingDiff < 1.1
        ) {
          alongDist = this.routeAlongDist;
        }
        this.routeAlongDist = alongDist;

        const sampled = sampleRoutePoint(route.points, alongDist, routeMatch.heading);
        const snapX = sampled ? sampled.x : routeMatch.x;
        const snapZ = sampled ? sampled.z : routeMatch.z;
        const snapHeading = routeMatch.heading;

        // Full 100% road lock within 18m; smooth release taper from 18m..34m so side-turns glide cleanly
        const weight =
          routeMatch.lateralDist <= ROUTE_FULL_SNAP_M
            ? 1
            : clamp(1 - (routeMatch.lateralDist - ROUTE_FULL_SNAP_M) / (ROUTE_RELEASE_M - ROUTE_FULL_SNAP_M), 0, 1);

        targetX = this.estX + (snapX - this.estX) * weight;
        targetZ = this.estZ + (snapZ - this.estZ) * weight;
        if (!this.stationary || this.lastHeadingSample === null) {
          targetHeading = lerpAngle(this.estHeading, snapHeading, weight * 0.92);
        } else {
          targetHeading = this.visHeading;
        }
        snapped = true;
      } else {
        this.onRoute = false;
        if (routeMatch) {
          this.routeAlongDist = routeMatch.alongDist;
          const clearlyOffRoute =
            routeMatch.lateralDist > 38 || (effSpeed > 2.5 && routeMatch.headingDiff > 1.9);
          if (isNavigating && effSpeed > 2.0 && clearlyOffRoute) {
            this.offRouteSec += safeDt;
            if (
              this.offRouteSec >= OFF_ROUTE_REROUTE_SEC &&
              nowMonoMs - this.lastRerouteMonoMs >= REROUTE_COOLDOWN_MS
            ) {
              needsReroute = true;
              this.lastRerouteMonoMs = nowMonoMs;
              this.offRouteSec = 0;
            }
          } else {
            this.offRouteSec = Math.max(0, this.offRouteSec - safeDt * 0.5);
          }
        }
      }
    } else {
      this.onRoute = false;
      this.routeAlongDist = null;
      this.offRouteSec = 0;
    }

    if (!snapped && findNearestRoad) {
      const roadMatch = findNearestRoad(this.estX, this.estZ, this.estHeading, {
        maxDist: ROAD_RELEASE_M,
        lockedRoadId: this.lockedRoadId,
        speedMps: effSpeed,
      });

      if (roadMatch && roadMatch.matched) {
        this.snapMode = 'road';
        this.lockedRoadId = roadMatch.roadId;

        // 100% lock within 14m (absorbs typical 3–10m GPS drift), smooth taper 14m..26m for driveways/lots
        const weight =
          roadMatch.lateralDist <= ROAD_FULL_SNAP_M
            ? 1
            : clamp(1 - (roadMatch.lateralDist - ROAD_FULL_SNAP_M) / (ROAD_RELEASE_M - ROAD_FULL_SNAP_M), 0, 1);

        targetX = this.estX + (roadMatch.x - this.estX) * weight;
        targetZ = this.estZ + (roadMatch.z - this.estZ) * weight;
        if (!this.stationary && effSpeed >= 1.5) {
          targetHeading = lerpAngle(this.estHeading, roadMatch.heading, weight * 0.88);
        } else if (this.lastHeadingSample === null) {
          targetHeading = lerpAngle(this.estHeading, roadMatch.heading, weight * 0.85);
        } else {
          // Keep heading frozen while parked/stopped at a light
          targetHeading = this.visHeading;
        }
        snapped = true;
      } else {
        this.snapMode = 'raw';
        this.lockedRoadId = null;
      }
    } else if (!snapped) {
      this.snapMode = 'raw';
      this.lockedRoadId = null;
    }

    // Velocity-matched visual smoothing: advance visual pose by the kinematic step along the
    // active travel direction so steady-state lag is 0m, while lateral road snaps & GPS corrections glide in.
    const visMoveHeading = snapped ? targetHeading : midHeading;
    this.visX += Math.sin(visMoveHeading) * effSpeed * safeDt;
    this.visZ -= Math.cos(visMoveHeading) * effSpeed * safeDt;
    if (!snapped) {
      this.visHeading += yawStep;
    }

    const posAlpha = 1 - Math.exp(-9.0 * safeDt);
    const hdgAlpha = 1 - Math.exp(-8.5 * safeDt);
    this.visX += (targetX - this.visX) * posAlpha;
    this.visZ += (targetZ - this.visZ) * posAlpha;
    this.visHeading = lerpAngle(this.visHeading, targetHeading, hdgAlpha);

    const headingErr = shortestAngleDiff(this.visHeading, targetHeading);
    const targetSteer = this.stationary ? 0 : clamp(this.yawRate * 1.4 + headingErr * 2.0, -1, 1);
    this.steer += (targetSteer - this.steer) * (1 - Math.exp(-10 * safeDt));

    return {
      x: this.visX,
      z: this.visZ,
      heading: this.visHeading,
      speedMps: effSpeed,
      steer: this.steer,
      braking: this.braking && effSpeed > 0.5,
      stationary: this.stationary || effSpeed < 0.1,
      snapMode: this.snapMode,
      routeAlongDist: this.routeAlongDist,
      needsReroute,
    };
  }
}
