import * as THREE from 'three';
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import earcut from 'earcut';
import { latLonToTile, tilePointToLatLon } from './geo.js';
import { matchPointToRoads } from './roadMatcher.js';
import {
  createBuildingEdgeMaterial,
  createBuildingMaterial,
  createParkMaterial,
  createRoadTextures,
  createRoofMaterial,
  createTreeCanopyMaterial,
  createWaterMaterial,
} from './themes.js';
import {
  buildConiferTreeGeos,
  buildDeciduousTreeGeos,
  buildDesertTreeGeos,
  buildPalmTreeGeos,
  buildPnwFirTreeGeos,
  buildTreeLod1Geos,
  getRegionalBiome,
  pickBiomeSpecies,
} from './trees.js';

const TILE_ZOOM = 14;
const TILE_RADIUS = 1; // 3x3 z14 grid (~2.5km x 2.5km)

const ROAD_SPECS = {
  motorway: { width: 15.2, sidewalk: 0.0, curb: 1.6, tier: 'highway', crosswalk: false },
  trunk: { width: 13.4, sidewalk: 2.2, curb: 1.2, tier: 'highway', crosswalk: true },
  primary: { width: 11.4, sidewalk: 3.4, curb: 0.9, tier: 'major', crosswalk: true },
  secondary: { width: 9.8, sidewalk: 3.2, curb: 0.85, tier: 'major', crosswalk: true },
  tertiary: { width: 8.4, sidewalk: 2.8, curb: 0.8, tier: 'major', crosswalk: true },
  minor: { width: 6.6, sidewalk: 2.4, curb: 0.7, tier: 'local', crosswalk: true },
  service: { width: 4.5, sidewalk: 1.4, curb: 0.5, tier: 'local', crosswalk: false },
  track: { width: 3.0, sidewalk: 0.0, curb: 0.0, tier: 'local', crosswalk: false },
  path: { width: 2.0, sidewalk: 0.0, curb: 0.0, tier: 'local', crosswalk: false },
};

const LABEL_CLASSES = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor']);

function coordHash(x, z) {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function signedAreaMVT(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += (ring[j].x - ring[i].x) * (ring[i].y + ring[j].y);
  }
  return area * 0.5;
}

function classifyRings(rings) {
  const polygons = [];
  let current = null;
  for (const ring of rings) {
    if (ring.length < 3) continue;
    const area = signedAreaMVT(ring);
    if (area === 0) continue;
    if (area > 0 || !current) {
      current = { outer: ring, holes: [] };
      polygons.push(current);
    } else {
      current.holes.push(ring);
    }
  }
  return polygons;
}

/**
 * Chaikin corner-cutting curve smoothing for OSM water polygons.
 * Keeps vertices pinned along MVT tile boundaries (x/y <= 3 or >= extent - 3)
 * so adjacent tiles stitch seamlessly with zero cracks while interior shorelines become silky smooth!
 */
function smoothWaterRingChaikin(mvtRing, extent, iterations = 2) {
  if (mvtRing.length < 4) return mvtRing;
  const isPinned = (p) => p.x <= 3 || p.x >= extent - 3 || p.y <= 3 || p.y >= extent - 3;

  let pts = mvtRing.slice();
  // Remove closing duplicate if present
  if (pts.length > 2 && pts[0].x === pts[pts.length - 1].x && pts[0].y === pts[pts.length - 1].y) {
    pts.pop();
  }

  for (let iter = 0; iter < iterations; iter++) {
    if (pts.length > 480) break;
    const next = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % n];
      const pinA = isPinned(a);
      const pinB = isPinned(b);
      if (pinA && pinB) {
        next.push(a);
      } else {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 12) {
          next.push(a);
        } else {
          if (pinA) {
            next.push(a);
          } else {
            next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
          }
          if (!pinB) {
            next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
          }
        }
      }
    }
    pts = next;
  }
  return pts;
}

class MeshBuilder {
  constructor(hasUV = false) {
    this.pos = [];
    this.norm = [];
    this.uv = hasUV ? [] : null;
  }

  addTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, uvs = null) {
    this.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    this.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    if (this.uv) {
      if (uvs) this.uv.push(...uvs);
      else this.uv.push(0, 0, 1, 0, 1, 1);
    }
  }

  addQuad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, uvs = null) {
    if (uvs) {
      this.addTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, [
        uvs[0], uvs[1], uvs[2], uvs[3], uvs[4], uvs[5],
      ]);
      this.addTri(ax, ay, az, cx, cy, cz, dx, dy, dz, nx, ny, nz, [
        uvs[0], uvs[1], uvs[4], uvs[5], uvs[6], uvs[7],
      ]);
    } else {
      this.addTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz);
      this.addTri(ax, ay, az, cx, cy, cz, dx, dy, dz, nx, ny, nz);
    }
  }

  build() {
    if (this.pos.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.norm, 3));
    if (this.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.computeBoundingSphere();
    return geo;
  }
}

/** Outward-facing CCW vertical-AO architectural building wall builder */
class BuildingWallBuilder {
  constructor() {
    this.pos = [];
    this.norm = [];
    this.heightRatio = [];
    this.tint = [];
  }

  addWallQuad(ax, ay0, az, bx, by0, bz, topY, nx, nz, tint) {
    this.pos.push(
      ax, ay0, az,
      bx, topY, bz,
      bx, by0, bz,
      ax, ay0, az,
      ax, topY, az,
      bx, topY, bz
    );
    this.norm.push(
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz
    );
    this.heightRatio.push(0, 1, 0, 0, 1, 1);
    this.tint.push(tint, tint, tint, tint, tint, tint);
  }

  build() {
    if (this.pos.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.norm, 3));
    geo.setAttribute('aHeightRatio', new THREE.Float32BufferAttribute(this.heightRatio, 1));
    geo.setAttribute('aTint', new THREE.Float32BufferAttribute(this.tint, 1));
    geo.computeBoundingSphere();
    return geo;
  }
}

function addFlatPolygon(builder, ringsXZ, y) {
  const flat = [];
  const holes = [];
  for (let r = 0; r < ringsXZ.length; r++) {
    const ring = ringsXZ[r];
    if (r > 0) holes.push(flat.length / 2);
    for (let i = 0; i < ring.length; i++) {
      flat.push(ring[i].x, ring[i].z);
    }
  }
  const indices = earcut(flat, holes.length ? holes : undefined, 2);
  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 2;
    const i1 = indices[i + 1] * 2;
    const i2 = indices[i + 2] * 2;
    const ax = flat[i0], az = flat[i0 + 1];
    const bx = flat[i1], bz = flat[i1 + 1];
    const cx = flat[i2], cz = flat[i2 + 1];
    const crossY = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    if (crossY >= 0) {
      builder.addTri(ax, y, az, bx, y, bz, cx, y, cz, 0, 1, 0);
    } else {
      builder.addTri(ax, y, az, cx, y, cz, bx, y, bz, 0, 1, 0);
    }
  }
}

function addRoundCap(builder, cx, cz, radius, y, segs = 22) {
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    builder.addTri(
      cx, y, cz,
      cx + Math.cos(a1) * radius, y, cz + Math.sin(a1) * radius,
      cx + Math.cos(a0) * radius, y, cz + Math.sin(a0) * radius,
      0, 1, 0
    );
  }
}

/**
 * Centripetal Catmull-Rom (alpha = 0.5) evaluation on XZ plane.
 * Mathematically guaranteed to never loop, cusp, or overshoot uneven OSM vertex spacing,
 * while interpolating EVERY original vertex accurately.
 */
function evalCatmullRomXZ(p0, p1, p2, p3, u) {
  const distPow = (a, b) => Math.pow(Math.max(1e-4, Math.hypot(b.x - a.x, b.z - a.z)), 0.5);
  const t0 = 0;
  const t1 = t0 + distPow(p0, p1);
  const t2 = t1 + distPow(p1, p2);
  const t3 = t2 + distPow(p2, p3);
  const t = t1 + (t2 - t1) * u;

  const lerpPt = (a, b, ta, tb) => {
    const d = tb - ta;
    if (d < 1e-6) return a;
    const w = (t - ta) / d;
    return { x: a.x + (b.x - a.x) * w, z: a.z + (b.z - a.z) * w };
  };

  const A1 = lerpPt(p0, p1, t0, t1);
  const A2 = lerpPt(p1, p2, t1, t2);
  const A3 = lerpPt(p2, p3, t2, t3);
  const B1 = lerpPt(A1, A2, t0, t2);
  const B2 = lerpPt(A2, A3, t1, t3);
  return lerpPt(B1, B2, t1, t2);
}

/**
 * Curvature-adaptive centripetal Catmull-Rom spline for roads, roundabouts, and freeway ramps.
 * Straightaways stay lean (0 extra vertices), while bends/roundabouts get silky ~2m arcs!
 */
function smoothRoadCurve(rawPts, { closed = false, density = 1.0 } = {}) {
  if (rawPts.length < 3) return rawPts;
  const clean = [rawPts[0]];
  for (let i = 1; i < rawPts.length; i++) {
    const prev = clean[clean.length - 1];
    if (Math.hypot(rawPts[i].x - prev.x, rawPts[i].z - prev.z) > 0.2) {
      clean.push(rawPts[i]);
    }
  }
  if (clean.length < 3) return clean;

  const isClosed =
    closed ||
    (clean.length >= 4 &&
      Math.hypot(clean[0].x - clean[clean.length - 1].x, clean[0].z - clean[clean.length - 1].z) < 1.6);

  const pts = isClosed && Math.hypot(clean[0].x - clean[clean.length - 1].x, clean[0].z - clean[clean.length - 1].z) < 1.6
    ? clean.slice(0, -1)
    : clean;
  const n = pts.length;
  if (n < 3) return rawPts;

  const getPt = (idx) => {
    if (isClosed) return pts[((idx % n) + n) % n];
    if (idx < 0) {
      return { x: pts[0].x * 2 - pts[1].x, z: pts[0].z * 2 - pts[1].z };
    }
    if (idx >= n) {
      return { x: pts[n - 1].x * 2 - pts[n - 2].x, z: pts[n - 1].z * 2 - pts[n - 2].z };
    }
    return pts[idx];
  };

  const turnAngleAt = (idx) => {
    const a = getPt(idx - 1);
    const b = getPt(idx);
    const c = getPt(idx + 1);
    const d1x = b.x - a.x;
    const d1z = b.z - a.z;
    const d2x = c.x - b.x;
    const d2z = c.z - b.z;
    const l1 = Math.hypot(d1x, d1z);
    const l2 = Math.hypot(d2x, d2z);
    if (l1 < 0.25 || l2 < 0.25) return 0;
    const dot = Math.max(-1, Math.min(1, (d1x * d2x + d1z * d2z) / (l1 * l2)));
    return Math.acos(dot);
  };

  const out = [];
  const segCount = isClosed ? n : n - 1;
  for (let i = 0; i < segCount; i++) {
    const p0 = getPt(i - 1);
    const p1 = getPt(i);
    const p2 = getPt(i + 1);
    const p3 = getPt(i + 2);
    const segLen = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    if (i === 0) out.push(p1);
    if (segLen < 0.3) {
      out.push(p2);
      continue;
    }

    const ang1 = isClosed || i > 0 ? turnAngleAt(i) : 0;
    const ang2 = isClosed || i + 1 < n - 1 ? turnAngleAt(i + 1) : 0;
    const maxAng = Math.max(ang1, ang2);

    // Keep sharp 90-degree city grid turns crisp; spline smooth bends, ramps, and roundabouts
    let steps = 1;
    if (maxAng >= 0.04 && (isClosed || maxAng < 1.38)) {
      const byAngle = Math.ceil((maxAng / 0.085) * density);
      const byLen = Math.max(2, Math.ceil(segLen / (isClosed ? 1.4 : 2.2)));
      steps = Math.max(2, Math.min(16, byAngle, byLen));
    }

    for (let s = 1; s < steps; s++) {
      out.push(evalCatmullRomXZ(p0, p1, p2, p3, s / steps));
    }
    out.push(p2);
  }
  return out;
}

/**
 * Stitch same-class / same-width OSM road fragments meeting at shared nodes inside a tile
 * (e.g. a 4-arc roundabout or a multi-way curved freeway ramp) BEFORE Catmull-Rom splining,
 * picking the smoothest tangent continuation pair even at degree-3+ roundabout junctions!
 */
function stitchRoadChains(items) {
  const byKey = new Map();
  for (const it of items) {
    let arr = byKey.get(it.key);
    if (!arr) {
      arr = [];
      byKey.set(it.key, arr);
    }
    arr.push(it);
  }

  const snapKey = (p) => `${Math.round(p.x / 0.45)},${Math.round(p.z / 0.45)}`;
  const stitched = [];

  for (const group of byKey.values()) {
    if (group.length <= 1) {
      for (const g of group) stitched.push(g);
      continue;
    }

    const chains = group.map((item, idx) => ({
      id: idx,
      alive: true,
      item,
      pts: item.pts.slice(),
      startPinned: item.startPinned,
      endPinned: item.endPinned,
    }));

    const rebuildBuckets = () => {
      const buckets = new Map();
      const addEnd = (chain, end) => {
        const pt = end === 'start' ? chain.pts[0] : chain.pts[chain.pts.length - 1];
        const bk = snapKey(pt);
        let list = buckets.get(bk);
        if (!list) {
          list = [];
          buckets.set(bk, list);
        }
        list.push({ chain, end });
      };
      for (const c of chains) {
        if (!c.alive || c.pts.length < 2) continue;
        if (c.pts.length >= 4 && Math.hypot(c.pts[0].x - c.pts[c.pts.length - 1].x, c.pts[0].z - c.pts[c.pts.length - 1].z) < 0.8) {
          continue;
        }
        addEnd(c, 'start');
        addEnd(c, 'end');
      }
      return buckets;
    };

    const scorePair = (a, b) => {
      const isOneway = a.chain.item.isOneway;
      let first = null;
      let second = null;
      let revFirst = false;
      let revSecond = false;
      if (a.end === 'end' && b.end === 'start') {
        first = a.chain;
        second = b.chain;
      } else if (b.end === 'end' && a.end === 'start') {
        first = b.chain;
        second = a.chain;
      } else if (!isOneway && a.end === 'end' && b.end === 'end') {
        first = a.chain;
        second = b.chain;
        revSecond = true;
      } else if (!isOneway && a.end === 'start' && b.end === 'start') {
        first = a.chain;
        second = b.chain;
        revFirst = true;
      } else {
        return null;
      }
      const pA = revFirst ? first.pts.slice().reverse() : first.pts;
      const pB = revSecond ? second.pts.slice().reverse() : second.pts;
      const v1x = pA[pA.length - 1].x - pA[pA.length - 2].x;
      const v1z = pA[pA.length - 1].z - pA[pA.length - 2].z;
      const v2x = pB[1].x - pB[0].x;
      const v2z = pB[1].z - pB[0].z;
      const l1 = Math.hypot(v1x, v1z);
      const l2 = Math.hypot(v2x, v2z);
      if (l1 < 0.1 || l2 < 0.1) return null;
      const dot = (v1x * v2x + v1z * v2z) / (l1 * l2);
      return { first, second, pA, pB, revFirst, revSecond, dot };
    };

    let mergedAny = true;
    let safety = 0;
    while (mergedAny && safety++ < 28) {
      mergedAny = false;
      const buckets = rebuildBuckets();
      for (const list of buckets.values()) {
        if (list.length < 2) continue;
        // For degree-2 nodes allow bends up to ~115 deg; for degree-3+ nodes only merge smooth tangent continuations (> ~55 deg)
        const minDot = list.length === 2 ? -0.42 : 0.45;
        let best = null;
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i];
            const b = list[j];
            if (!a.chain.alive || !b.chain.alive || a.chain === b.chain) continue;
            const cand = scorePair(a, b);
            if (cand && cand.dot >= minDot && (!best || cand.dot > best.dot)) {
              best = cand;
            }
          }
        }
        if (!best) continue;
        best.first.pts = best.pA.concat(best.pB.slice(1));
        best.first.startPinned = best.revFirst ? best.first.endPinned : best.first.startPinned;
        best.first.endPinned = best.revSecond ? best.second.startPinned : best.second.endPinned;
        best.second.alive = false;
        mergedAny = true;
      }
    }

    for (const c of chains) {
      if (!c.alive) continue;
      stitched.push({
        ...c.item,
        pts: c.pts,
        startPinned: c.startPinned,
        endPinned: c.endPinned,
      });
    }
  }
  return stitched;
}

/** Deduplicate near-identical points and compute per-vertex elevation profile (with smooth bridge end ramps) */
function prepareRibbonPath(rawPts, baseY, taperOpts = null) {
  if (rawPts.length < 2) return null;
  const pts = [rawPts[0]];
  for (let i = 1; i < rawPts.length; i++) {
    const p = pts[pts.length - 1];
    if (Math.hypot(rawPts[i].x - p.x, rawPts[i].z - p.z) > 0.14) pts.push(rawPts[i]);
  }
  if (pts.length < 2) return null;

  const n = pts.length;
  const dists = new Float64Array(n);
  for (let i = 1; i < n; i++) {
    dists[i] = dists[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
  }
  const totalLen = dists[n - 1];
  const ys = new Float64Array(n);

  if (taperOpts && taperOpts.bridgeDelta > 0.001 && totalLen > 2) {
    const { groundY, bridgeDelta, taperStart, taperEnd } = taperOpts;
    const rampDist = Math.min(11.0, totalLen * 0.35);
    const smooth = (t) => {
      const c = Math.max(0, Math.min(1, t));
      return c * c * (3 - 2 * c);
    };
    for (let i = 0; i < n; i++) {
      let f = 1.0;
      if (taperStart && dists[i] < rampDist) {
        f = Math.min(f, smooth(dists[i] / rampDist));
      }
      if (taperEnd && totalLen - dists[i] < rampDist) {
        f = Math.min(f, smooth((totalLen - dists[i]) / rampDist));
      }
      ys[i] = groundY + bridgeDelta * f;
    }
  } else {
    ys.fill(baseY);
  }

  const isClosed = n >= 4 && Math.hypot(pts[0].x - pts[n - 1].x, pts[0].z - pts[n - 1].z) < 0.9;
  return { pts, ys, dists, totalLen, isClosed };
}

/**
 * Bowtie-safe miter + smooth round-join offset solver.
 * Guarantees ZERO inverted quads (-Y back-face holes) on tight turns/short segments,
 * and emits outer radial arc fan geometry wherever corners bend sharply.
 */
function emitBowtieSafeRibbon(builder, path, width, { textured = false, capStart = false, capEnd = false, capBuilder = null, capYOffset = -0.002 } = {}) {
  const { pts, ys, dists, isClosed } = path;
  const n = pts.length;
  const half = width * 0.5;

  const segs = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x;
    const dz = pts[i + 1].z - pts[i].z;
    const len = Math.hypot(dx, dz) || 1;
    segs.push({ ux: dx / len, uz: dz / len, nx: -dz / len, nz: dx / len, len });
  }

  // Per-segment left/right start & end points so inner edges stay safely clamped and outer edges never spike
  const segL0 = new Array(segs.length);
  const segR0 = new Array(segs.length);
  const segL1 = new Array(segs.length);
  const segR1 = new Array(segs.length);

  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const a = pts[i];
    const b = pts[i + 1];
    segL0[i] = { x: a.x + s.nx * half, z: a.z + s.nz * half };
    segR0[i] = { x: a.x - s.nx * half, z: a.z - s.nz * half };
    segL1[i] = { x: b.x + s.nx * half, z: b.z + s.nz * half };
    segR1[i] = { x: b.x - s.nx * half, z: b.z - s.nz * half };
  }

  const joinCount = isClosed ? segs.length : segs.length - 1;
  const outerFans = []; // { cx, cz, y, v, side, a0, a1 }

  for (let j = 0; j < joinCount; j++) {
    const iPrev = j;
    const iNext = (j + 1) % segs.length;
    const vIdx = isClosed && iNext === 0 ? 0 : iNext;
    const p = pts[vIdx];
    const s0 = segs[iPrev];
    const s1 = segs[iNext];

    const dot = Math.max(-1, Math.min(1, s0.nx * s1.nx + s0.nz * s1.nz));
    // Nearly collinear: exact average normal miter
    if (dot > 0.9992) continue;

    // Cross > 0 means turning right (left side is outer, right side is inner)
    const cross = s0.ux * s1.uz - s0.uz * s1.ux;
    const ax = s0.nx + s1.nx;
    const az = s0.nz + s1.nz;
    const alen = Math.hypot(ax, az);

    if (dot > 0.88 && alen > 0.15) {
      // Gentle bend (< ~28 deg): clean clamped miter with anti-bowtie inner guard
      const mx = ax / alen;
      const mz = az / alen;
      const mDot = Math.max(0.55, mx * s1.nx + mz * s1.nz);
      const rawScale = 1.0 / mDot;
      const minLen = Math.min(s0.len, s1.len);
      // Anti-bowtie limit: miter slide along segment tangent must stay < 42% of shorter segment
      const tanHalf = Math.sqrt(Math.max(0, 1 - mDot * mDot)) / mDot;
      const maxScaleByLen = tanHalf > 1e-4 ? Math.max(1.0, (minLen * 0.42) / (half * tanHalf)) : 1.32;
      const scale = Math.min(1.32, rawScale, maxScaleByLen);

      const lx = p.x + mx * half * scale;
      const lz = p.z + mz * half * scale;
      const rx = p.x - mx * half * scale;
      const rz = p.z - mz * half * scale;

      segL1[iPrev] = { x: lx, z: lz };
      segL0[iNext] = { x: lx, z: lz };
      segR1[iPrev] = { x: rx, z: rz };
      segR0[iNext] = { x: rx, z: rz };
    } else {
      // Sharper bend: keep segment ends perpendicular (ZERO inner bowtie ever!) + add smooth round outer fan!
      const isLeftOuter = cross > 0;
      const n0x = isLeftOuter ? s0.nx : -s0.nx;
      const n0z = isLeftOuter ? s0.nz : -s0.nz;
      const n1x = isLeftOuter ? s1.nx : -s1.nx;
      const n1z = isLeftOuter ? s1.nz : -s1.nz;
      outerFans.push({
        cx: p.x,
        cz: p.z,
        y: ys[vIdx],
        v: dists[vIdx] / 18,
        uEdge: isLeftOuter ? 0 : 1,
        n0x,
        n0z,
        n1x,
        n1z,
      });

      // Also fill the inner overlap wedge cleanly with a subtle round center bridge so no hairline crack appears
      if (alen > 0.15) {
        const mx = ax / alen;
        const mz = az / alen;
        const mDot = Math.max(0.65, mx * s1.nx + mz * s1.nz);
        const minLen = Math.min(s0.len, s1.len);
        const tanHalf = Math.sqrt(Math.max(0, 1 - mDot * mDot)) / mDot;
        if (half * tanHalf < minLen * 0.36) {
          // Safe to weld the inner side cleanly too!
          const scale = Math.min(1.22, 1.0 / mDot);
          if (isLeftOuter) {
            const rx = p.x - mx * half * scale;
            const rz = p.z - mz * half * scale;
            segR1[iPrev] = { x: rx, z: rz };
            segR0[iNext] = { x: rx, z: rz };
          } else {
            const lx = p.x + mx * half * scale;
            const lz = p.z + mz * half * scale;
            segL1[iPrev] = { x: lx, z: lz };
            segL0[iNext] = { x: lx, z: lz };
          }
        }
      }
    }
  }

  // Emit all segment quads with guaranteed upward +Y winding check (zero inverted triangles ever!)
  const pushUpTri = (ax, ay, az, bx, by, bz, cx, cy, cz, uvs) => {
    const crossY = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    if (Math.abs(crossY) < 1e-6) return;
    if (crossY > 0) {
      builder.addTri(ax, ay, az, bx, by, bz, cx, cy, cz, 0, 1, 0, uvs);
    } else {
      builder.addTri(
        ax, ay, az, cx, cy, cz, bx, by, bz, 0, 1, 0,
        uvs ? [uvs[0], uvs[1], uvs[4], uvs[5], uvs[2], uvs[3]] : null
      );
    }
  };

  for (let i = 0; i < segs.length; i++) {
    const y0 = ys[i];
    const y1 = ys[i + 1];
    const l0 = segL0[i];
    const l1 = segL1[i];
    const r1 = segR1[i];
    const r0 = segR0[i];
    if (textured) {
      const v0 = dists[i] / 18;
      const v1 = dists[i + 1] / 18;
      pushUpTri(l0.x, y0, l0.z, l1.x, y1, l1.z, r1.x, y1, r1.z, [0, v0, 0, v1, 1, v1]);
      pushUpTri(l0.x, y0, l0.z, r1.x, y1, r1.z, r0.x, y0, r0.z, [0, v0, 1, v1, 1, v0]);
    } else {
      pushUpTri(l0.x, y0, l0.z, l1.x, y1, l1.z, r1.x, y1, r1.z, null);
      pushUpTri(l0.x, y0, l0.z, r1.x, y1, r1.z, r0.x, y0, r0.z, null);
    }
  }

  // Emit smooth radial arc fans on sharp bends
  for (const fan of outerFans) {
    const a0 = Math.atan2(fan.n0z, fan.n0x);
    let a1 = Math.atan2(fan.n1z, fan.n1x);
    let diff = a1 - a0;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const steps = Math.max(3, Math.min(8, Math.ceil(Math.abs(diff) / 0.22)));
    for (let s = 0; s < steps; s++) {
      const angA = a0 + (diff * s) / steps;
      const angB = a0 + (diff * (s + 1)) / steps;
      const ax = fan.cx + Math.cos(angA) * half;
      const az = fan.cz + Math.sin(angA) * half;
      const bx = fan.cx + Math.cos(angB) * half;
      const bz = fan.cz + Math.sin(angB) * half;
      const uvs = textured ? [0.5, fan.v, fan.uEdge, fan.v, fan.uEdge, fan.v] : null;
      pushUpTri(fan.cx, fan.y, fan.z, ax, fan.y, az, bx, fan.y, bz, uvs);
    }
  }

  // Smooth 22-segment round end caps (seals every bridge seam, ramp merge, dead-end, and split way!)
  if (!isClosed) {
    const targetCap = capBuilder || builder;
    if (capStart) {
      addRoundCap(targetCap, pts[0].x, pts[0].z, half, ys[0] + (capBuilder ? capYOffset : 0), 22);
    }
    if (capEnd) {
      const last = pts[n - 1];
      addRoundCap(targetCap, last.x, last.z, half, ys[n - 1] + (capBuilder ? capYOffset : 0), 22);
    }
  }
}

/** Add a continuous bowtie-safe flat ribbon (sidewalks / curbs / bridge shadows / seawalls) */
function addFlatCappedRibbon(builder, rawPts, width, y, capEnds = true, taperOpts = null) {
  const path = prepareRibbonPath(rawPts, y, taperOpts);
  if (!path) return;
  emitBowtieSafeRibbon(builder, path, width, {
    textured: false,
    capStart: capEnds,
    capEnd: capEnds,
  });
}

/** Add a continuous bowtie-safe UV-mapped road ribbon with smooth round asphalt end caps */
function addTexturedRoadRibbon(builder, rawPts, width, y, { capStart = false, capEnd = false, capBuilder = null, taperOpts = null } = {}) {
  const path = prepareRibbonPath(rawPts, y, taperOpts);
  if (!path) return;
  emitBowtieSafeRibbon(builder, path, width, {
    textured: true,
    capStart,
    capEnd,
    capBuilder,
    capYOffset: -0.002,
  });
}

/** Add sculpted architectural concrete parapet barriers along both outer edges of a bridge deck (with smooth end tapers) */
function addBridgeParapetRails(builder, rawPts, roadWidth, deckY, taperOpts = null) {
  const path = prepareRibbonPath(rawPts, deckY, taperOpts);
  if (!path) return;
  const { pts, ys, dists, totalLen } = path;
  const n = pts.length;

  const innerHalf = roadWidth * 0.5 + 0.08;
  const outerHalf = innerHalf + 0.50;

  const segN = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x;
    const dz = pts[i + 1].z - pts[i].z;
    const len = Math.hypot(dx, dz) || 1;
    segN.push({ x: -dz / len, z: dx / len, len });
  }
  const offsetAt = (i, h) => {
    if (i === 0) return { x: segN[0].x * h, z: segN[0].z * h };
    if (i === n - 1) return { x: segN[n - 2].x * h, z: segN[n - 2].z * h };
    const ax = segN[i - 1].x + segN[i].x;
    const az = segN[i - 1].z + segN[i].z;
    const al = Math.hypot(ax, az);
    if (al < 0.2) return { x: segN[i].x * h, z: segN[i].z * h };
    const mx = ax / al;
    const mz = az / al;
    const scale = Math.min(1.25, 1.0 / Math.max(0.65, mx * segN[i].x + mz * segN[i].z));
    return { x: mx * h * scale, z: mz * h * scale };
  };

  const offIn = Array.from({ length: n }, (_, i) => offsetAt(i, innerHalf));
  const offOut = Array.from({ length: n }, (_, i) => offsetAt(i, outerHalf));

  // Taper parapet height smoothly down to deck level at non-tile-edge bridge ends
  const railHeightAt = (i) => {
    let h = 0.26;
    if (taperOpts) {
      const endFade = Math.min(4.5, totalLen * 0.22);
      if (taperOpts.taperStart && dists[i] < endFade) h *= Math.max(0.05, dists[i] / endFade);
      if (taperOpts.taperEnd && totalLen - dists[i] < endFade) h *= Math.max(0.05, (totalLen - dists[i]) / endFade);
    }
    return h;
  };

  for (let i = 0; i < n - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const topA = ys[i] + railHeightAt(i);
    const topB = ys[i + 1] + railHeightAt(i + 1);
    const botA = Math.max(0.05, ys[i] - 0.14);
    const botB = Math.max(0.05, ys[i + 1] - 0.14);

    // Left parapet rail top cap
    builder.addQuad(
      a.x + offOut[i].x, topA, a.z + offOut[i].z,
      b.x + offOut[i + 1].x, topB, b.z + offOut[i + 1].z,
      b.x + offIn[i + 1].x, topB, b.z + offIn[i + 1].z,
      a.x + offIn[i].x, topA, a.z + offIn[i].z,
      0, 1, 0
    );
    // Right parapet rail top cap
    builder.addQuad(
      a.x - offIn[i].x, topA, a.z - offIn[i].z,
      b.x - offIn[i + 1].x, topB, b.z - offIn[i + 1].z,
      b.x - offOut[i + 1].x, topB, b.z - offOut[i + 1].z,
      a.x - offOut[i].x, topA, a.z - offOut[i].z,
      0, 1, 0
    );

    // Bridge fascia side skirts so overpasses have solid 3D slab depth
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const sl = Math.hypot(dx, dz) || 1;
    const lnx = -dz / sl;
    const lnz = dx / sl;
    builder.addQuad(
      a.x + offOut[i].x, botA, a.z + offOut[i].z,
      a.x + offOut[i].x, topA, a.z + offOut[i].z,
      b.x + offOut[i + 1].x, topB, b.z + offOut[i + 1].z,
      b.x + offOut[i + 1].x, botB, b.z + offOut[i + 1].z,
      lnx, 0, lnz
    );
    builder.addQuad(
      b.x - offOut[i + 1].x, botB, b.z - offOut[i + 1].z,
      b.x - offOut[i + 1].x, topB, b.z - offOut[i + 1].z,
      a.x - offOut[i].x, topA, a.z - offOut[i].z,
      a.x - offOut[i].x, botA, a.z - offOut[i].z,
      -lnx, 0, -lnz
    );
  }
}

/**
 * Emit a soft drop shadow strictly underneath the ELEVATED mid-span of a bridge
 * (where bridge deck clears the lower roadway) so it never pokes through tapering bridge ramps!
 */
function addBridgeUnderpassShadow(builder, rawPts, roadWidth, deckY, taperOpts) {
  const path = prepareRibbonPath(rawPts, deckY, taperOpts);
  if (!path) return;
  const { pts, ys } = path;
  const minElevatedY = taperOpts ? taperOpts.groundY + taperOpts.bridgeDelta * 0.58 : deckY - 0.02;

  let run = [];
  const flushRun = () => {
    if (run.length >= 2) {
      addFlatCappedRibbon(builder, run, roadWidth + 3.8, 0.222, false);
    }
    run = [];
  };
  for (let i = 0; i < pts.length; i++) {
    if (ys[i] >= minElevatedY) {
      run.push(pts[i]);
    } else {
      flushRun();
    }
  }
  flushRun();
}

/**
 * Add an Apple Maps DCE / Google 2025 raised sculpted concrete + planted boulevard median
 * with rounded bullnose ends, trimmed cleanly back from intersections so it never clips crosswalks.
 */
function addBoulevardMedian(curbBuilder, plantBuilder, rawPts, roadY) {
  if (rawPts.length < 2) return;
  const dists = [0];
  for (let i = 1; i < rawPts.length; i++) {
    dists.push(dists[i - 1] + Math.hypot(rawPts[i].x - rawPts[i - 1].x, rawPts[i].z - rawPts[i - 1].z));
  }
  const totalLen = dists[dists.length - 1];
  const inset = 15.0;
  if (totalLen < inset * 2 + 12.0) return;

  const sampleAt = (targetD) => {
    for (let i = 0; i < dists.length - 1; i++) {
      if (targetD >= dists[i] && targetD <= dists[i + 1]) {
        const span = dists[i + 1] - dists[i] || 1;
        const t = (targetD - dists[i]) / span;
        return {
          x: rawPts[i].x + (rawPts[i + 1].x - rawPts[i].x) * t,
          z: rawPts[i].z + (rawPts[i + 1].z - rawPts[i].z) * t,
        };
      }
    }
    return rawPts[rawPts.length - 1];
  };

  const trimmed = [sampleAt(inset)];
  for (let i = 1; i < rawPts.length - 1; i++) {
    if (dists[i] > inset + 0.5 && dists[i] < totalLen - inset - 0.5) {
      trimmed.push(rawPts[i]);
    }
  }
  trimmed.push(sampleAt(totalLen - inset));
  if (trimmed.length < 2) return;

  addFlatCappedRibbon(curbBuilder, trimmed, 1.15, roadY + 0.045, true);
  addFlatCappedRibbon(plantBuilder, trimmed, 0.62, roadY + 0.068, true);
}

/** Stamp a crisp Apple Maps DCE zebra crosswalk, stop bar & dual-lane approaching arrows (exact upward CCW winding) */
function addZebraCrosswalk(builder, jx, jz, dirX, dirZ, roadWidth, setbackDist, armLen, y) {
  const perpX = -dirZ;
  const perpZ = dirX;
  const usableW = roadWidth * 0.8;
  const stripes = roadWidth >= 9.2 ? 6 : 4;
  const stripeW = (usableW / stripes) * 0.54;
  const stripeLen = 2.6;

  // Crosswalk center position along the road arm
  const cx = jx + dirX * setbackDist;
  const cz = jz + dirZ * setbackDist;

  // Upward CCW quad helper (since perp x dir = +Y in right-handed XZ)
  const pushUpQuad = (px, pz, hw, hl) => {
    const ax = px - perpX * hw - dirX * hl;
    const az = pz - perpZ * hw - dirZ * hl;
    const bx = px + perpX * hw - dirX * hl;
    const bz = pz + perpZ * hw - dirZ * hl;
    const cx2 = px + perpX * hw + dirX * hl;
    const cz2 = pz + perpZ * hw + dirZ * hl;
    const dx = px - perpX * hw + dirX * hl;
    const dz = pz - perpZ * hw + dirZ * hl;
    builder.addQuad(ax, y, az, bx, y, bz, cx2, y, cz2, dx, y, dz, 0, 1, 0);
  };

  for (let i = 0; i < stripes; i++) {
    const frac = (i + 0.5) / stripes - 0.5;
    const off = frac * usableW;
    pushUpQuad(cx + perpX * off, cz + perpZ * off, stripeW * 0.5, stripeLen * 0.5);
  }

  // Right-hand approaching lane offset (-perp is right-hand side when traveling along -dir toward junction)
  const laneOff = -roadWidth * 0.22;

  // Crisp white stop bar just behind the crosswalk
  const stopDist = setbackDist + stripeLen * 0.5 + 1.15;
  const stopX = jx + dirX * stopDist + perpX * laneOff;
  const stopZ = jz + dirZ * stopDist + perpZ * laneOff;
  pushUpQuad(stopX, stopZ, roadWidth * 0.21, 0.28);

  const stampStraightArrow = (ax, az) => {
    pushUpQuad(ax + dirX * 0.55, az + dirZ * 0.55, 0.2, 1.0);
    const tipX = ax - dirX * 1.5;
    const tipZ = az - dirZ * 1.5;
    const wingBaseX = ax - dirX * 0.35;
    const wingBaseZ = az - dirZ * 0.35;
    const wingW = 0.62;
    builder.addTri(
      tipX, y, tipZ,
      wingBaseX + perpX * wingW, y, wingBaseZ + perpZ * wingW,
      wingBaseX - perpX * wingW, y, wingBaseZ - perpZ * wingW,
      0, 1, 0
    );
  };

  // Apple Maps DCE / Google 2025 road-painted approaching lane arrows
  if (roadWidth >= 8.0 && armLen >= stopDist + 7.2) {
    const arrDist = stopDist + 4.4;
    if (roadWidth >= 10.2) {
      // Outer right lane: straight-ahead arrow
      const rightOff = -roadWidth * 0.31;
      stampStraightArrow(jx + dirX * arrDist + perpX * rightOff, jz + dirZ * arrDist + perpZ * rightOff);

      // Inner left-turn lane: crisp bent left-turn arrow (pointing left along +perp near junction)
      const leftOff = -roadWidth * 0.14;
      const lx = jx + dirX * arrDist + perpX * leftOff;
      const lz = jz + dirZ * arrDist + perpZ * leftOff;
      // Stem
      pushUpQuad(lx + dirX * 0.5, lz + dirZ * 0.5, 0.18, 0.95);
      // Left branch
      pushUpQuad(lx - dirX * 0.28 + perpX * 0.42, lz - dirZ * 0.28 + perpZ * 0.42, 0.48, 0.18);
      // Left arrowhead pointing along +perp
      const lTipX = lx - dirX * 0.28 + perpX * 1.25;
      const lTipZ = lz - dirZ * 0.28 + perpZ * 1.25;
      const lBaseX = lx - dirX * 0.28 + perpX * 0.55;
      const lBaseZ = lz - dirZ * 0.28 + perpZ * 0.55;
      builder.addTri(
        lTipX, y, lTipZ,
        lBaseX - dirX * 0.52, y, lBaseZ - dirZ * 0.52,
        lBaseX + dirX * 0.52, y, lBaseZ + dirZ * 0.52,
        0, 1, 0
      );
    } else {
      stampStraightArrow(jx + dirX * arrDist + perpX * laneOff, jz + dirZ * arrDist + perpZ * laneOff);
    }
  }
}

function mergeNonIndexedGeos(parts) {
  let total = 0;
  for (const g of parts) total += g.getAttribute('position').count;
  const pos = new Float32Array(total * 3);
  const norm = new Float32Array(total * 3);
  let off = 0;
  for (const g of parts) {
    pos.set(g.getAttribute('position').array, off * 3);
    norm.set(g.getAttribute('normal').array, off * 3);
    off += g.getAttribute('position').count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  out.computeBoundingSphere();
  return out;
}

function bakePart(geo, tx, ty, tz, rx = 0, ry = 0, rz = 0) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(tx, ty, tz),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(1, 1, 1)
  );
  g.applyMatrix4(m);
  g.computeVertexNormals();
  return g;
}

/**
 * Build Google Maps Immersive Navigation / Apple Maps DCE 3D Cantilevered Traffic Signal Assembly:
 *  - pole: sleek metallic vertical mast + cantilever arm
 *  - housing: dark vertical 3-lens traffic signal box hanging over the lane
 *  - greenLens / amberLens / redLens: crisp glowing signal indicator dots
 */
function buildTrafficSignalGeos() {
  const pole = mergeNonIndexedGeos([
    bakePart(new THREE.CylinderGeometry(0.08, 0.14, 5.8, 8), 0, 2.9, 0),
    bakePart(new THREE.CylinderGeometry(0.22, 0.26, 0.42, 8), 0, 0.21, 0),
    bakePart(new THREE.CylinderGeometry(0.06, 0.08, 2.5, 8), 1.2, 5.65, 0, 0, 0, Math.PI / 2),
  ]);
  const housing = mergeNonIndexedGeos([
    bakePart(new THREE.BoxGeometry(0.42, 1.18, 0.36), 2.25, 5.1, 0),
    bakePart(new THREE.BoxGeometry(0.32, 0.92, 0.28), 0.24, 3.65, 0),
  ]);
  const redLens = mergeNonIndexedGeos([
    bakePart(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10), 2.25, 5.42, 0, Math.PI / 2, 0, 0),
  ]);
  const amberLens = mergeNonIndexedGeos([
    bakePart(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10), 2.25, 5.1, 0, Math.PI / 2, 0, 0),
  ]);
  const greenLens = mergeNonIndexedGeos([
    bakePart(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10), 2.25, 4.78, 0, Math.PI / 2, 0, 0),
  ]);
  return { pole, housing, redLens, amberLens, greenLens };
}

/** Build crisp 3D Red Octagonal Stop Sign (Google Maps Immersive Nav 2026 signature intersection cue) */
function buildStopSignGeos() {
  const post = mergeNonIndexedGeos([
    bakePart(new THREE.CylinderGeometry(0.055, 0.065, 2.7, 6), 0, 1.35, 0),
    bakePart(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 8), 0, 2.75, 0, Math.PI / 2, 0, Math.PI / 8),
  ]);
  const face = mergeNonIndexedGeos([
    bakePart(new THREE.CylinderGeometry(0.49, 0.49, 0.09, 8), 0, 2.75, 0, Math.PI / 2, 0, Math.PI / 8),
  ]);
  return { post, face };
}

/** Exact 2D segment-segment intersection on XZ plane (returns { x, z, t, u } or null) */
function segIntersect2D(ax, az, bx, bz, cx, cz, dx, dz) {
  const rx = bx - ax;
  const rz = bz - az;
  const sx = dx - cx;
  const sz = dz - cz;
  const denom = rx * sz - rz * sx;
  if (Math.abs(denom) < 1e-4) return null; // Parallel or collinear
  const qpx = cx - ax;
  const qpz = cz - az;
  const t = (qpx * sz - qpz * sx) / denom;
  const u = (qpx * rz - qpz * rx) / denom;
  if (t < 0.01 || t > 0.99 || u < 0.01 || u > 0.99) return null;
  return { x: ax + t * rx, z: az + t * rz, t, u };
}

export class TileWorld {
  constructor(scene, projection, theme, onStatus) {
    this.scene = scene;
    this.projection = projection;
    this.theme = theme;
    this.onStatus = onStatus || (() => {});

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.tileTemplate = 'https://tiles.openfreemap.org/planet/latest/{z}/{x}/{y}.pbf';
    this.tiles = new Map();
    this.pendingBuilds = [];
    this.lastCenterKey = null;
    this.offlineOnly = false;
    this.satelliteMode = false;
    this._cachedRoads = [];
    this._cachedLabels = [];
    this._roadsDirty = true;

    this._createSharedMaterials(theme);
    this._createGroundPlane(theme);
    this._fetchTileJson();
  }

  async _fetchTileJson() {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch('https://tiles.openfreemap.org/planet/latest', { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (json?.tiles?.[0]) this.tileTemplate = json.tiles[0];
      }
    } catch {
      // Offline fallback active
    }
  }

  _createSharedMaterials(theme) {
    this.buildingWallMat = createBuildingMaterial(theme);
    this.buildingRoofMat = createRoofMaterial(theme);
    this.buildingEdgeMat = createBuildingEdgeMaterial(theme);
    this.treeCanopyMat = createTreeCanopyMaterial(theme);
    this.waterMat = createWaterMaterial(theme);
    this.parkMat = createParkMaterial(theme);
    this.roadTextures = createRoadTextures(theme);

    // 5 sculpted regional botanical tree geometries (PNW Fir, Broadleaf Deciduous, Cypress, Coastal Palm, Desert Mesquite)
    const dec = buildDeciduousTreeGeos();
    const fir = buildPnwFirTreeGeos();
    const con = buildConiferTreeGeos();
    const palm = buildPalmTreeGeos();
    const desert = buildDesertTreeGeos();
    const lod1 = buildTreeLod1Geos();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    shadowGeo.rotateX(-Math.PI / 2);
    const signalGeos = buildTrafficSignalGeos();
    const stopGeos = buildStopSignGeos();
    this.sharedTreeGeos = {
      decTrunk: dec.trunk,
      decCanopy: dec.canopy,
      firTrunk: fir.trunk,
      firCanopy: fir.canopy,
      conTrunk: con.trunk,
      conCanopy: con.canopy,
      palmTrunk: palm.trunk,
      palmCanopy: palm.canopy,
      desertTrunk: desert.trunk,
      desertCanopy: desert.canopy,
      lod1,
      shadow: shadowGeo,
      streetLamp: signalGeos.pole,
      signalHousing: signalGeos.housing,
      signalRed: signalGeos.redLens,
      signalAmber: signalGeos.amberLens,
      signalGreen: signalGeos.greenLens,
      stopPost: stopGeos.post,
      stopFace: stopGeos.face,
    };

    const tsc = document.createElement('canvas');
    tsc.width = 64;
    tsc.height = 64;
    const tctx = tsc.getContext('2d');
    const tg = tctx.createRadialGradient(32, 32, 3, 32, 32, 30);
    tg.addColorStop(0, 'rgba(15, 25, 20, 0.28)');
    tg.addColorStop(0.55, 'rgba(15, 25, 20, 0.12)');
    tg.addColorStop(1, 'rgba(15, 25, 20, 0)');
    tctx.fillStyle = tg;
    tctx.fillRect(0, 0, 64, 64);

    // Warm golden-amber radial streetlight pool texture for Night Mode intersections
    const lpc = document.createElement('canvas');
    lpc.width = 128;
    lpc.height = 128;
    const lpctx = lpc.getContext('2d');
    const lpg = lpctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    lpg.addColorStop(0, 'rgba(255, 208, 122, 0.58)');
    lpg.addColorStop(0.45, 'rgba(255, 184, 86, 0.24)');
    lpg.addColorStop(1, 'rgba(255, 160, 60, 0)');
    lpctx.fillStyle = lpg;
    lpctx.fillRect(0, 0, 128, 128);

    this.materials = {
      ground: new THREE.MeshBasicMaterial({ color: theme.groundColor, depthWrite: false }),
      water: this.waterMat,
      waterShore: new THREE.MeshBasicMaterial({
        color: new THREE.Color(theme.waterDeep).lerp(new THREE.Color(theme.waterShallow), 0.42),
        depthWrite: false,
      }),
      seawall: new THREE.MeshBasicMaterial({
        color: theme.isDark ? 0x354154 : 0xd8d5cc,
        depthWrite: false,
      }),
      park: this.parkMat,
      parkPath: new THREE.MeshBasicMaterial({ color: theme.parkPathColor, depthWrite: false }),
      treeTrunk: new THREE.MeshLambertMaterial({ color: theme.treeTrunk }),
      treeCanopy: this.treeCanopyMat,
      treeShadow: new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(tsc),
        transparent: true,
        depthWrite: false,
      }),
      streetLamp: new THREE.MeshLambertMaterial({
        color: theme.isDark ? 0x62738c : 0x6d7682,
      }),
      signalHousing: new THREE.MeshLambertMaterial({
        color: theme.isDark ? 0x161d29 : 0x262d38,
      }),
      signalRed: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
      signalAmber: new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
      signalGreen: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
      stopPost: new THREE.MeshLambertMaterial({
        color: theme.isDark ? 0x94a3b8 : 0xe2e8f0,
      }),
      stopFace: new THREE.MeshBasicMaterial({ color: 0xd93025 }),
      medianCurb: new THREE.MeshBasicMaterial({
        color: theme.isDark ? 0x4b5669 : 0xe5e6e8,
        depthWrite: false,
      }),
      medianPlant: new THREE.MeshBasicMaterial({
        color: theme.isDark ? 0x244c3a : 0x91c689,
        depthWrite: false,
      }),
      nightLampPool: new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(lpc),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        visible: Boolean(theme.isDark),
      }),
      sidewalk: new THREE.MeshBasicMaterial({ color: theme.sidewalkColor, depthWrite: false }),
      curb: new THREE.MeshBasicMaterial({ color: theme.curbColor, depthWrite: false }),
      roadLocal: new THREE.MeshBasicMaterial({ map: this.roadTextures.local }),
      roadMajor: new THREE.MeshBasicMaterial({ map: this.roadTextures.major }),
      roadHighway: new THREE.MeshBasicMaterial({ map: this.roadTextures.highway }),
      roadOneway: new THREE.MeshBasicMaterial({ map: this.roadTextures.oneway }),
      roadRamp: new THREE.MeshBasicMaterial({ map: this.roadTextures.ramp }),
      roadJunction: new THREE.MeshBasicMaterial({ color: theme.roadJunctionAsphalt }),
      crosswalk: new THREE.MeshBasicMaterial({
        color: theme.crosswalkColor,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -2,
      }),
      bridgeParapet: new THREE.MeshLambertMaterial({
        color: theme.isDark ? 0x5c6a80 : 0xd9dce0,
      }),
      bridgeShadow: new THREE.MeshBasicMaterial({
        color: theme.isDark ? 0x050912 : 0x1e2c3e,
        transparent: true,
        opacity: theme.isDark ? 0.44 : 0.22,
        depthWrite: false,
      }),
      buildingWall: this.buildingWallMat,
      buildingRoof: this.buildingRoofMat,
      buildingEdge: this.buildingEdgeMat,
      buildingShadow: new THREE.MeshBasicMaterial({
        color: theme.isDark ? 0x050912 : 0x26384f,
        transparent: true,
        opacity: theme.isDark ? 0.30 : 0.145,
        depthWrite: false,
        stencilWrite: true,
        stencilRef: 1,
        stencilFunc: THREE.NotEqualStencilFunc,
        stencilZPass: THREE.ReplaceStencilOp,
      }),
    };
  }

  _createGroundPlane(theme) {
    const geo = new THREE.PlaneGeometry(24000, 24000);
    geo.rotateX(-Math.PI / 2);
    this.groundMesh = new THREE.Mesh(geo, this.materials.ground);
    this.groundMesh.position.y = -0.25;
    this.groundMesh.renderOrder = -100;
    this.groundMesh.name = 'ground';
    this.scene.add(this.groundMesh);
  }

  /** Toggle Satellite Hybrid mode: lets Ultra-HD z19 Esri aerials shine under crisp translucent 3D building silhouettes */
  setSatelliteMode(on) {
    this.satelliteMode = Boolean(on);
    this.groundMesh.visible = !this.satelliteMode;
    this.materials.water.visible = !this.satelliteMode;
    this.materials.waterShore.visible = !this.satelliteMode;
    this.materials.seawall.visible = !this.satelliteMode;
    this.materials.park.visible = !this.satelliteMode;
    this.materials.parkPath.visible = !this.satelliteMode;
    this.materials.treeShadow.visible = !this.satelliteMode;
    this.materials.sidewalk.visible = !this.satelliteMode;
    this.materials.curb.visible = !this.satelliteMode;
    this.materials.roadLocal.visible = !this.satelliteMode;
    this.materials.roadMajor.visible = !this.satelliteMode;
    this.materials.roadHighway.visible = !this.satelliteMode;
    this.materials.roadOneway.visible = !this.satelliteMode;
    this.materials.roadRamp.visible = !this.satelliteMode;
    this.materials.roadJunction.visible = !this.satelliteMode;
    this.materials.crosswalk.visible = !this.satelliteMode;
    this.materials.bridgeParapet.visible = !this.satelliteMode;
    this.materials.bridgeShadow.visible = !this.satelliteMode;
    this.materials.medianCurb.visible = !this.satelliteMode;
    this.materials.medianPlant.visible = !this.satelliteMode;
    this.materials.buildingShadow.visible = !this.satelliteMode;
    this.materials.buildingEdge.visible = !this.satelliteMode;
    this.materials.nightLampPool.visible = !this.satelliteMode && Boolean(this.theme.isDark);

    // Crisp translucent architectural silhouettes (depthWrite:false prevents translucent wall/roof seam z-fighting)
    const op = this.satelliteMode ? 0.30 : 1.0;
    this.buildingWallMat.transparent = this.satelliteMode;
    this.buildingWallMat.depthWrite = !this.satelliteMode;
    this.buildingWallMat.uniforms.uOpacity.value = op;
    this.buildingRoofMat.transparent = this.satelliteMode;
    this.buildingRoofMat.depthWrite = !this.satelliteMode;
    this.buildingRoofMat.uniforms.uOpacity.value = op;
    this.buildingWallMat.needsUpdate = true;
    this.buildingRoofMat.needsUpdate = true;
  }

  applyTheme(theme) {
    this.theme = theme;
    this.materials.ground.color.setHex(theme.groundColor);
    this.materials.waterShore.color
      .setHex(theme.waterDeep)
      .lerp(new THREE.Color(theme.waterShallow), 0.42);
    this.materials.seawall.color.setHex(theme.isDark ? 0x354154 : 0xd8d5cc);
    this.parkMat.uniforms.uParkColor.value.setHex(theme.parkColor);
    this.parkMat.uniforms.uFogColor.value.setHex(theme.fogColor);
    this.parkMat.uniforms.uFogNear.value = theme.fogNear;
    this.parkMat.uniforms.uFogFar.value = theme.fogFar;
    this.materials.parkPath.color.setHex(theme.parkPathColor);
    this.materials.treeTrunk.color.setHex(theme.treeTrunk);
    this.materials.streetLamp.color.setHex(theme.isDark ? 0x62738c : 0x6d7682);
    this.materials.signalHousing.color.setHex(theme.isDark ? 0x161d29 : 0x262d38);
    this.materials.stopPost.color.setHex(theme.isDark ? 0x94a3b8 : 0xe2e8f0);
    this.materials.medianCurb.color.setHex(theme.isDark ? 0x4b5669 : 0xe5e6e8);
    this.materials.medianPlant.color.setHex(theme.isDark ? 0x244c3a : 0x91c689);
    this.materials.nightLampPool.visible = !this.satelliteMode && Boolean(theme.isDark);
    this.materials.sidewalk.color.setHex(theme.sidewalkColor);
    this.materials.curb.color.setHex(theme.curbColor);
    this.materials.roadJunction.color.setHex(theme.roadJunctionAsphalt);
    this.materials.crosswalk.color.setHex(theme.crosswalkColor);
    this.materials.bridgeParapet.color.setHex(theme.isDark ? 0x5c6a80 : 0xd9dce0);
    this.materials.bridgeShadow.color.setHex(theme.isDark ? 0x050912 : 0x1e2c3e);
    this.materials.bridgeShadow.opacity = theme.isDark ? 0.44 : 0.22;
    this.buildingEdgeMat.uniforms.uEdgeColor.value.setHex(theme.buildingEdge);
    this.buildingEdgeMat.uniforms.uFogColor.value.setHex(theme.fogColor);
    this.buildingEdgeMat.uniforms.uFogNear.value = theme.fogNear;
    this.buildingEdgeMat.uniforms.uFogFar.value = theme.fogFar;
    this.materials.buildingShadow.color.setHex(theme.isDark ? 0x050912 : 0x26384f);
    this.materials.buildingShadow.opacity = theme.isDark ? 0.30 : 0.145;

    // Swap Apple Maps DCE road lane textures for Day / Dark
    if (this.roadTextures) {
      this.roadTextures.highway.dispose();
      this.roadTextures.oneway.dispose();
      this.roadTextures.ramp.dispose();
      this.roadTextures.major.dispose();
      this.roadTextures.local.dispose();
    }
    this.roadTextures = createRoadTextures(theme);
    this.materials.roadHighway.map = this.roadTextures.highway;
    this.materials.roadOneway.map = this.roadTextures.oneway;
    this.materials.roadRamp.map = this.roadTextures.ramp;
    this.materials.roadMajor.map = this.roadTextures.major;
    this.materials.roadLocal.map = this.roadTextures.local;
    this.materials.roadHighway.needsUpdate = true;
    this.materials.roadOneway.needsUpdate = true;
    this.materials.roadRamp.needsUpdate = true;
    this.materials.roadMajor.needsUpdate = true;
    this.materials.roadLocal.needsUpdate = true;

    const bu = this.buildingWallMat.uniforms;
    bu.uBaseColor.value.setHex(theme.buildingBase);
    bu.uTopColor.value.setHex(theme.buildingTop);
    bu.uSkyColor.value.setHex(theme.skyTop);
    bu.uSunDir.value.set(...theme.sunPos).normalize();
    bu.uFogColor.value.setHex(theme.fogColor);
    bu.uFogNear.value = theme.fogNear;
    bu.uFogFar.value = theme.fogFar;
    bu.uIsDark.value = theme.isDark ? 1.0 : 0.0;

    const ru = this.buildingRoofMat.uniforms;
    ru.uRoofColor.value.setHex(theme.buildingRoof);
    ru.uFogColor.value.setHex(theme.fogColor);
    ru.uFogNear.value = theme.fogNear;
    ru.uFogFar.value = theme.fogFar;
    ru.uIsDark.value = theme.isDark ? 1.0 : 0.0;

    const tu = this.treeCanopyMat.uniforms;
    tu.uHighlight.value.setHex(theme.treeHighlight);
    tu.uShadowTint.value.setHex(theme.treeShadowTint);
    tu.uSunDir.value.set(...theme.sunPos).normalize();
    tu.uFogColor.value.setHex(theme.fogColor);
    tu.uFogNear.value = theme.fogNear;
    tu.uFogFar.value = theme.fogFar;

    // Retint instanced tree colors using each tile's authentic regional biome Day/Night palette
    for (const entry of this.tiles.values()) {
      if (!entry.treeInsts) continue;
      const hexList = entry.biome
        ? (theme.isDark ? entry.biome.nightPalette : entry.biome.dayPalette)
        : theme.treePalette;
      const treeColors = hexList.map((h) => new THREE.Color(h));
      for (const inst of entry.treeInsts) {
        for (let i = 0; i < inst.count; i++) {
          inst.setColorAt(i, treeColors[i % treeColors.length]);
        }
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      }
    }

    const wu = this.waterMat.uniforms;
    wu.uDeep.value.setHex(theme.waterDeep);
    wu.uShallow.value.setHex(theme.waterShallow);
    wu.uReflect.value.setHex(theme.waterSkyReflect);
    wu.uSunDir.value.set(...theme.sunPos).normalize();
    wu.uFogColor.value.setHex(theme.fogColor);
    wu.uFogNear.value = theme.fogNear;
    wu.uFogFar.value = theme.fogFar;
  }

  setFogRange(near, far) {
    this.parkMat.uniforms.uFogNear.value = near;
    this.parkMat.uniforms.uFogFar.value = far;
    this.buildingEdgeMat.uniforms.uFogNear.value = near;
    this.buildingEdgeMat.uniforms.uFogFar.value = far;
    this.buildingWallMat.uniforms.uFogNear.value = near;
    this.buildingWallMat.uniforms.uFogFar.value = far;
    this.buildingRoofMat.uniforms.uFogNear.value = near;
    this.buildingRoofMat.uniforms.uFogFar.value = far;
    this.treeCanopyMat.uniforms.uFogNear.value = near;
    this.treeCanopyMat.uniforms.uFogFar.value = far;
    this.waterMat.uniforms.uFogNear.value = near;
    this.waterMat.uniforms.uFogFar.value = far;
  }

  update(elapsedSec) {
    this.waterMat.uniforms.uTime.value = elapsedSec;
  }

  _tileEdgeDist(entry, camX, camZ) {
    const dx = Math.max((entry.minX ?? 0) - camX, 0, camX - (entry.maxX ?? 0));
    const dz = Math.max((entry.minZ ?? 0) - camZ, 0, camZ - (entry.maxZ ?? 0));
    return Math.hypot(dx, dz);
  }

  _updateTileLods(camX, camZ, camAlt) {
    // 4-Tier Zoom-Out & Distance LOD:
    //  Tier 0 (Street, <440m):       Full LOD0 trees, micro detail, local streets, 3D building walls + roofs
    //  Tier 1 (Neighborhood, <750m): LOD1 12–24 tri trees, 3D building walls + roofs, arterials, shorelines
    //  Tier 2 (City, 750–1350m):     Flat roof footprints ONLY (drops 3D walls + window shader!), arterials/highways
    //  Tier 3 (Regional, >=1350m):   Highways + water + parks ONLY (3–4 draw calls/tile, ~96% lighter!)
    const showLod0Alt = camAlt < 440;
    const showMicroAlt = camAlt < 420;
    const showLocalAlt = camAlt < 560;
    const showJunctionAlt = camAlt < 720;
    const showWallAlt = camAlt < 750;
    const showShoreAlt = camAlt < 750;
    const showLod1Alt = camAlt < 1050;
    const showRoofAlt = camAlt < 1350;
    const showArterialAlt = camAlt < 1750;

    for (const entry of this.tiles.values()) {
      if (!entry.group) continue;
      const edgeDist = this._tileEdgeDist(entry, camX, camZ);

      const useLod0 = showLod0Alt && edgeDist < 420;
      const useLod1 = !useLod0 && showLod1Alt && edgeDist < 1350;
      const showMicro = showMicroAlt && edgeDist < 380;
      const showLocal = showLocalAlt && edgeDist < 820;
      const showShore = showShoreAlt && edgeDist < 1200;
      const showJunction = showJunctionAlt && edgeDist < 1150;
      const showArterial = showArterialAlt && edgeDist < 2800;
      const showWalls = showWallAlt && edgeDist < 1200;
      const showRoofs = showRoofAlt && edgeDist < 2100;

      if (entry.treeLod0Group) entry.treeLod0Group.visible = useLod0;
      if (entry.treeLod1Group) entry.treeLod1Group.visible = useLod1;
      if (entry.microGroup) entry.microGroup.visible = showMicro;
      if (entry.localRoadGroup) entry.localRoadGroup.visible = showLocal;
      if (entry.shoreDetailGroup) entry.shoreDetailGroup.visible = showShore;
      if (entry.junctionGroup) entry.junctionGroup.visible = showJunction;
      if (entry.arterialGroup) entry.arterialGroup.visible = showArterial;
      if (entry.buildingWallMesh) entry.buildingWallMesh.visible = showWalls;
      if (entry.buildingRoofMesh) entry.buildingRoofMesh.visible = showRoofs;
    }
  }

  updateAround(lat, lon, focusX, focusZ, camAlt = 100, camX = focusX, camZ = focusZ) {
    this.groundMesh.position.x = focusX;
    this.groundMesh.position.z = focusZ;

    if (this.pendingBuilds.length > 0) {
      const next = this.pendingBuilds.shift();
      if (this.tiles.get(next.key) === next.entry && !next.entry.disposed) {
        try {
          const edgeDist = this._tileEdgeDist(next.entry, camX, camZ);
          const macroOnly = !this.offlineOnly && (camAlt > 560 || edgeDist > 640);
          const tile = new VectorTile(new Pbf(next.buf));
          this._buildTileGeometry(tile, next.entry, { macroOnly });
          if (macroOnly) {
            next.entry.rawBuf = next.buf;
            next.entry.detailBuilt = false;
          } else {
            next.entry.rawBuf = null;
            next.entry.detailBuilt = true;
          }
          this._roadsDirty = true;
          this.onStatus({ loadedTiles: this._countLoadedTiles() });
        } catch (err) {
          console.warn('Tile build failed:', next.key, err);
        }
      }
    } else if (camAlt < 500) {
      // Seamlessly upgrade the closest macro-only tile to full street detail (max 1 tile/frame) when zooming back in
      let bestEntry = null;
      let bestDist = 520;
      for (const entry of this.tiles.values()) {
        if (entry.detailBuilt || !entry.rawBuf || !entry.group) continue;
        const d = this._tileEdgeDist(entry, camX, camZ);
        if (d < bestDist) {
          bestDist = d;
          bestEntry = entry;
        }
      }
      if (bestEntry) {
        const buf = bestEntry.rawBuf;
        this._disposeTileGroup(bestEntry);
        bestEntry.treeInsts = [];
        try {
          const tile = new VectorTile(new Pbf(buf));
          this._buildTileGeometry(tile, bestEntry, { macroOnly: false });
        } catch (err) {
          console.warn('Tile detail upgrade failed:', err);
        }
        bestEntry.rawBuf = null;
        bestEntry.detailBuilt = true;
        this._roadsDirty = true;
      }
    }

    // Per-tile zoom-out & distance LOD runs cheaply every frame (O(loadedTiles) ~9-21 tiles)
    this._updateTileLods(camX, camZ, camAlt);

    // Automatically retry transiently failed tiles (e.g. cellular hiccup / tunnel) after 3s backoff
    const nowMs = performance.now();
    for (const [key, entry] of this.tiles.entries()) {
      if (entry.failedAt && nowMs - entry.failedAt > 3000) {
        this.tiles.delete(key);
        this.lastCenterKey = null;
      }
    }

    const activeRadius = !this.offlineOnly && camAlt > 620 ? 2 : TILE_RADIUS;
    const center = latLonToTile(lat, lon, TILE_ZOOM);
    this.centerTileKey = `${center.z}/${center.x}/${center.y}`;
    const centerKey = `${this.centerTileKey}/r${activeRadius}`;
    if (centerKey === this.lastCenterKey) return;
    this.lastCenterKey = centerKey;

    const offsets = [];
    for (let dx = -activeRadius; dx <= activeRadius; dx++) {
      for (let dy = -activeRadius; dy <= activeRadius; dy++) {
        const d2 = dx * dx + dy * dy;
        // Skip the 4 far-corner tiles at radius 2 (circular 21-tile grid saves 4 distant tiles!)
        if (activeRadius === 2 && d2 > 5) continue;
        offsets.push([dx, dy, d2]);
      }
    }
    offsets.sort((a, b) => a[2] - b[2]);

    for (const [dx, dy] of offsets) {
      const tx = center.x + dx;
      const ty = center.y + dy;
      const key = `${TILE_ZOOM}/${tx}/${ty}`;
      if (!this.tiles.has(key)) {
        this._loadTile(TILE_ZOOM, tx, ty, key);
      }
    }

    for (const [key, entry] of this.tiles.entries()) {
      const dist = Math.max(Math.abs(entry.tx - center.x), Math.abs(entry.ty - center.y));
      if (dist > activeRadius + 1) {
        this._disposeTile(entry);
        this.tiles.delete(key);
        this._roadsDirty = true;
      }
    }
  }

  reset() {
    for (const entry of this.tiles.values()) {
      this._disposeTile(entry);
    }
    this.tiles.clear();
    this.pendingBuilds = [];
    this.lastCenterKey = null;
    this.centerTileKey = null;
    this._cachedRoads = [];
    this._cachedLabels = [];
    this._roadsDirty = true;
  }

  _disposeTileGroup(entry) {
    if (entry.group) {
      this.group.remove(entry.group);
      entry.group.traverse((obj) => {
        if (obj.geometry && !obj.userData.sharedGeo) obj.geometry.dispose();
      });
      entry.group = null;
    }
  }

  _disposeTile(entry) {
    entry.disposed = true;
    if (entry.abortController) entry.abortController.abort();
    entry.rawBuf = null;
    this._disposeTileGroup(entry);
  }

  getMinimapRoads() {
    if (this._roadsDirty) {
      const out = [];
      const lbls = [];
      for (const entry of this.tiles.values()) {
        if (entry.roads) for (const r of entry.roads) out.push(r);
        if (entry.labels) for (const l of entry.labels) lbls.push(l);
      }
      this._cachedRoads = out;
      this._cachedLabels = lbls;
      this._roadsDirty = false;
    }
    return this._cachedRoads;
  }

  getStreetLabels() {
    if (this._roadsDirty) this.getMinimapRoads();
    return this._cachedLabels || [];
  }

  /**
   * Find the closest heading-compatible road centerline from loaded vector tiles around `(x, z)`.
   * Spatially culls tiles first so per-frame map-matching only inspects 1–4 nearby tiles.
   */
  findNearestRoadMatch(x, z, headingRad, options = {}) {
    const maxDist = options.maxDist ?? 26;
    const pad = maxDist + 10;
    const nearbyRoads = [];
    for (const entry of this.tiles.values()) {
      if (!entry.roads || entry.roads.length === 0) continue;
      if (x < entry.minX - pad || x > entry.maxX + pad || z < entry.minZ - pad || z > entry.maxZ + pad) {
        continue;
      }
      for (let i = 0; i < entry.roads.length; i++) {
        nearbyRoads.push(entry.roads[i]);
      }
    }
    if (nearbyRoads.length === 0) return null;
    return matchPointToRoads(nearbyRoads, x, z, headingRad, options);
  }

  async _loadTile(z, tx, ty, key) {
    const abortController = new AbortController();
    const nwLL = tilePointToLatLon(tx, ty, z, 0, 0, 1);
    const seLL = tilePointToLatLon(tx, ty, z, 1, 1, 1);
    const nwXZ = this.projection.latLonToXZ(nwLL.lat, nwLL.lon);
    const seXZ = this.projection.latLonToXZ(seLL.lat, seLL.lon);
    const minX = Math.min(nwXZ.x, seXZ.x);
    const maxX = Math.max(nwXZ.x, seXZ.x);
    const minZ = Math.min(nwXZ.z, seXZ.z);
    const maxZ = Math.max(nwXZ.z, seXZ.z);
    const entry = {
      tx,
      ty,
      z,
      minX,
      maxX,
      minZ,
      maxZ,
      centerX: (minX + maxX) * 0.5,
      centerZ: (minZ + maxZ) * 0.5,
      group: null,
      roads: [],
      labels: [],
      treeInsts: [],
      detailBuilt: false,
      disposed: false,
      failedAt: 0,
      rawBuf: null,
      abortController,
    };
    this.tiles.set(key, entry);

    const hasBundledOffline =
      z === 14 &&
      ((tx >= 2620 && tx <= 2622 && ty >= 6330 && ty <= 6332) || (tx === 2624 && ty === 5713));
    const offlineUrl = `./offline/tiles/${z}/${tx}/${ty}.pbf`;
    const remoteUrl = this.tileTemplate
      .replace('{z}', String(z))
      .replace('{x}', String(tx))
      .replace('{y}', String(ty));

    const tryFetch = async (u, timeoutMs) => {
      const reqCtrl = new AbortController();
      const onOuterAbort = () => reqCtrl.abort();
      abortController.signal.addEventListener('abort', onOuterAbort, { once: true });
      const timer = setTimeout(() => reqCtrl.abort(), timeoutMs);
      try {
        const res = await fetch(u, { signal: reqCtrl.signal });
        clearTimeout(timer);
        abortController.signal.removeEventListener('abort', onOuterAbort);
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        clearTimeout(timer);
        abortController.signal.removeEventListener('abort', onOuterAbort);
        return null;
      }
    };

    try {
      let buf = null;
      if (!(this.offlineOnly && hasBundledOffline)) {
        buf = await tryFetch(remoteUrl, 8500);
      }
      if (entry.disposed || this.tiles.get(key) !== entry) return;

      if (!buf && hasBundledOffline) {
        buf = await tryFetch(offlineUrl, 4000);
      }
      if (entry.disposed || this.tiles.get(key) !== entry) return;

      if (!buf) {
        entry.failedAt = performance.now();
        return;
      }

      this.pendingBuilds.push({ key, buf, entry });
    } catch {
      if (!entry.disposed && this.tiles.get(key) === entry) {
        entry.failedAt = performance.now();
      }
    }
  }

  _countLoadedTiles() {
    let n = 0;
    for (const entry of this.tiles.values()) {
      if (entry.group) n++;
    }
    return n;
  }

  isCenterTileLoaded() {
    if (!this.centerTileKey) return false;
    const entry = this.tiles.get(this.centerTileKey);
    return Boolean(entry && entry.group && entry.detailBuilt);
  }

  _buildTileGeometry(tile, entry, { macroOnly = false } = {}) {
    const { tx, ty, z } = entry;
    const tileGroup = new THREE.Group();

    const waterBuilder = new MeshBuilder();
    const waterShoreBuilder = new MeshBuilder();
    const seawallBuilder = new MeshBuilder();
    const parkBuilder = new MeshBuilder();
    const parkPathBuilder = new MeshBuilder();

    const sidewalkBuilder = new MeshBuilder();
    const curbBuilder = new MeshBuilder();
    const roadLocalBuilder = new MeshBuilder(true);
    const roadMajorBuilder = new MeshBuilder(true);
    const roadHighwayBuilder = new MeshBuilder(true);
    const roadOnewayBuilder = new MeshBuilder(true);
    const roadRampBuilder = new MeshBuilder(true);
    const bridgeParapetBuilder = new MeshBuilder();
    const bridgeShadowBuilder = new MeshBuilder();
    const medianCurbBuilder = new MeshBuilder();
    const medianPlantBuilder = new MeshBuilder();
    const junctionBuilder = new MeshBuilder();
    const crosswalkBuilder = new MeshBuilder();

    const wallBuilder = new BuildingWallBuilder();
    const roofBuilder = new MeshBuilder();
    const buildingShadowBuilder = new MeshBuilder();
    const roofEdgePositions = [];

    const toXZ = (pt, extent) => {
      const { lat, lon } = tilePointToLatLon(tx, ty, z, pt.x, pt.y, extent);
      return this.projection.latLonToXZ(lat, lon);
    };

    // 1. SMOOTH ORGANIC WATER (Chaikin corner-cutting coastline smoothing + seawall + soft shallow apron)
    const waterCoastSamples = [];
    const waterLayer = tile.layers.water;
    const waterSubdiv = macroOnly ? 1 : 3;
    if (waterLayer) {
      for (let i = 0; i < waterLayer.length; i++) {
        const f = waterLayer.feature(i);
        if (f.type !== 3) continue;
        for (const poly of classifyRings(f.loadGeometry())) {
          const smoothedOuter = smoothWaterRingChaikin(poly.outer, f.extent, waterSubdiv);
          const smoothedHoles = poly.holes.map((h) => smoothWaterRingChaikin(h, f.extent, waterSubdiv));
          const ringsXZ = [smoothedOuter, ...smoothedHoles].map((r) => r.map((p) => toXZ(p, f.extent)));
          addFlatPolygon(waterBuilder, ringsXZ, -0.14);

          if (!macroOnly) {
            // Soft shallow shoreline band + architectural stone seawall promenade edge along coastlines
            const isTileEdge = (p) => p.x <= 4 || p.x >= f.extent - 4 || p.y <= 4 || p.y >= f.extent - 4;
            const coastPts = [];
            for (let k = 0; k < smoothedOuter.length; k++) {
              const p = smoothedOuter[k];
              if (isTileEdge(p)) {
                if (coastPts.length >= 2) {
                  addFlatCappedRibbon(waterShoreBuilder, coastPts, 5.5, -0.11);
                  addFlatCappedRibbon(seawallBuilder, coastPts, 1.9, -0.045);
                }
                coastPts.length = 0;
              } else {
                const wp = toXZ(p, f.extent);
                coastPts.push(wp);
                if (k % 3 === 0 && waterCoastSamples.length < 180) waterCoastSamples.push(wp);
              }
            }
            if (coastPts.length >= 2) {
              addFlatCappedRibbon(waterShoreBuilder, coastPts, 5.5, -0.11);
              addFlatCappedRibbon(seawallBuilder, coastPts, 1.9, -0.045);
            }
          }
        }
      }
    }
    const isNearCoast = (px, pz, maxDist = 145) => {
      const maxD2 = maxDist * maxDist;
      for (let i = 0; i < waterCoastSamples.length; i++) {
        const dx = waterCoastSamples[i].x - px;
        const dz = waterCoastSamples[i].z - pz;
        if (dx * dx + dz * dz < maxD2) return true;
      }
      return false;
    };

    const waterwayLayer = tile.layers.waterway;
    if (waterwayLayer) {
      for (let i = 0; i < waterwayLayer.length; i++) {
        const f = waterwayLayer.feature(i);
        if (f.type !== 2) continue;
        for (const line of f.loadGeometry()) {
          addFlatCappedRibbon(waterBuilder, line.map((p) => toXZ(p, f.extent)), 6.5, -0.12);
        }
      }
    }

    // 2. LUSH APPLE MAPS PARKS & REGIONAL BIOME BOTANICAL TREE GROVES (strictly point-in-polygon verified)
    const tileCenter = tilePointToLatLon(tx, ty, z, 0.5, 0.5, 1);
    const biome = getRegionalBiome(tileCenter.lat, tileCenter.lon);
    entry.biome = biome;

    const treeSpots = [];
    const MAX_PARK_TREES = 220;
    const pointInPoly = (px, pz, ring) => {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const xi = ring[i].x, zi = ring[i].z;
        const xj = ring[j].x, zj = ring[j].z;
        if (((zi > pz) !== (zj > pz)) && px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-9) + xi) {
          inside = !inside;
        }
      }
      return inside;
    };

    const processGreenLayer = (layer, allowClasses) => {
      if (!layer) return;
      for (let i = 0; i < layer.length; i++) {
        const f = layer.feature(i);
        if (f.type !== 3) continue;
        if (allowClasses && !allowClasses.has(f.properties.class)) continue;
        for (const poly of classifyRings(f.loadGeometry())) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          addFlatPolygon(parkBuilder, ringsXZ, 0.02);

          if (!macroOnly && treeSpots.length < MAX_PARK_TREES && ringsXZ[0].length >= 3) {
            const outer = ringsXZ[0];
            let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
            for (const p of outer) {
              if (p.x < minX) minX = p.x;
              if (p.x > maxX) maxX = p.x;
              if (p.z < minZ) minZ = p.z;
              if (p.z > maxZ) maxZ = p.z;
            }
            const spanX = maxX - minX;
            const spanZ = maxZ - minZ;
            const span = Math.min(spanX, spanZ);
            if (span > 10) {
              const areaEst = spanX * spanZ;
              const target = Math.min(24, Math.max(5, Math.floor(areaEst / 185)));
              let added = 0;
              for (let t = 0; t < target * 10 && added < target && treeSpots.length < MAX_PARK_TREES; t++) {
                const h1 = coordHash(minX + t * 19.3, minZ + t * 37.1);
                const h2 = coordHash(minZ + t * 23.7, minX + t * 41.9);
                const px = minX + (0.05 + h1 * 0.9) * spanX;
                const pz = minZ + (0.05 + h2 * 0.9) * spanZ;
                if (!pointInPoly(px, pz, outer)) continue;
                // Natural Apple Maps botanical grove spacing
                let tooClose = false;
                for (const ex of treeSpots) {
                  if (Math.hypot(ex.x - px, ex.z - pz) < 6.0) {
                    tooClose = true;
                    break;
                  }
                }
                if (tooClose) continue;
                const coastal = isNearCoast(px, pz, 130);
                const species = pickBiomeSpecies(biome, 'park', h2, coastal);
                const baseScale = species === 'palm' ? 0.92 + h1 * 0.32 : 0.96 + h1 * 0.56;
                treeSpots.push({
                  x: px,
                  z: pz,
                  scale: baseScale * biome.parkScaleMult,
                  seed: h2,
                  species,
                });
                added++;
              }
            }
          }
        }
      }
    };

    processGreenLayer(tile.layers.park, null);
    processGreenLayer(tile.layers.landcover, new Set(['grass', 'wood', 'wetland']));
    processGreenLayer(tile.layers.landuse, new Set(['park', 'cemetery', 'stadium', 'pitch', 'playground']));

    // 3. APPLE MAPS DCE MULTI-LANE ROADS, SIDEWALKS, JUNCTION PADS & ZEBRA CROSSWALKS
    const transLayer = tile.layers.transportation;
    const minimapRoads = [];
    // Spatial map of road intersections: bucketKey -> { x, z, maxWidth, y, arms: [{dx, dz, width, len, crosswalk}] }
    const junctions = new Map();
    const recordJunctionArm = (jx, jz, dx, dz, len, width, y, crosswalk) => {
      if (len < 5.5) return;
      const key = `${Math.round(jx / 4.5)},${Math.round(jz / 4.5)}`;
      let j = junctions.get(key);
      if (!j) {
        j = { x: jx, z: jz, maxWidth: width, y, arms: [] };
        junctions.set(key, j);
      } else {
        if (width > j.maxWidth) j.maxWidth = width;
        if (y > j.y) j.y = y;
      }
      j.arms.push({ dx, dz, width, len, crosswalk });
    };

    // Collect car road segments for exact 2D segment-segment street crossing detection
    const roadSegments = [];
    const majorPolylines = [];
    let polyIdCounter = 0;

    if (transLayer) {
      const rawRoadItems = [];
      const isTileEdgePt = (pt, extent) => pt.x <= 4 || pt.x >= extent - 4 || pt.y <= 4 || pt.y >= extent - 4;

      for (let i = 0; i < transLayer.length; i++) {
        const f = transLayer.feature(i);
        if (f.type !== 2) continue;
        const cls = f.properties.class;
        const spec = ROAD_SPECS[cls];
        if (!spec || f.properties.brunnel === 'tunnel') continue;
        if (macroOnly && spec.tier === 'local') continue;

        const layer = Number(f.properties.layer) || 0;
        const isBridge = f.properties.brunnel === 'bridge' || layer >= 1;
        const isRamp = f.properties.ramp === 1;
        const isOneway = f.properties.oneway === 1 || f.properties.oneway === -1 || isRamp;
        const noFoot = f.properties.foot === 'no';
        // Subtle Apple/Google Maps layered bridge elevation (cleanly clears lower roads, never clips route/puck!)
        const bridgeY = isBridge ? (layer >= 2 ? 0.26 : 0.16) : 0;

        // Compute realistic road width (freeway ramps & 1-way roundabout rings are much sleeker than 2-way arterials)
        let roadW = spec.width;
        if (isRamp) {
          roadW = cls === 'motorway' ? 7.2 : 6.6;
        } else if (isOneway) {
          if (cls === 'motorway') roadW = 12.6;
          else if (cls === 'trunk') roadW = 10.2;
          else if (cls === 'primary') roadW = 8.4;
          else if (cls === 'secondary') roadW = 7.6;
          else if (cls === 'tertiary') roadW = 6.8;
        }

        for (const line of f.loadGeometry()) {
          if (line.length < 2) continue;
          const rawPts = line.map((p) => toXZ(p, f.extent));

          // Footpaths / park paths render softly in warm stone BELOW car roads so they never cut across streets
          if (cls === 'path' || cls === 'track') {
            if (isBridge || macroOnly) continue; // Skip pedestrian footbridge clutter over freeways
            let totalLen = 0;
            for (let k = 0; k < rawPts.length - 1; k++) {
              totalLen += Math.hypot(rawPts[k + 1].x - rawPts[k].x, rawPts[k + 1].z - rawPts[k].z);
            }
            if (totalLen >= 10) {
              addFlatCappedRibbon(parkPathBuilder, smoothRoadCurve(rawPts, { density: 1.0 }), spec.width, 0.032);
            }
            continue;
          }

          const startPinned = isTileEdgePt(line[0], f.extent);
          const endPinned = isTileEdgePt(line[line.length - 1], f.extent);
          const key = `${cls}|${spec.tier}|${isBridge ? 1 : 0}|${layer}|${isRamp ? 1 : 0}|${isOneway ? 1 : 0}|${Math.round(roadW * 2)}`;
          rawRoadItems.push({
            pts: rawPts,
            key,
            cls,
            spec,
            layer,
            isBridge,
            isRamp,
            isOneway,
            noFoot,
            bridgeY,
            roadW,
            startPinned,
            endPinned,
          });
        }
      }

      // Stitch same-class / same-width OSM way fragments (e.g. 4-arc roundabouts & split ramps) BEFORE splining!
      const stitchedRoads = macroOnly ? rawRoadItems : stitchRoadChains(rawRoadItems);

      for (const item of stitchedRoads) {
        const { cls, spec, isBridge, isRamp, isOneway, noFoot, bridgeY, roadW, startPinned, endPinned } = item;
        const rawPts = item.pts;
        const polyId = polyIdCounter++;

        const isClosedRing =
          rawPts.length >= 4 &&
          Math.hypot(rawPts[0].x - rawPts[rawPts.length - 1].x, rawPts[0].z - rawPts[rawPts.length - 1].z) < 1.6;

        // Detect curved one-way roundabout arcs/rings so we never stamp stray crosswalks on the circular roadway
        let isCurvedRing = isClosedRing;
        if (!isCurvedRing && !macroOnly && isOneway && rawPts.length >= 3) {
          let turnSum = 0;
          let ringLen = 0;
          for (let k = 0; k < rawPts.length - 1; k++) {
            const dx = rawPts[k + 1].x - rawPts[k].x;
            const dz = rawPts[k + 1].z - rawPts[k].z;
            const l = Math.hypot(dx, dz);
            ringLen += l;
            if (k > 0 && l > 0.5) {
              const pdx = rawPts[k].x - rawPts[k - 1].x;
              const pdz = rawPts[k].z - rawPts[k - 1].z;
              const pl = Math.hypot(pdx, pdz);
              if (pl > 0.5) {
                const dot = Math.max(-1, Math.min(1, (dx * pdx + dz * pdz) / (l * pl)));
                turnSum += Math.acos(dot);
              }
            }
          }
          if (turnSum > 0.62 && ringLen < 220) isCurvedRing = true;
        }

        // Smooth curved roundabouts, freeway ramps & bends via centripetal Catmull-Rom spline
        const pts =
          !macroOnly && rawPts.length >= 3
            ? smoothRoadCurve(rawPts, {
                closed: isClosedRing,
                density: isClosedRing || isCurvedRing ? 1.8 : isRamp || isOneway ? 1.45 : 1.15,
              })
            : rawPts;

        const hasSidewalk =
          !macroOnly && !isBridge && !isRamp && !noFoot && !isCurvedRing && cls !== 'motorway' && spec.sidewalk > 0;

        let rMinX = Infinity;
        let rMaxX = -Infinity;
        let rMinZ = Infinity;
        let rMaxZ = -Infinity;
        for (let k = 0; k < pts.length; k++) {
          const px = pts[k].x;
          const pz = pts[k].z;
          if (px < rMinX) rMinX = px;
          if (px > rMaxX) rMaxX = px;
          if (pz < rMinZ) rMinZ = pz;
          if (pz > rMaxZ) rMaxZ = pz;
        }
        minimapRoads.push({
          id: `${tx}/${ty}:${polyId}`,
          pts,
          tier: spec.tier,
          cls,
          width: roadW,
          minX: rMinX,
          maxX: rMaxX,
          minZ: rMinZ,
          maxZ: rMaxZ,
        });
        if (!macroOnly && !isBridge && !isRamp && !noFoot && !isCurvedRing && roadW >= 8.2 && cls !== 'motorway') {
          majorPolylines.push({ pts, width: roadW, polyId });
        }

        const capStart = !macroOnly && !isClosedRing && !startPinned;
        const capEnd = !macroOnly && !isClosedRing && !endPinned;

        let baseRoadY = 0.09;
        if (spec.tier === 'highway' && !isRamp) baseRoadY = 0.21;
        else if (isCurvedRing) baseRoadY = 0.172;
        else if (isRamp) baseRoadY = 0.165;
        else if (spec.tier === 'major') baseRoadY = 0.15;

        const roadY = baseRoadY + bridgeY;
        const bridgeTaper =
          !macroOnly && isBridge
            ? {
                groundY: baseRoadY,
                bridgeDelta: bridgeY,
                taperStart: !startPinned,
                taperEnd: !endPinned,
              }
            : null;
        const curbTaper =
          !macroOnly && isBridge
            ? {
                groundY: baseRoadY - 0.04,
                bridgeDelta: bridgeY,
                taperStart: !startPinned,
                taperEnd: !endPinned,
              }
            : null;

        if (spec.tier === 'highway' && !isRamp) {
          if (hasSidewalk) addFlatCappedRibbon(sidewalkBuilder, pts, roadW + spec.sidewalk * 2, 0.04 + bridgeY);
          if (!macroOnly) addFlatCappedRibbon(curbBuilder, pts, roadW + spec.curb, 0.17 + bridgeY, !isBridge, curbTaper);
          addTexturedRoadRibbon(isOneway ? roadOnewayBuilder : roadHighwayBuilder, pts, roadW, roadY, {
            capStart,
            capEnd,
            capBuilder: junctionBuilder,
            taperOpts: bridgeTaper,
          });
        } else if (isRamp) {
          if (!macroOnly) addFlatCappedRibbon(curbBuilder, pts, roadW + 0.9, 0.13 + bridgeY, !isBridge, curbTaper);
          addTexturedRoadRibbon(roadRampBuilder, pts, roadW, roadY, {
            capStart,
            capEnd,
            capBuilder: junctionBuilder,
            taperOpts: bridgeTaper,
          });
        } else if (spec.tier === 'major') {
          if (hasSidewalk) addFlatCappedRibbon(sidewalkBuilder, pts, roadW + spec.sidewalk * 2, 0.04 + bridgeY);
          if (!macroOnly) addFlatCappedRibbon(curbBuilder, pts, roadW + spec.curb, 0.11 + bridgeY, !isBridge, curbTaper);
          // One-way roundabout arcs & divided arterials use clean white-marked roadRamp/roadOneway (NO double-yellow!)
          const targetBuilder = isOneway ? (roadW >= 9.6 ? roadOnewayBuilder : roadRampBuilder) : roadMajorBuilder;
          addTexturedRoadRibbon(targetBuilder, pts, roadW, roadY, {
            capStart,
            capEnd,
            capBuilder: junctionBuilder,
            taperOpts: bridgeTaper,
          });
        } else {
          if (hasSidewalk) addFlatCappedRibbon(sidewalkBuilder, pts, roadW + spec.sidewalk * 2, 0.036 + bridgeY);
          if (spec.curb > 0) addFlatCappedRibbon(curbBuilder, pts, roadW + spec.curb, 0.065 + bridgeY, !isBridge, curbTaper);
          addTexturedRoadRibbon(roadLocalBuilder, pts, roadW, roadY, {
            capStart,
            capEnd,
            capBuilder: junctionBuilder,
            taperOpts: bridgeTaper,
          });
        }

        // Raised sculpted concrete + planted boulevard median on wide two-way arterials (inset cleanly from junctions)
        if (!macroOnly && !isBridge && !isRamp && !isOneway && !isCurvedRing && spec.tier === 'major' && roadW >= 11.0) {
          addBoulevardMedian(medianCurbBuilder, medianPlantBuilder, pts, roadY);
        }

        // Sculpted architectural bridge parapets (smoothly tapered at ends!) + elevated-span underpass drop shadow
        if (!macroOnly && isBridge && cls !== 'service') {
          addBridgeUnderpassShadow(bridgeShadowBuilder, pts, roadW, roadY, bridgeTaper);
          addBridgeParapetRails(bridgeParapetBuilder, pts, roadW, roadY, bridgeTaper);
        }

        // Record shared vertices + segments for intersections & crosswalks (skip motorways, ramps, bridges & roundabout loops)
        const allowCrosswalk = spec.crosswalk && !isRamp && !noFoot && !isCurvedRing;
        if (!macroOnly && !isBridge && !isRamp && cls !== 'motorway' && cls !== 'service') {
          for (let k = 0; k < rawPts.length - 1; k++) {
            const a = rawPts[k];
            const b = rawPts[k + 1];
            const dx = b.x - a.x;
            const dz = b.z - a.z;
            const len = Math.hypot(dx, dz);
            if (len < 3.0) continue;
            const ux = dx / len;
            const uz = dz / len;
            recordJunctionArm(a.x, a.z, ux, uz, len, roadW, roadY, allowCrosswalk);
            recordJunctionArm(b.x, b.z, -ux, -uz, len, roadW, roadY, allowCrosswalk);
            roadSegments.push({
              ax: a.x,
              az: a.z,
              bx: b.x,
              bz: b.z,
              ux,
              uz,
              len,
              width: roadW,
              y: roadY,
              crosswalk: allowCrosswalk,
              polyId,
            });
          }
        }
      }
    }
    entry.roads = minimapRoads;

    // Spatial-grid 2D segment-segment intersection pass (catches all mid-segment crossings like Sutter St x Grant Ave)
    const CELL_SIZE = 48;
    const segGrid = new Map();
    for (let idx = 0; idx < roadSegments.length; idx++) {
      const s = roadSegments[idx];
      const minCX = Math.floor(Math.min(s.ax, s.bx) / CELL_SIZE);
      const maxCX = Math.floor(Math.max(s.ax, s.bx) / CELL_SIZE);
      const minCZ = Math.floor(Math.min(s.az, s.bz) / CELL_SIZE);
      const maxCZ = Math.floor(Math.max(s.az, s.bz) / CELL_SIZE);
      for (let cx = minCX; cx <= maxCX; cx++) {
        for (let cz = minCZ; cz <= maxCZ; cz++) {
          const gKey = `${cx},${cz}`;
          let bucket = segGrid.get(gKey);
          if (!bucket) {
            bucket = [];
            segGrid.set(gKey, bucket);
          }
          bucket.push(idx);
        }
      }
    }
    const testedPairs = new Set();
    for (const bucket of segGrid.values()) {
      for (let aIdx = 0; aIdx < bucket.length; aIdx++) {
        const i = bucket[aIdx];
        const s1 = roadSegments[i];
        for (let bIdx = aIdx + 1; bIdx < bucket.length; bIdx++) {
          const jIdx = bucket[bIdx];
          const s2 = roadSegments[jIdx];
          if (s1.polyId === s2.polyId) continue;
          const pairKey = i < jIdx ? i * 65536 + jIdx : jIdx * 65536 + i;
          if (testedPairs.has(pairKey)) continue;
          testedPairs.add(pairKey);

          // Skip nearly parallel segments (< ~22 deg)
          const crossMag = Math.abs(s1.ux * s2.uz - s1.uz * s2.ux);
          if (crossMag < 0.36) continue;

          const hit = segIntersect2D(s1.ax, s1.az, s1.bx, s1.bz, s2.ax, s2.az, s2.bx, s2.bz);
          if (!hit) continue;

          const maxY = Math.max(s1.y, s2.y);
          const d1Fwd = (1 - hit.t) * s1.len;
          const d1Back = hit.t * s1.len;
          const d2Fwd = (1 - hit.u) * s2.len;
          const d2Back = hit.u * s2.len;
          recordJunctionArm(hit.x, hit.z, s1.ux, s1.uz, d1Fwd, s1.width, maxY, s1.crosswalk);
          recordJunctionArm(hit.x, hit.z, -s1.ux, -s1.uz, d1Back, s1.width, maxY, s1.crosswalk);
          recordJunctionArm(hit.x, hit.z, s2.ux, s2.uz, d2Fwd, s2.width, maxY, s2.crosswalk);
          recordJunctionArm(hit.x, hit.z, -s2.ux, -s2.uz, d2Back, s2.width, maxY, s2.crosswalk);
        }
      }
    }

    // Build clean unmarked asphalt junction pads, rounded curb aprons, zebra crosswalks, lane arrows, 3D signals & Stop signs!
    const lampSpots = [];
    const stopSignSpots = [];
    const lampPoolSpots = [];
    for (const j of junctions.values()) {
      if (j.arms.length < 3) continue; // True 3-way or 4-way intersection!
      const padRadius = j.maxWidth * 0.64;
      // Smooth 24-segment rounded sidewalk & curb apron around intersections (eliminates sharp 90° corner steps!)
      addRoundCap(sidewalkBuilder, j.x, j.z, padRadius + 3.4, 0.04, 24);
      addRoundCap(curbBuilder, j.x, j.z, padRadius + 1.05, Math.max(0.065, j.y - 0.032), 24);
      addRoundCap(junctionBuilder, j.x, j.z, padRadius, j.y + 0.016, 24);

      const isSignalized = j.maxWidth >= 8.2 || (j.maxWidth >= 6.8 && j.arms.length >= 4);
      if (isSignalized && lampPoolSpots.length < 90) {
        lampPoolSpots.push({ x: j.x, z: j.z, y: j.y + 0.025, radius: j.maxWidth * 2.6 });
      }

      // Deduplicate approaching arms by angle bucket (~34 deg)
      const stampedAngles = [];
      for (const arm of j.arms) {
        if (!arm.crosswalk || arm.len < padRadius + 4.0) continue;
        const ang = Math.atan2(arm.dz, arm.dx);
        let dup = false;
        for (const prev of stampedAngles) {
          let diff = Math.abs(ang - prev);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < 0.58) {
            dup = true;
            break;
          }
        }
        if (dup) continue;
        stampedAngles.push(ang);

        addZebraCrosswalk(
          crosswalkBuilder,
          j.x,
          j.z,
          arm.dx,
          arm.dz,
          arm.width,
          padRadius + 1.5,
          arm.len,
          j.y + 0.032
        );

        const perpX = -arm.dz;
        const perpZ = arm.dx;
        // Place recognizable 3D cantilevered traffic signal assemblies at major & 4-way downtown intersections
        if (isSignalized && stampedAngles.length <= 2 && lampSpots.length < 130) {
          const poleX = j.x + arm.dx * (padRadius + 1.1) - perpX * (arm.width * 0.5 + 1.15);
          const poleZ = j.z + arm.dz * (padRadius + 1.1) - perpZ * (arm.width * 0.5 + 1.15);
          const rotY = Math.atan2(-(j.z - poleZ), j.x - poleX);
          lampSpots.push({ x: poleX, z: poleZ, rotY });
        } else if (!isSignalized && stampedAngles.length <= 2 && stopSignSpots.length < 90) {
          // Place crisp 3D red octagonal Stop signs at local/minor street corners
          const signX = j.x + arm.dx * (padRadius + 3.2) - perpX * (arm.width * 0.5 + 0.85);
          const signZ = j.z + arm.dz * (padRadius + 3.2) - perpZ * (arm.width * 0.5 + 0.85);
          const rotY = Math.atan2(arm.dx, arm.dz);
          stopSignSpots.push({ x: signX, z: signZ, rotY });
        }
      }
    }

    // 4. SOLID SCULPTED 3D ARCHITECTURAL BUILDINGS (Exact Outward Winding + Corner Creases)
    const buildingBoxes = [];
    const buildingLayer = tile.layers.building;
    if (buildingLayer) {
      for (let i = 0; i < buildingLayer.length; i++) {
        const f = buildingLayer.feature(i);
        if (f.type !== 3 || f.properties.hide_3d) continue;

        for (const poly of classifyRings(f.loadGeometry())) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          const outer = ringsXZ[0];
          if (outer.length < 3) continue;

          let bbMinX = Infinity, bbMaxX = -Infinity, bbMinZ = Infinity, bbMaxZ = -Infinity;
          for (const p of outer) {
            if (p.x < bbMinX) bbMinX = p.x;
            if (p.x > bbMaxX) bbMaxX = p.x;
            if (p.z < bbMinZ) bbMinZ = p.z;
            if (p.z > bbMaxZ) bbMaxZ = p.z;
          }
          buildingBoxes.push([bbMinX - 1.5, bbMaxX + 1.5, bbMinZ - 1.5, bbMaxZ + 1.5]);

          const hSeed = coordHash(outer[0].x, outer[0].z);
          const minH = Number(f.properties.render_min_height) || 0;
          const rawH = Number(f.properties.render_height);
          const height = rawH > 1 ? Math.min(4.2 + Math.log1p(rawH) * 4.4, 24) : 5.2 + hSeed * 4.8;
          const topY = Math.max(minH + 3.0, height);

          if (macroOnly) {
            addFlatPolygon(roofBuilder, ringsXZ, topY);
            continue;
          }

          const shScale = Math.min(topY * 0.5, 11.5);
          const shX = -0.78 * shScale;
          const shZ = -0.52 * shScale;
          const shY = 0.172;

          for (let rIdx = 0; rIdx < ringsXZ.length; rIdx++) {
            const ring = ringsXZ[rIdx];
            let shoelaceXZ = 0;
            for (let k = 0; k < ring.length; k++) {
              const p1 = ring[k];
              const p2 = ring[(k + 1) % ring.length];
              shoelaceXZ += p1.x * p2.z - p2.x * p1.z;
            }
            const isOuter = rIdx === 0;
            const flip = (isOuter && shoelaceXZ < 0) || (!isOuter && shoelaceXZ > 0);

            for (let k = 0; k < ring.length; k++) {
              const pA = ring[k];
              const pB = ring[(k + 1) % ring.length];
              const a = flip ? pB : pA;
              const b = flip ? pA : pB;

              const dx = b.x - a.x;
              const dz = b.z - a.z;
              const segLen = Math.hypot(dx, dz);
              if (segLen < 0.25) continue;

              const nx = dz / segLen;
              const nz = -dx / segLen;
              wallBuilder.addWallQuad(a.x, minH, a.z, b.x, minH, b.z, topY, nx, nz, hSeed);

              if (isOuter) {
                // Cast directional ground shadow quad from sun-away facade edges (upward CCW guaranteed since n.sh > 0)
                if (minH < 1.0 && nx * shX + nz * shZ > 0.01) {
                  buildingShadowBuilder.addQuad(
                    a.x, shY, a.z,
                    b.x, shY, b.z,
                    b.x + shX, shY, b.z + shZ,
                    a.x + shX, shY, a.z + shZ,
                    0, 1, 0
                  );
                }

                roofEdgePositions.push(a.x, topY + 0.04, a.z, b.x, topY + 0.04, b.z);
                const pPrev = ring[(k - 1 + ring.length) % ring.length];
                const pdx = pA.x - pPrev.x;
                const pdz = pA.z - pPrev.z;
                const plen = Math.hypot(pdx, pdz);
                if (plen > 0.25) {
                  const dot = ((pB.x - pA.x) * pdx + (pB.z - pA.z) * pdz) / (segLen * plen);
                  if (dot < 0.82) {
                    roofEdgePositions.push(pA.x, minH + 0.05, pA.z, pA.x, topY + 0.04, pA.z);
                  }
                }
              }
            }
          }

          if (minH < 1.0) {
            const shiftedOuter = outer.map((p) => ({ x: p.x + shX, z: p.z + shZ }));
            addFlatPolygon(buildingShadowBuilder, [shiftedOuter], shY);
          }

          addFlatPolygon(roofBuilder, ringsXZ, topY);

          // Stepped architectural rooftop penthouse / mechanical crown on mid-rise & high-rise towers
          if (topY >= 9.2 && outer.length >= 4 && ringsXZ.length === 1) {
            let bMinX = Infinity, bMaxX = -Infinity, bMinZ = Infinity, bMaxZ = -Infinity;
            for (const p of outer) {
              if (p.x < bMinX) bMinX = p.x;
              if (p.x > bMaxX) bMaxX = p.x;
              if (p.z < bMinZ) bMinZ = p.z;
              if (p.z > bMaxZ) bMaxZ = p.z;
            }
            const bSpanX = bMaxX - bMinX;
            const bSpanZ = bMaxZ - bMinZ;
            if (bSpanX > 14 && bSpanZ > 14) {
              const cx = (bMinX + bMaxX) * 0.5;
              const cz = (bMinZ + bMaxZ) * 0.5;
              const hw = Math.min(bSpanX * 0.22, 8.5);
              const hd = Math.min(bSpanZ * 0.22, 8.5);
              const pRing = [
                { x: cx - hw, z: cz - hd },
                { x: cx + hw, z: cz - hd },
                { x: cx + hw, z: cz + hd },
                { x: cx - hw, z: cz + hd },
              ];
              // Only add penthouse if all 4 corners lie strictly inside the main roof polygon
              if (pRing.every((pt) => pointInPoly(pt.x, pt.z, outer))) {
                const phTop = topY + 2.0 + hSeed * 1.8;
                const phTint = -Math.max(0.08, hSeed * 0.92);
                for (let k = 0; k < 4; k++) {
                  const a = pRing[k];
                  const b = pRing[(k + 1) % 4];
                  const dx = b.x - a.x;
                  const dz = b.z - a.z;
                  const sl = Math.hypot(dx, dz);
                  const nx = dz / sl;
                  const nz = -dx / sl;
                  wallBuilder.addWallQuad(a.x, topY, a.z, b.x, topY, b.z, phTop, nx, nz, phTint);
                  roofEdgePositions.push(a.x, phTop + 0.04, a.z, b.x, phTop + 0.04, b.z);
                }
                addFlatPolygon(roofBuilder, [pRing], phTop);
              }
            }
          }
        }
      }
    }

    // 4b. APPLE MAPS BOULEVARD SIDEWALK TREES & WATERFRONT PALMS (walks full curved polylines cleanly)
    const MAX_STREET_TREES = macroOnly ? 0 : 180;
    let streetTreesAdded = 0;
    const junctionList = Array.from(junctions.values()).filter((j) => j.arms.length >= 3);
    const pointHitsBuilding = (px, pz) => {
      for (let b = 0; b < buildingBoxes.length; b++) {
        const box = buildingBoxes[b];
        if (px >= box[0] && px <= box[1] && pz >= box[2] && pz <= box[3]) return true;
      }
      return false;
    };
    const pointHitsRoad = (px, pz, ignorePolyId) => {
      for (let r = 0; r < roadSegments.length; r++) {
        const s = roadSegments[r];
        if (s.polyId === ignorePolyId) continue;
        const t = Math.max(0, Math.min(1, ((px - s.ax) * s.ux + (pz - s.az) * s.uz) / s.len));
        const cx = s.ax + s.ux * s.len * t;
        const cz = s.az + s.uz * s.len * t;
        const clearance = s.width * 0.5 + 1.3;
        if ((px - cx) * (px - cx) + (pz - cz) * (pz - cz) < clearance * clearance) return true;
      }
      return false;
    };

    // Prioritize wider boulevards (trunk / primary like The Embarcadero & Market St) first!
    majorPolylines.sort((a, b) => b.width - a.width);
    const TREE_STEP = 25;

    for (let pIdx = 0; pIdx < majorPolylines.length && streetTreesAdded < MAX_STREET_TREES; pIdx++) {
      const poly = majorPolylines[pIdx];
      const sideOffset = poly.width * 0.5 + 2.15;
      let accum = 12;

      for (let k = 0; k < poly.pts.length - 1 && streetTreesAdded < MAX_STREET_TREES; k++) {
        const a = poly.pts[k];
        const b = poly.pts[k + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const segLen = Math.hypot(dx, dz);
        if (segLen < 0.5) continue;
        const ux = dx / segLen;
        const uz = dz / segLen;
        const perpX = -uz;
        const perpZ = ux;

        while (accum <= segLen && streetTreesAdded < MAX_STREET_TREES) {
          const bx = a.x + ux * accum;
          const bz = a.z + uz * accum;

          for (const side of [-1, 1]) {
            if (streetTreesAdded >= MAX_STREET_TREES) break;
            const px = bx + perpX * sideOffset * side;
            const pz = bz + perpZ * sideOffset * side;

            let nearJunc = false;
            for (let j = 0; j < junctionList.length; j++) {
              const jdx = junctionList[j].x - px;
              const jdz = junctionList[j].z - pz;
              if (jdx * jdx + jdz * jdz < 13.5 * 13.5) {
                nearJunc = true;
                break;
              }
            }
            if (nearJunc) continue;
            if (pointHitsBuilding(px, pz)) continue;
            if (pointHitsRoad(px, pz, poly.polyId)) continue;

            let tooClose = false;
            for (let t = 0; t < treeSpots.length; t++) {
              const tdx = treeSpots[t].x - px;
              const tdz = treeSpots[t].z - pz;
              if (tdx * tdx + tdz * tdz < 11.5 * 11.5) {
                tooClose = true;
                break;
              }
            }
            if (tooClose) continue;

            const h = coordHash(px * 1.3, pz * 1.7);
            const coastal = isNearCoast(px, pz, 145);
            const species = pickBiomeSpecies(biome, 'street', h, coastal);
            const baseScale =
              species === 'palm'
                ? 0.96 + h * 0.28
                : species === 'pnwFir'
                  ? 0.82 + h * 0.30
                  : 0.68 + h * 0.22;
            treeSpots.push({
              x: px,
              z: pz,
              scale: baseScale * biome.streetScaleMult,
              seed: h,
              species,
            });
            streetTreesAdded++;
          }
          accum += TREE_STEP;
        }
        accum -= segLen;
      }
    }

    // 5. MULTI-SAMPLE STREET LABEL ANCHORS + TOP-RANKED OSM LANDMARK POIs
    const nameLayer = tile.layers.transportation_name;
    const labels = [];
    if (nameLayer) {
      const placedCells = new Set();
      const PRIORITY = { motorway: 6, trunk: 5, primary: 4, secondary: 3, tertiary: 2, minor: 1 };

      for (let i = 0; i < nameLayer.length; i++) {
        const f = nameLayer.feature(i);
        if (f.type !== 2) continue;
        const cls = f.properties.class;
        const rawName = (f.properties.name || f.properties.name_en || '').trim();
        if (!rawName || !LABEL_CLASSES.has(cls)) continue;

        const shortName = rawName
          .replace(/\bStreet\b/g, 'St')
          .replace(/\bAvenue\b/g, 'Ave')
          .replace(/\bBoulevard\b/g, 'Blvd')
          .replace(/\bDrive\b/g, 'Dr')
          .replace(/\bRoad\b/g, 'Rd');

        for (const line of f.loadGeometry()) {
          if (line.length < 2) continue;
          const pts = line.map((p) => toXZ(p, f.extent));
          let accum = 65;
          for (let s = 0; s < pts.length - 1; s++) {
            const a = pts[s];
            const b = pts[s + 1];
            const segLen = Math.hypot(b.x - a.x, b.z - a.z);
            if (segLen < 1) continue;
            while (accum <= segLen) {
              const t = accum / segLen;
              const lx = a.x + (b.x - a.x) * t;
              const lz = a.z + (b.z - a.z) * t;
              const cellKey = `${shortName}|${Math.round(lx / 110)},${Math.round(lz / 110)}`;
              if (!placedCells.has(cellKey)) {
                placedCells.add(cellKey);
                labels.push({
                  name: shortName,
                  x: lx,
                  z: lz,
                  priority: PRIORITY[cls] || 1,
                  isHighway: cls === 'motorway' || cls === 'trunk',
                });
              }
              accum += 130;
            }
            accum -= segLen;
          }
          const mid = pts[Math.floor(pts.length / 2)];
          const cellKey = `${shortName}|${Math.round(mid.x / 110)},${Math.round(mid.z / 110)}`;
          if (!placedCells.has(cellKey)) {
            placedCells.add(cellKey);
            labels.push({
              name: shortName,
              x: mid.x,
              z: mid.z,
              priority: PRIORITY[cls] || 1,
              isHighway: cls === 'motorway' || cls === 'trunk',
            });
          }
        }
      }
    }

    const poiLayer = tile.layers.poi;
    if (poiLayer) {
      const poiCells = new Set();
      const POI_DOT = {
        park: '#1e8e3e',
        railway: '#1a73e8',
        bus: '#1a73e8',
        cafe: '#e37400',
        restaurant: '#e37400',
        hospital: '#d93025',
        museum: '#12b5cb',
        attraction: '#12b5cb',
        lodging: '#ea4335',
      };
      let poisAdded = 0;
      for (let i = 0; i < poiLayer.length && poisAdded < 18; i++) {
        const f = poiLayer.feature(i);
        if (f.type !== 1) continue;
        const cls = f.properties.class || '';
        const dotColor = POI_DOT[cls];
        if (!dotColor) continue;
        const rank = Number(f.properties.rank) || 99;
        if (rank > 5) continue;
        const name = (f.properties.name || f.properties.name_en || '').trim();
        if (!name || name.length > 26) continue;

        const geom = f.loadGeometry();
        if (!geom.length || !geom[0].length) continue;
        const xz = toXZ(geom[0][0], f.extent);
        const ck = `${Math.round(xz.x / 160)},${Math.round(xz.z / 160)}`;
        if (poiCells.has(ck)) continue;
        poiCells.add(ck);

        labels.push({
          name,
          x: xz.x,
          z: xz.z,
          y: 14,
          priority: 2.5,
          isPoi: true,
          poiColor: dotColor,
        });
        poisAdded++;
      }
    }
    entry.labels = labels;

    const shoreDetailGroup = new THREE.Group();
    const localRoadGroup = new THREE.Group();
    const junctionGroup = new THREE.Group();
    const arterialGroup = new THREE.Group();
    const microGroup = new THREE.Group();
    const treeLod0Group = new THREE.Group();
    const treeLod1Group = new THREE.Group();
    treeLod1Group.visible = false;
    tileGroup.add(shoreDetailGroup, localRoadGroup, junctionGroup, arterialGroup, microGroup, treeLod0Group, treeLod1Group);

    const addMesh = (builder, mat, parent = tileGroup, renderOrder = 0) => {
      const geo = builder.build();
      if (!geo) return null;
      const mesh = new THREE.Mesh(geo, mat);
      if (renderOrder !== 0) mesh.renderOrder = renderOrder;
      parent.add(mesh);
      return mesh;
    };

    // Macro persistent terrain (depthWrite:false + strict monotonic renderOrder eliminates all water/park z-fighting)
    addMesh(waterBuilder, this.materials.water, tileGroup, -60);
    addMesh(waterShoreBuilder, this.materials.waterShore, shoreDetailGroup, -55);
    addMesh(seawallBuilder, this.materials.seawall, shoreDetailGroup, -50);
    addMesh(parkBuilder, this.materials.park, tileGroup, -45);
    addMesh(parkPathBuilder, this.materials.parkPath, microGroup, -40);

    // Instantiate All 5 Sculpted Regional Botanical Tree Species (LOD0 Near + Ultra-Light LOD1 Mid-Distance)
    if (treeSpots.length > 0) {
      const decSpots = treeSpots.filter((t) => t.species === 'deciduous');
      const firSpots = treeSpots.filter((t) => t.species === 'pnwFir');
      const conSpots = treeSpots.filter((t) => t.species === 'cypress' || t.species === 'conifer');
      const palmSpots = treeSpots.filter((t) => t.species === 'palm');
      const desertSpots = treeSpots.filter((t) => t.species === 'desert');
      const hexPalette = this.theme.isDark ? biome.nightPalette : biome.dayPalette;
      const palette = hexPalette.map((h) => new THREE.Color(h));
      const dummy = new THREE.Object3D();

      const buildTreeGroup = (spots, trunkGeo, canopyGeo, lod1Geo, shadowScale = 6.4) => {
        if (!spots.length) return;
        const trunkInst = new THREE.InstancedMesh(trunkGeo, this.materials.treeTrunk, spots.length);
        const canopyInst = new THREE.InstancedMesh(canopyGeo, this.materials.treeCanopy, spots.length);
        const shadowInst = new THREE.InstancedMesh(this.sharedTreeGeos.shadow, this.materials.treeShadow, spots.length);
        const lod1Inst = new THREE.InstancedMesh(lod1Geo, this.materials.treeCanopy, spots.length);
        trunkInst.userData.sharedGeo = true;
        canopyInst.userData.sharedGeo = true;
        shadowInst.userData.sharedGeo = true;
        lod1Inst.userData.sharedGeo = true;
        shadowInst.renderOrder = -20;

        for (let i = 0; i < spots.length; i++) {
          const { x, z, scale, seed } = spots[i];
          const rotY = seed * Math.PI * 2;
          const col = palette[i % palette.length];

          dummy.position.set(x, 0.048, z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(shadowScale * scale, 1, shadowScale * scale);
          dummy.updateMatrix();
          shadowInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(x, 0.04, z);
          dummy.rotation.set(0, rotY, 0);
          dummy.scale.set(scale, scale, scale);
          dummy.updateMatrix();
          trunkInst.setMatrixAt(i, dummy.matrix);
          canopyInst.setMatrixAt(i, dummy.matrix);
          lod1Inst.setMatrixAt(i, dummy.matrix);

          canopyInst.setColorAt(i, col);
          lod1Inst.setColorAt(i, col);
        }
        trunkInst.instanceMatrix.needsUpdate = true;
        canopyInst.instanceMatrix.needsUpdate = true;
        shadowInst.instanceMatrix.needsUpdate = true;
        lod1Inst.instanceMatrix.needsUpdate = true;
        if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
        if (lod1Inst.instanceColor) lod1Inst.instanceColor.needsUpdate = true;
        entry.treeInsts.push(canopyInst, lod1Inst);
        treeLod0Group.add(shadowInst, trunkInst, canopyInst);
        treeLod1Group.add(lod1Inst);
      };

      const l1 = this.sharedTreeGeos.lod1;
      buildTreeGroup(decSpots, this.sharedTreeGeos.decTrunk, this.sharedTreeGeos.decCanopy, l1.deciduous, 6.4);
      buildTreeGroup(firSpots, this.sharedTreeGeos.firTrunk, this.sharedTreeGeos.firCanopy, l1.pnwFir, 5.4);
      buildTreeGroup(conSpots, this.sharedTreeGeos.conTrunk, this.sharedTreeGeos.conCanopy, l1.cypress, 5.0);
      buildTreeGroup(palmSpots, this.sharedTreeGeos.palmTrunk, this.sharedTreeGeos.palmCanopy, l1.palm, 5.6);
      buildTreeGroup(desertSpots, this.sharedTreeGeos.desertTrunk, this.sharedTreeGeos.desertCanopy, l1.desert, 6.2);
    }

    // Local street details (culled at moderate zoom-out >560m)
    addMesh(sidewalkBuilder, this.materials.sidewalk, localRoadGroup, -35);
    addMesh(curbBuilder, this.materials.curb, localRoadGroup, -30);
    addMesh(roadLocalBuilder, this.materials.roadLocal, localRoadGroup, 0);

    // Arterials & one-way avenues (visible through City zoom <1750m); round intersection caps drop earlier (<720m)
    addMesh(roadMajorBuilder, this.materials.roadMajor, arterialGroup, 0);
    addMesh(roadRampBuilder, this.materials.roadRamp, arterialGroup, 0);
    addMesh(junctionBuilder, this.materials.roadJunction, junctionGroup, 0);

    // Macro freeways & highways (always visible even at regional zoom-out!)
    addMesh(roadHighwayBuilder, this.materials.roadHighway, tileGroup, 0);
    addMesh(roadOnewayBuilder, this.materials.roadOneway, tileGroup, 0);

    // Near-only micro street details (hidden on surrounding/distant tiles >380m)
    addMesh(crosswalkBuilder, this.materials.crosswalk, microGroup, 1);
    addMesh(medianCurbBuilder, this.materials.medianCurb, microGroup, 1);
    addMesh(medianPlantBuilder, this.materials.medianPlant, microGroup, 2);
    addMesh(bridgeShadowBuilder, this.materials.bridgeShadow, microGroup, 2);
    addMesh(bridgeParapetBuilder, this.materials.bridgeParapet, microGroup, 0);

    // Recognizable 3D cantilevered traffic signal assemblies (pole + dark housing + glowing red/amber/green lenses)
    if (lampSpots.length > 0) {
      const lampInst = new THREE.InstancedMesh(this.sharedTreeGeos.streetLamp, this.materials.streetLamp, lampSpots.length);
      const boxInst = new THREE.InstancedMesh(this.sharedTreeGeos.signalHousing, this.materials.signalHousing, lampSpots.length);
      const redInst = new THREE.InstancedMesh(this.sharedTreeGeos.signalRed, this.materials.signalRed, lampSpots.length);
      const ambInst = new THREE.InstancedMesh(this.sharedTreeGeos.signalAmber, this.materials.signalAmber, lampSpots.length);
      const grnInst = new THREE.InstancedMesh(this.sharedTreeGeos.signalGreen, this.materials.signalGreen, lampSpots.length);
      lampInst.userData.sharedGeo = true;
      boxInst.userData.sharedGeo = true;
      redInst.userData.sharedGeo = true;
      ambInst.userData.sharedGeo = true;
      grnInst.userData.sharedGeo = true;
      const lDummy = new THREE.Object3D();
      for (let i = 0; i < lampSpots.length; i++) {
        lDummy.position.set(lampSpots[i].x, 0.04, lampSpots[i].z);
        lDummy.rotation.set(0, lampSpots[i].rotY, 0);
        lDummy.scale.set(1, 1, 1);
        lDummy.updateMatrix();
        lampInst.setMatrixAt(i, lDummy.matrix);
        boxInst.setMatrixAt(i, lDummy.matrix);
        redInst.setMatrixAt(i, lDummy.matrix);
        ambInst.setMatrixAt(i, lDummy.matrix);
        grnInst.setMatrixAt(i, lDummy.matrix);
      }
      lampInst.instanceMatrix.needsUpdate = true;
      boxInst.instanceMatrix.needsUpdate = true;
      redInst.instanceMatrix.needsUpdate = true;
      ambInst.instanceMatrix.needsUpdate = true;
      grnInst.instanceMatrix.needsUpdate = true;
      microGroup.add(lampInst, boxInst, redInst, ambInst, grnInst);
    }

    // Crisp 3D red octagonal Stop signs at local/minor street intersections
    if (stopSignSpots.length > 0) {
      const postInst = new THREE.InstancedMesh(this.sharedTreeGeos.stopPost, this.materials.stopPost, stopSignSpots.length);
      const faceInst = new THREE.InstancedMesh(this.sharedTreeGeos.stopFace, this.materials.stopFace, stopSignSpots.length);
      postInst.userData.sharedGeo = true;
      faceInst.userData.sharedGeo = true;
      const sDummy = new THREE.Object3D();
      for (let i = 0; i < stopSignSpots.length; i++) {
        sDummy.position.set(stopSignSpots[i].x, 0.04, stopSignSpots[i].z);
        sDummy.rotation.set(0, stopSignSpots[i].rotY, 0);
        sDummy.scale.set(1, 1, 1);
        sDummy.updateMatrix();
        postInst.setMatrixAt(i, sDummy.matrix);
        faceInst.setMatrixAt(i, sDummy.matrix);
      }
      postInst.instanceMatrix.needsUpdate = true;
      faceInst.instanceMatrix.needsUpdate = true;
      microGroup.add(postInst, faceInst);
    }

    if (lampPoolSpots.length > 0) {
      const poolInst = new THREE.InstancedMesh(
        this.sharedTreeGeos.shadow,
        this.materials.nightLampPool,
        lampPoolSpots.length
      );
      poolInst.userData.sharedGeo = true;
      poolInst.renderOrder = 4;
      const pDummy = new THREE.Object3D();
      for (let i = 0; i < lampPoolSpots.length; i++) {
        const s = lampPoolSpots[i];
        pDummy.position.set(s.x, s.y + 0.015, s.z);
        pDummy.rotation.set(0, 0, 0);
        pDummy.scale.set(s.radius, 1, s.radius);
        pDummy.updateMatrix();
        poolInst.setMatrixAt(i, pDummy.matrix);
      }
      poolInst.instanceMatrix.needsUpdate = true;
      microGroup.add(poolInst);
    }

    addMesh(buildingShadowBuilder, this.materials.buildingShadow, microGroup, 3);

    // Macro 3D architecture: walls drop at City zoom (>750m), flat roofs drop at Regional zoom (>1350m)
    const buildingWallMesh = addMesh(wallBuilder, this.materials.buildingWall, tileGroup, 5);
    const buildingRoofMesh = addMesh(roofBuilder, this.materials.buildingRoof, tileGroup, 6);

    if (roofEdgePositions.length > 0) {
      const edgeGeo = new THREE.BufferGeometry();
      edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(roofEdgePositions, 3));
      const lines = new THREE.LineSegments(edgeGeo, this.materials.buildingEdge);
      lines.renderOrder = 7;
      microGroup.add(lines);
    }

    entry.shoreDetailGroup = shoreDetailGroup;
    entry.localRoadGroup = localRoadGroup;
    entry.junctionGroup = junctionGroup;
    entry.arterialGroup = arterialGroup;
    entry.microGroup = microGroup;
    entry.treeLod0Group = treeLod0Group;
    entry.treeLod1Group = treeLod1Group;
    entry.buildingWallMesh = buildingWallMesh;
    entry.buildingRoofMesh = buildingRoofMesh;
    entry.group = tileGroup;
    this.group.add(tileGroup);
  }
}
