import * as THREE from 'three';
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import earcut from 'earcut';
import { latLonToTile, tilePointToLatLon } from './geo.js';
import { createFacadeTextures } from './themes.js';

const TILE_ZOOM = 14;
const TILE_RADIUS = 1; // 3x3 grid of z14 tiles (~2.5km x 2.5km)

const ROAD_SPECS = {
  motorway: { width: 15.5, y: 0.30, tier: 'highway', centerLine: true },
  trunk: { width: 13.0, y: 0.26, tier: 'highway', centerLine: true },
  primary: { width: 11.2, y: 0.22, tier: 'major', centerLine: true },
  secondary: { width: 9.4, y: 0.18, tier: 'major', centerLine: true },
  tertiary: { width: 7.8, y: 0.15, tier: 'major', centerLine: true },
  minor: { width: 6.2, y: 0.12, tier: 'minor', centerLine: false },
  service: { width: 4.4, y: 0.09, tier: 'minor', centerLine: false },
  track: { width: 3.0, y: 0.07, tier: 'minor', centerLine: false },
  path: { width: 2.0, y: 0.06, tier: 'minor', centerLine: false },
};

/** Fast deterministic hash from coordinates for varied building heights/tints */
function coordHash(x, z) {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/** Signed area of a ring in MVT pixel space (positive = CW outer ring in MVT spec) */
function signedAreaMVT(ring) {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    area += (ring[j].x - ring[i].x) * (ring[i].y + ring[j].y);
  }
  return area * 0.5;
}

/** Group MVT polygon rings into [{ outer, holes }] */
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

/** Simple geometry buffer accumulator */
class MeshBuilder {
  constructor(hasUV = false, hasColor = false) {
    this.pos = [];
    this.norm = [];
    this.uv = hasUV ? [] : null;
    this.col = hasColor ? [] : null;
  }

  addTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, color = null, uvs = null) {
    this.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    this.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    if (this.uv) {
      if (uvs) {
        this.uv.push(...uvs);
      } else {
        this.uv.push(0, 0, 1, 0, 1, 1);
      }
    }
    if (this.col && color) {
      this.col.push(color.r, color.g, color.b, color.r, color.g, color.b, color.r, color.g, color.b);
    }
  }

  addQuad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, color = null, uvs = null) {
    if (uvs) {
      this.addTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, color, [
        uvs[0], uvs[1], uvs[2], uvs[3], uvs[4], uvs[5],
      ]);
      this.addTri(ax, ay, az, cx, cy, cz, dx, dy, dz, nx, ny, nz, color, [
        uvs[0], uvs[1], uvs[4], uvs[5], uvs[6], uvs[7],
      ]);
    } else {
      this.addTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz, color);
      this.addTri(ax, ay, az, cx, cy, cz, dx, dy, dz, nx, ny, nz, color);
    }
  }

  build() {
    if (this.pos.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.norm, 3));
    if (this.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.col) geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.computeBoundingSphere();
    return geo;
  }
}

/** Add a flat triangulated XZ polygon (with optional holes) facing +Y */
function addFlatPolygon(builder, ringsXZ, y, color = null) {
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
    // Ensure upward (+Y) CCW winding in XZ plane: cross((b-a),(c-a)).y > 0 => (bz-az)*(cx-ax) - (bx-ax)*(cz-az) > 0
    const crossY = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    if (crossY >= 0) {
      builder.addTri(ax, y, az, bx, y, bz, cx, y, cz, 0, 1, 0, color);
    } else {
      builder.addTri(ax, y, az, cx, y, cz, bx, y, bz, 0, 1, 0, color);
    }
  }
}

/** Add a clean ribbon along a polyline of {x, z} points */
function addRoadRibbon(builder, pts, width, y, color = null) {
  if (pts.length < 2) return;
  const half = width * 0.5;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const nx = (-dz / len) * half;
    const nz = (dx / len) * half;

    // Slight lengthwise extension at endpoints to seal miter gaps cleanly
    const ex = (dx / len) * (half * 0.35);
    const ez = (dz / len) * (half * 0.35);

    const a1x = a.x - ex + nx, a1z = a.z - ez + nz;
    const a2x = a.x - ex - nx, a2z = a.z - ez - nz;
    const b1x = b.x + ex + nx, b1z = b.z + ez + nz;
    const b2x = b.x + ex - nx, b2z = b.z + ez - nz;

    builder.addQuad(
      a1x, y, a1z,
      b1x, y, b1z,
      b2x, y, b2z,
      a2x, y, a2z,
      0, 1, 0,
      color
    );
  }
}

/** Add dashed centerlines along a road polyline */
function addDashedCenterLine(builder, pts, y, dashLen = 4.2, gapLen = 5.5, width = 0.24) {
  if (pts.length < 2) return;
  const half = width * 0.5;
  let accum = 0;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1.0) continue;
    const ux = dx / segLen;
    const uz = dz / segLen;
    const nx = -uz * half;
    const nz = ux * half;

    let d = 0;
    const period = dashLen + gapLen;
    let iter = 0;
    while (d < segLen && iter < 400) {
      iter++;
      const phase = ((accum + d) % period + period) % period;
      if (phase < dashLen - 0.05) {
        const remDash = Math.min(dashLen - phase, segLen - d);
        if (remDash > 0.6) {
          const sx = a.x + ux * d;
          const sz = a.z + uz * d;
          const ex = a.x + ux * (d + remDash);
          const ez = a.z + uz * (d + remDash);
          builder.addQuad(
            sx + nx, y, sz + nz,
            ex + nx, y, ez + nz,
            ex - nx, y, ez - nz,
            sx - nx, y, sz - nz,
            0, 1, 0
          );
        }
        d += Math.max(0.25, remDash);
      } else {
        const remGap = Math.min(period - phase, segLen - d);
        d += Math.max(0.25, remGap);
      }
    }
    accum += segLen;
  }
}

/** Add a stylized low-poly tree (trunk + 2-tier canopy) into merged builders */
function addLowPolyTree(trunkBuilder, foliageBuilder, x, z, scale = 1) {
  const th = 2.4 * scale;
  const tr = 0.32 * scale;
  // 4-sided trunk
  const tPts = [
    [x - tr, z - tr],
    [x + tr, z - tr],
    [x + tr, z + tr],
    [x - tr, z + tr],
  ];
  for (let i = 0; i < 4; i++) {
    const [x0, z0] = tPts[i];
    const [x1, z1] = tPts[(i + 1) % 4];
    const mx = (x0 + x1) * 0.5 - x;
    const mz = (z0 + z1) * 0.5 - z;
    const ml = Math.hypot(mx, mz) || 1;
    trunkBuilder.addQuad(
      x0, 0, z0,
      x1, 0, z1,
      x1, th, z1,
      x0, th, z0,
      mx / ml, 0, mz / ml
    );
  }

  // 2 stacked 5-sided foliage pyramids
  const tiers = [
    { baseY: th * 0.7, topY: th + 3.6 * scale, radius: 2.1 * scale },
    { baseY: th + 1.8 * scale, topY: th + 5.2 * scale, radius: 1.5 * scale },
  ];
  const sides = 5;
  for (const tier of tiers) {
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      const x0 = x + Math.cos(a0) * tier.radius;
      const z0 = z + Math.sin(a0) * tier.radius;
      const x1 = x + Math.cos(a1) * tier.radius;
      const z1 = z + Math.sin(a1) * tier.radius;
      const midA = (a0 + a1) * 0.5;
      foliageBuilder.addTri(
        x0, tier.baseY, z0,
        x, tier.topY, z,
        x1, tier.baseY, z1,
        Math.cos(midA) * 0.85, 0.52, Math.sin(midA) * 0.85
      );
    }
  }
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
    this.tileJsonReady = false;
    this.tiles = new Map(); // key -> { group, tx, ty, loading, roads, labels }
    this.lastCenterKey = null;

    this._createSharedMaterials(theme);
    this._createGroundPlane(theme);
    this._fetchTileJson();
  }

  async _fetchTileJson() {
    try {
      const res = await fetch('https://tiles.openfreemap.org/planet/latest');
      if (res.ok) {
        const json = await res.json();
        if (json?.tiles?.[0]) {
          this.tileTemplate = json.tiles[0];
        }
      }
    } catch {
      // Fallback template already set
    } finally {
      this.tileJsonReady = true;
    }
  }

  _createSharedMaterials(theme) {
    const facades = createFacadeTextures(theme.facadeMode);
    this.facadeTextures = facades;

    this.materials = {
      ground: new THREE.MeshStandardMaterial({
        color: theme.groundColor,
        roughness: 0.96,
        metalness: 0.02,
      }),
      water: new THREE.MeshStandardMaterial({
        color: theme.waterColor,
        roughness: 0.22,
        metalness: 0.45,
      }),
      park: new THREE.MeshStandardMaterial({
        color: theme.parkColor,
        roughness: 0.92,
        metalness: 0.0,
      }),
      treeTrunk: new THREE.MeshStandardMaterial({
        color: theme.treeTrunk,
        roughness: 0.9,
      }),
      treeFoliage: new THREE.MeshStandardMaterial({
        color: theme.treeFoliage,
        roughness: 0.82,
        flatShading: true,
      }),
      roadCurb: new THREE.MeshStandardMaterial({
        color: theme.roadCurb,
        roughness: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: 2,
      }),
      roadMinor: new THREE.MeshStandardMaterial({
        color: theme.roadMinor,
        roughness: 0.88,
        polygonOffset: true,
        polygonOffsetFactor: 1,
      }),
      roadMajor: new THREE.MeshStandardMaterial({
        color: theme.roadAsphalt,
        roughness: 0.82,
      }),
      roadHighway: new THREE.MeshStandardMaterial({
        color: theme.roadHighway,
        roughness: 0.78,
      }),
      laneLine: new THREE.MeshBasicMaterial({
        color: theme.laneLine,
      }),
      laneLineHighway: new THREE.MeshBasicMaterial({
        color: theme.laneLineHighway,
      }),
      buildingWall: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        map: facades.map,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: facades.emissiveMap,
        emissiveIntensity: theme.windowGlow,
        roughness: 0.58,
        metalness: 0.18,
      }),
      buildingRoof: new THREE.MeshStandardMaterial({
        color: theme.buildingRoof,
        roughness: 0.8,
        metalness: 0.1,
      }),
    };
  }

  _createGroundPlane(theme) {
    const geo = new THREE.PlaneGeometry(5000, 5000);
    geo.rotateX(-Math.PI / 2);
    this.groundMesh = new THREE.Mesh(geo, this.materials.ground);
    this.groundMesh.position.y = -0.35;
    this.groundMesh.receiveShadow = true;
    this.groundMesh.name = 'ground';
    this.scene.add(this.groundMesh);
  }

  applyTheme(theme) {
    this.theme = theme;
    this.materials.ground.color.setHex(theme.groundColor);
    this.materials.water.color.setHex(theme.waterColor);
    this.materials.park.color.setHex(theme.parkColor);
    this.materials.treeTrunk.color.setHex(theme.treeTrunk);
    this.materials.treeFoliage.color.setHex(theme.treeFoliage);
    this.materials.roadCurb.color.setHex(theme.roadCurb);
    this.materials.roadMinor.color.setHex(theme.roadMinor);
    this.materials.roadMajor.color.setHex(theme.roadAsphalt);
    this.materials.roadHighway.color.setHex(theme.roadHighway);
    this.materials.laneLine.color.setHex(theme.laneLine);
    this.materials.laneLineHighway.color.setHex(theme.laneLineHighway);
    this.materials.buildingRoof.color.setHex(theme.buildingRoof);

    // Swap facade textures for the theme
    if (this.facadeTextures) {
      this.facadeTextures.map.dispose();
      this.facadeTextures.emissiveMap.dispose();
    }
    const facades = createFacadeTextures(theme.facadeMode);
    this.facadeTextures = facades;
    this.materials.buildingWall.map = facades.map;
    this.materials.buildingWall.emissiveMap = facades.emissiveMap;
    this.materials.buildingWall.emissiveIntensity = theme.windowGlow;
    this.materials.buildingWall.needsUpdate = true;

    // Retint existing tile building vertex colors
    const palette = theme.buildingPalette.map((hex) => new THREE.Color(hex));
    for (const entry of this.tiles.values()) {
      if (!entry.buildingMeta) continue;
      const { colorAttr, ranges } = entry.buildingMeta;
      for (const item of ranges) {
        const c = palette[item.paletteIndex % palette.length];
        for (let v = item.start; v < item.end; v++) {
          colorAttr.setXYZ(v, c.r, c.g, c.b);
        }
      }
      colorAttr.needsUpdate = true;
    }
  }

  /** Keep ground centered under car and stream nearby OSM tiles */
  updateAround(lat, lon, carX, carZ) {
    this.groundMesh.position.x = carX;
    this.groundMesh.position.z = carZ;

    // Build at most one downloaded tile per frame so the main thread never stalls
    if (this.pendingBuilds && this.pendingBuilds.length > 0) {
      const next = this.pendingBuilds.shift();
      if (this.tiles.has(next.key)) {
        const tile = new VectorTile(new Pbf(next.buf));
        this._buildTileGeometry(tile, next.entry);
        this.onStatus({ loadedTiles: this._countLoadedTiles() });
      }
    }

    const center = latLonToTile(lat, lon, TILE_ZOOM);
    const centerKey = `${center.z}/${center.x}/${center.y}`;
    if (centerKey === this.lastCenterKey) return;
    this.lastCenterKey = centerKey;

    const offsets = [];
    for (let dx = -TILE_RADIUS; dx <= TILE_RADIUS; dx++) {
      for (let dy = -TILE_RADIUS; dy <= TILE_RADIUS; dy++) {
        offsets.push([dx, dy, dx * dx + dy * dy]);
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

    // Evict far-away tiles (> radius + 1)
    for (const [key, entry] of this.tiles.entries()) {
      const dist = Math.max(Math.abs(entry.tx - center.x), Math.abs(entry.ty - center.y));
      if (dist > TILE_RADIUS + 1) {
        this._disposeTile(entry);
        this.tiles.delete(key);
      }
    }
  }

  /** Clear and reload all tiles (e.g. after teleporting to a new city) */
  reset() {
    for (const entry of this.tiles.values()) {
      this._disposeTile(entry);
    }
    this.tiles.clear();
    this.pendingBuilds = [];
    this.lastCenterKey = null;
  }

  _disposeTile(entry) {
    if (entry.abortController) entry.abortController.abort();
    if (entry.group) {
      this.group.remove(entry.group);
      entry.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
      });
    }
  }

  /** Collect all currently loaded road polylines for the 2D minimap */
  getMinimapRoads() {
    const out = [];
    for (const entry of this.tiles.values()) {
      if (entry.roads) {
        for (const r of entry.roads) out.push(r);
      }
    }
    return out;
  }

  async _loadTile(z, tx, ty, key) {
    const abortController = new AbortController();
    const entry = { tx, ty, z, group: null, roads: [], abortController, buildingMeta: null };
    this.tiles.set(key, entry);

    const hasBundledOffline = z === 14 && tx >= 2620 && tx <= 2622 && ty >= 6330 && ty <= 6332;
    const offlineUrl = `./offline/tiles/${z}/${tx}/${ty}.pbf`;
    const remoteUrl = this.tileTemplate
      .replace('{z}', String(z))
      .replace('{x}', String(tx))
      .replace('{y}', String(ty));

    const tryFetch = async (u, timeoutMs) => {
      const timer = setTimeout(() => abortController.abort(), timeoutMs);
      try {
        const res = await fetch(u, { signal: abortController.signal });
        clearTimeout(timer);
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        clearTimeout(timer);
        return null;
      }
    };

    try {
      let buf = null;
      if (!this.offlineOnly) {
        buf = await tryFetch(remoteUrl, 3500);
        if (!buf && hasBundledOffline) {
          this.offlineOnly = true;
        }
      }
      if (!buf && hasBundledOffline) {
        const res = await fetch(offlineUrl);
        if (res.ok) buf = await res.arrayBuffer();
      }
      if (!buf || !this.tiles.has(key)) return;

      if (!this.pendingBuilds) this.pendingBuilds = [];
      this.pendingBuilds.push({ key, buf, entry });
    } catch {
      // Ignore individual failed tiles
    }
  }

  _countLoadedTiles() {
    let n = 0;
    for (const entry of this.tiles.values()) {
      if (entry.group) n++;
    }
    return n;
  }

  _buildTileGeometry(tile, entry) {
    const { tx, ty, z } = entry;
    const tileGroup = new THREE.Group();

    const waterBuilder = new MeshBuilder();
    const parkBuilder = new MeshBuilder();
    const treeTrunkBuilder = new MeshBuilder();
    const treeFoliageBuilder = new MeshBuilder();

    const roadCurbBuilder = new MeshBuilder();
    const roadMinorBuilder = new MeshBuilder();
    const roadMajorBuilder = new MeshBuilder();
    const roadHighwayBuilder = new MeshBuilder();
    const laneLineBuilder = new MeshBuilder();
    const laneLineHighwayBuilder = new MeshBuilder();

    const wallBuilder = new MeshBuilder(true, true);
    const roofBuilder = new MeshBuilder();
    const buildingRanges = [];

    const toXZ = (pt, extent) => {
      const { lat, lon } = tilePointToLatLon(tx, ty, z, pt.x, pt.y, extent);
      return this.projection.latLonToXZ(lat, lon);
    };

    // 1. WATER
    const waterLayer = tile.layers.water;
    if (waterLayer) {
      for (let i = 0; i < waterLayer.length; i++) {
        const f = waterLayer.feature(i);
        if (f.type !== 3) continue;
        const polys = classifyRings(f.loadGeometry());
        for (const poly of polys) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          addFlatPolygon(waterBuilder, ringsXZ, -0.18);
        }
      }
    }
    const waterwayLayer = tile.layers.waterway;
    if (waterwayLayer) {
      for (let i = 0; i < waterwayLayer.length; i++) {
        const f = waterwayLayer.feature(i);
        if (f.type !== 2) continue;
        for (const line of f.loadGeometry()) {
          const pts = line.map((p) => toXZ(p, f.extent));
          addRoadRibbon(waterBuilder, pts, 6.0, -0.16);
        }
      }
    }

    // 2. PARKS & GREEN AREAS + PROCEDURAL LOW-POLY TREES
    let treesPlaced = 0;
    const MAX_TREES_PER_TILE = 90;
    const processGreenLayer = (layer, allowClasses) => {
      if (!layer) return;
      for (let i = 0; i < layer.length; i++) {
        const f = layer.feature(i);
        if (f.type !== 3) continue;
        if (allowClasses && !allowClasses.has(f.properties.class)) continue;
        const polys = classifyRings(f.loadGeometry());
        for (const poly of polys) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          addFlatPolygon(parkBuilder, ringsXZ, 0.02);

          // Scatter stylized low-poly trees inside the outer polygon bounding box
          if (treesPlaced < MAX_TREES_PER_TILE && ringsXZ[0].length >= 3) {
            const outer = ringsXZ[0];
            let cx = 0, cz = 0;
            let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
            for (const p of outer) {
              cx += p.x;
              cz += p.z;
              if (p.x < minX) minX = p.x;
              if (p.x > maxX) maxX = p.x;
              if (p.z < minZ) minZ = p.z;
              if (p.z > maxZ) maxZ = p.z;
            }
            cx /= outer.length;
            cz /= outer.length;
            const span = Math.min(maxX - minX, maxZ - minZ);
            if (span > 16) {
              const count = Math.min(8, Math.floor(span / 24) + 1);
              for (let t = 0; t < count && treesPlaced < MAX_TREES_PER_TILE; t++) {
                const h1 = coordHash(cx + t * 13.7, cz + t * 29.1);
                const h2 = coordHash(cz + t * 17.3, cx + t * 31.9);
                const px = cx + (h1 - 0.5) * span * 0.55;
                const pz = cz + (h2 - 0.5) * span * 0.55;
                addLowPolyTree(treeTrunkBuilder, treeFoliageBuilder, px, pz, 0.85 + h1 * 0.65);
                treesPlaced++;
              }
            }
          }
        }
      }
    };

    processGreenLayer(tile.layers.park, null);
    processGreenLayer(tile.layers.landcover, new Set(['grass', 'wood', 'wetland']));
    processGreenLayer(tile.layers.landuse, new Set(['park', 'cemetery', 'stadium', 'pitch', 'playground']));

    // 3. ROADS (transportation)
    const transLayer = tile.layers.transportation;
    const minimapRoads = [];
    if (transLayer) {
      for (let i = 0; i < transLayer.length; i++) {
        const f = transLayer.feature(i);
        if (f.type !== 2) continue;
        const cls = f.properties.class;
        const spec = ROAD_SPECS[cls];
        if (!spec) continue;
        if (f.properties.brunnel === 'tunnel') continue;

        const isBridge = f.properties.brunnel === 'bridge';
        const layerBoost = (Number(f.properties.layer) || 0) * 0.04;
        const y = spec.y + (isBridge ? 2.4 : 0) + layerBoost;

        for (const line of f.loadGeometry()) {
          if (line.length < 2) continue;
          const pts = line.map((p) => toXZ(p, f.extent));

          // Save major & minor roads for the 2D minimap
          if (cls !== 'path' && cls !== 'track') {
            minimapRoads.push({ pts, tier: spec.tier });
          }

          if (spec.tier === 'highway') {
            addRoadRibbon(roadCurbBuilder, pts, spec.width + 1.8, y - 0.03);
            addRoadRibbon(roadHighwayBuilder, pts, spec.width, y);
            addDashedCenterLine(laneLineHighwayBuilder, pts, y + 0.03, 5.5, 6.5, 0.34);
          } else if (spec.tier === 'major') {
            addRoadRibbon(roadCurbBuilder, pts, spec.width + 1.3, y - 0.025);
            addRoadRibbon(roadMajorBuilder, pts, spec.width, y);
            if (spec.centerLine) {
              addDashedCenterLine(laneLineBuilder, pts, y + 0.025, 3.8, 5.2, 0.24);
            }
          } else {
            addRoadRibbon(roadMinorBuilder, pts, spec.width, y);
          }
        }
      }
    }
    entry.roads = minimapRoads;

    // 4. 3D BUILDINGS
    const buildingLayer = tile.layers.building;
    const palette = this.theme.buildingPalette.map((hex) => new THREE.Color(hex));
    if (buildingLayer) {
      for (let i = 0; i < buildingLayer.length; i++) {
        const f = buildingLayer.feature(i);
        if (f.type !== 3 || f.properties.hide_3d) continue;

        const polys = classifyRings(f.loadGeometry());
        for (const poly of polys) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          const outer = ringsXZ[0];
          if (outer.length < 3) continue;

          const hSeed = coordHash(outer[0].x, outer[0].z);
          const minH = Number(f.properties.render_min_height) || 0;
          const rawH = Number(f.properties.render_height);
          const height = rawH > 1 ? Math.min(rawH, 280) : 8 + hSeed * 15;
          const topY = Math.max(minH + 3, height);

          const paletteIndex = Math.floor(hSeed * palette.length) % palette.length;
          const bColor = palette[paletteIndex];

          const startVert = wallBuilder.pos.length / 3;

          // Extrude outer and hole walls with proper outward normals & architectural UVs
          for (let rIdx = 0; rIdx < ringsXZ.length; rIdx++) {
            const ring = ringsXZ[rIdx];
            // Check winding in XZ so wall normals always point outward
            let areaXZ = 0;
            for (let k = 0, l = ring.length - 1; k < ring.length; l = k++) {
              areaXZ += (ring[l].x - ring[k].x) * (ring[k].z + ring[l].z);
            }
            const isOuter = rIdx === 0;
            // For outer ring, we want outward normal; invert if needed
            const flip = (isOuter && areaXZ < 0) || (!isOuter && areaXZ > 0);

            let distAccum = 0;
            for (let k = 0; k < ring.length; k++) {
              const pA = ring[k];
              const pB = ring[(k + 1) % ring.length];
              const a = flip ? pB : pA;
              const b = flip ? pA : pB;

              const dx = b.x - a.x;
              const dz = b.z - a.z;
              const segLen = Math.hypot(dx, dz);
              if (segLen < 0.25) continue;

              // Outward normal (rotated 90 deg)
              const nx = dz / segLen;
              const nz = -dx / segLen;

              const u0 = distAccum / 18;
              const u1 = (distAccum + segLen) / 18;
              const v0 = 0;
              const v1 = (topY - minH) / 22;

              wallBuilder.addQuad(
                a.x, minH, a.z,
                b.x, minH, b.z,
                b.x, topY, b.z,
                a.x, topY, a.z,
                nx, 0, nz,
                bColor,
                [u0, v0, u1, v0, u1, v1, u0, v1]
              );
              distAccum += segLen;
            }
          }

          const endVert = wallBuilder.pos.length / 3;
          if (endVert > startVert) {
            buildingRanges.push({ start: startVert, end: endVert, paletteIndex });
          }

          // Roof cap
          addFlatPolygon(roofBuilder, ringsXZ, topY);
        }
      }
    }

    // Assemble meshes into tileGroup
    const addMesh = (builder, mat, castShadow = false, receiveShadow = true) => {
      const geo = builder.build();
      if (!geo) return null;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      tileGroup.add(mesh);
      return mesh;
    };

    addMesh(waterBuilder, this.materials.water, false, true);
    addMesh(parkBuilder, this.materials.park, false, true);
    addMesh(treeTrunkBuilder, this.materials.treeTrunk, false, false);
    addMesh(treeFoliageBuilder, this.materials.treeFoliage, true, false);
    addMesh(roadCurbBuilder, this.materials.roadCurb, false, true);
    addMesh(roadMinorBuilder, this.materials.roadMinor, false, true);
    addMesh(roadMajorBuilder, this.materials.roadMajor, false, true);
    addMesh(roadHighwayBuilder, this.materials.roadHighway, false, true);
    addMesh(laneLineBuilder, this.materials.laneLine, false, false);
    addMesh(laneLineHighwayBuilder, this.materials.laneLineHighway, false, false);

    const wallMesh = addMesh(wallBuilder, this.materials.buildingWall, true, true);
    if (wallMesh) {
      entry.buildingMeta = {
        colorAttr: wallMesh.geometry.getAttribute('color'),
        ranges: buildingRanges,
      };
    }
    addMesh(roofBuilder, this.materials.buildingRoof, false, true);

    entry.group = tileGroup;
    this.group.add(tileGroup);
  }
}
