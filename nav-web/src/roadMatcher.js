import { lerpAngle, shortestAngleDiff, xzBearingRad } from './geo.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Sample a point and smooth tangent heading at arc-length `dist` along a route points array.
 */
export function sampleRoutePoint(points, dist, fallbackHeading = 0) {
  if (!points || points.length === 0) return null;
  if (points.length === 1) {
    return { x: points[0].x, z: points[0].z, heading: fallbackHeading };
  }
  if (dist <= 0) {
    return {
      x: points[0].x,
      z: points[0].z,
      heading: xzBearingRad(points[1].x - points[0].x, points[1].z - points[0].z),
    };
  }
  const last = points[points.length - 1];
  if (dist >= last.cumDist) {
    const prev = points[points.length - 2];
    return {
      x: last.x,
      z: last.z,
      heading: xzBearingRad(last.x - prev.x, last.z - prev.z),
    };
  }

  let lo = 0;
  let hi = points.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].cumDist <= dist) lo = mid;
    else hi = mid;
  }
  const a = points[lo];
  const b = points[hi];
  const segLen = Math.max(1e-4, b.cumDist - a.cumDist);
  const t = clamp((dist - a.cumDist) / segLen, 0, 1);
  return {
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
    heading: xzBearingRad(b.x - a.x, b.z - a.z),
  };
}

/**
 * Compute a smooth tangent heading along a polyline around segment `segIdx` at parameter `t`
 * in travel direction `dir` (+1 forward along vertex order, -1 reverse).
 */
function smoothPolylineHeading(pts, segIdx, t, dir, baseHeading) {
  const a = pts[segIdx];
  const b = pts[segIdx + 1];
  const segLen = Math.hypot(b.x - a.x, b.z - a.z);
  const lookDist = 5.0;

  if (dir >= 0) {
    const rem = segLen * (1 - t);
    if (rem >= lookDist || segIdx + 2 >= pts.length) return baseHeading;
    const next = pts[segIdx + 2];
    const ndx = next.x - b.x;
    const ndz = next.z - b.z;
    if (ndx * ndx + ndz * ndz < 0.25) return baseHeading;
    const nextH = xzBearingRad(ndx, ndz);
    if (Math.abs(shortestAngleDiff(baseHeading, nextH)) > 1.25) return baseHeading;
    const blend = clamp(1 - rem / lookDist, 0, 0.55);
    return lerpAngle(baseHeading, nextH, blend);
  }

  const rem = segLen * t;
  if (rem >= lookDist || segIdx - 1 < 0) return baseHeading;
  const prev = pts[segIdx - 1];
  const pdx = prev.x - a.x;
  const pdz = prev.z - a.z;
  if (pdx * pdx + pdz * pdz < 0.25) return baseHeading;
  const nextH = xzBearingRad(pdx, pdz);
  if (Math.abs(shortestAngleDiff(baseHeading, nextH)) > 1.25) return baseHeading;
  const blend = clamp(1 - rem / lookDist, 0, 0.55);
  return lerpAngle(baseHeading, nextH, blend);
}

/**
 * Project `(x, z)` onto an active navigation route polyline with forward-window continuity
 * and heading-alignment gating so cloverleafs, overpasses, and side streets don't hijack progress.
 */
export function matchPointToRoute(route, x, z, headingRad, options = {}) {
  const pts = route?.points;
  if (!pts || pts.length < 2) return null;

  const {
    prevAlongDist = null,
    speedMps = 0,
    wasOnRoute = false,
  } = options;

  const maxLateral = wasOnRoute ? 34 : 26;
  const maxHeadingDiff = wasOnRoute ? 1.45 : 1.15;
  const moving = speedMps >= 2.0;

  const scan = (minAlong, maxAlong) => {
    let best = null;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (minAlong !== null && b.cumDist < minAlong) continue;
      if (maxAlong !== null && a.cumDist > maxAlong) break;

      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const lenSq = dx * dx + dz * dz;
      if (lenSq < 1e-4) continue;
      const len = Math.sqrt(lenSq);
      const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / lenSq, 0, 1);
      const px = a.x + dx * t;
      const pz = a.z + dz * t;
      const lateralDist = Math.hypot(x - px, z - pz);
      const alongDist = a.cumDist + len * t;
      const segHeading = xzBearingRad(dx, dz);
      const headingDiff = Math.abs(shortestAngleDiff(headingRad, segHeading));

      let score = lateralDist;
      if (moving) score += headingDiff * 14;
      if (prevAlongDist !== null && alongDist < prevAlongDist - 8) {
        score += 10 + Math.min(20, (prevAlongDist - alongDist) * 0.25);
      }

      if (!best || score < best.score) {
        best = {
          score,
          x: px,
          z: pz,
          segHeading,
          lateralDist,
          alongDist,
          headingDiff,
          segIdx: i,
          t,
        };
      }
    }
    return best;
  };

  let candidate = null;
  if (prevAlongDist !== null && Number.isFinite(prevAlongDist)) {
    const windowBack = 35;
    const windowFwd = Math.max(180, speedMps * 8);
    candidate = scan(Math.max(0, prevAlongDist - windowBack), prevAlongDist + windowFwd);
    if (!candidate || candidate.lateralDist > 45) {
      const globalBest = scan(null, null);
      if (globalBest && (!candidate || globalBest.lateralDist + 8 < candidate.lateralDist)) {
        candidate = globalBest;
      }
    }
  } else {
    candidate = scan(null, null);
  }

  if (!candidate) return null;

  const headingOk = !moving || candidate.headingDiff <= maxHeadingDiff;
  const matched = candidate.lateralDist <= maxLateral && headingOk;

  // Smooth heading with a short lookahead along the route curve
  const lookSample = sampleRoutePoint(pts, Math.min(route.totalDist ?? pts[pts.length - 1].cumDist, candidate.alongDist + 7), candidate.segHeading);
  const smoothHeading = lookSample && Math.abs(shortestAngleDiff(candidate.segHeading, lookSample.heading)) < 1.2
    ? lerpAngle(candidate.segHeading, lookSample.heading, 0.35)
    : candidate.segHeading;

  return {
    matched,
    x: candidate.x,
    z: candidate.z,
    heading: smoothHeading,
    lateralDist: candidate.lateralDist,
    alongDist: candidate.alongDist,
    headingDiff: candidate.headingDiff,
  };
}

/**
 * Snap a position `(x, z)` + heading onto the best compatible road centerline from loaded
 * vector map tiles, using heading alignment, road-class priors, and intersection hysteresis.
 */
export function matchPointToRoads(roads, x, z, headingRad, options = {}) {
  if (!roads || roads.length === 0) return null;

  const {
    maxDist = 26,
    lockedRoadId = null,
    speedMps = 0,
  } = options;

  const moving = speedMps >= 1.8;
  const fastMoving = speedMps >= 2.5;
  let best = null;

  for (let rIdx = 0; rIdx < roads.length; rIdx++) {
    const road = roads[rIdx];
    const pts = road?.pts;
    if (!pts || pts.length < 2) continue;

    // Fast AABB reject when tile builder precomputed road bounds
    if (
      road.minX !== undefined &&
      (x < road.minX - maxDist || x > road.maxX + maxDist || z < road.minZ - maxDist || z > road.maxZ + maxDist)
    ) {
      continue;
    }

    const roadId = road.id ?? rIdx;
    const isLocked = lockedRoadId !== null && lockedRoadId === roadId;
    const effectiveMaxDist = isLocked ? maxDist + 4 : maxDist;

    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const lenSq = dx * dx + dz * dz;
      if (lenSq < 1e-4) continue;

      const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / lenSq, 0, 1);
      const px = a.x + dx * t;
      const pz = a.z + dz * t;
      const lateralDist = Math.hypot(x - px, z - pz);
      if (lateralDist > effectiveMaxDist) continue;

      const fwdHeading = xzBearingRad(dx, dz);
      const revHeading = fwdHeading + Math.PI;
      const diffFwd = Math.abs(shortestAngleDiff(headingRad, fwdHeading));
      const diffRev = Math.abs(shortestAngleDiff(headingRad, revHeading));
      const useFwd = diffFwd <= diffRev;
      const orientedHeading = useFwd ? fwdHeading : revHeading;
      const headingDiff = useFwd ? diffFwd : diffRev;

      // Reject near-perpendicular cross-streets while actively moving unless right in the junction
      if (fastMoving && headingDiff > 1.05 && lateralDist > 5.0) continue;

      let score = lateralDist;
      score += moving ? headingDiff * 18 : headingDiff * 3.5;
      if (road.cls === 'service') score += 4.5;
      if (isLocked) score -= 3.5;
      if (road.tier === 'highway' && speedMps >= 16) score -= 2.0;

      if (!best || score < best.score) {
        best = {
          score,
          x: px,
          z: pz,
          pts,
          segIdx: i,
          t,
          dir: useFwd ? 1 : -1,
          orientedHeading,
          lateralDist,
          headingDiff,
          roadId,
          tier: road.tier || 'local',
          cls: road.cls || '',
          width: road.width || 7,
        };
      }
    }
  }

  if (!best) return null;

  const heading = smoothPolylineHeading(best.pts, best.segIdx, best.t, best.dir, best.orientedHeading);
  return {
    matched: true,
    x: best.x,
    z: best.z,
    heading,
    lateralDist: best.lateralDist,
    headingDiff: best.headingDiff,
    roadId: best.roadId,
    tier: best.tier,
    cls: best.cls,
    width: best.width,
  };
}
