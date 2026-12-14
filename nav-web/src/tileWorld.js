import * as THREE from 'three';
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import earcut from 'earcut';
import { latLonToTile, tilePointToLatLon } from './geo.js';
import { createAsphaltTexture, createFacadeAtlas, createWaterMaterial } from './themes.js';

const TILE_ZOOM = 14;
const TILE_RADIUS = 1; // 3x3 grid of z14 tiles (~2.5km x 2.5km)

const ROAD_SPECS = {
  motorway: { width: 15.8, y: 0.30, tier: 'highway', centerLine: true, lamps: true, palms: false },
  trunk: { width: 13.4, y: 0.26, tier: 'highway', centerLine: true, lamps: true, palms: true },
  primary: { width: 11.4, y: 0.22, tier: 'major', centerLine: true, lamps: true, palms: true },
  secondary: { width: 9.6, y: 0.18, tier: 'major', centerLine: true, lamps: true, palms: true },
  tertiary: { width: 8.0, y: 0.15, tier: 'major', centerLine: true, lamps: false, palms: false },
  minor: { width: 6.4, y: 0.12, tier: 'minor', centerLine: false, lamps: false, palms: false },
  service: { width: 4.5, y: 0.09, tier: 'minor', centerLine: false, lamps: false, palms: false },
  track: { width: 3.0, y: 0.07, tier: 'minor', centerLine: false, lamps: false, palms: false },
  path: { width: 2.0, y: 0.06, tier: 'minor', centerLine: false, lamps: false, palms: false },
};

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
      if (uvs) this.uv.push(...uvs);
      else this.uv.push(0, 0, 1, 0, 1, 1);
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

  addBox(cx, baseY, cz, sx, sy, sz, color = null) {
    const hx = sx * 0.5;
    const hz = sz * 0.5;
    const y0 = baseY;
    const y1 = baseY + sy;
    // +Z
    this.addQuad(cx - hx, y0, cz + hz, cx + hx, y0, cz + hz, cx + hx, y1, cz + hz, cx - hx, y1, cz + hz, 0, 0, 1, color);
    // -Z
    this.addQuad(cx + hx, y0, cz - hz, cx - hx, y0, cz - hz, cx - hx, y1, cz - hz, cx + hx, y1, cz - hz, 0, 0, -1, color);
    // +X
    this.addQuad(cx + hx, y0, cz + hz, cx + hx, y0, cz - hz, cx + hx, y1, cz - hz, cx + hx, y1, cz + hz, 1, 0, 0, color);
    // -X
    this.addQuad(cx - hx, y0, cz - hz, cx - hx, y0, cz + hz, cx - hx, y1, cz + hz, cx - hx, y1, cz - hz, -1, 0, 0, color);
    // +Y top
    this.addQuad(cx - hx, y1, cz + hz, cx + hx, y1, cz + hz, cx + hx, y1, cz - hz, cx - hx, y1, cz - hz, 0, 1, 0, color);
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
    const crossY = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    if (crossY >= 0) {
      builder.addTri(ax, y, az, bx, y, bz, cx, y, cz, 0, 1, 0, color);
    } else {
      builder.addTri(ax, y, az, cx, y, cz, bx, y, bz, 0, 1, 0, color);
    }
  }
}

/** Textured asphalt road ribbon with clean UVs along road length & width */
function addRoadRibbon(builder, pts, width, y, withUV = false) {
  if (pts.length < 2) return;
  const half = width * 0.5;
  let dist = 0;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const nx = (-dz / len) * half;
    const nz = (dx / len) * half;
    const ex = (dx / len) * (half * 0.32);
    const ez = (dz / len) * (half * 0.32);

    const a1x = a.x - ex + nx, a1z = a.z - ez + nz;
    const a2x = a.x - ex - nx, a2z = a.z - ez - nz;
    const b1x = b.x + ex + nx, b1z = b.z + ez + nz;
    const b2x = b.x + ex - nx, b2z = b.z + ez - nz;

    const v0 = dist / 14;
    const v1 = (dist + len) / 14;
    dist += len;

    builder.addQuad(
      a1x, y, a1z,
      b1x, y, b1z,
      b2x, y, b2z,
      a2x, y, a2z,
      0, 1, 0,
      null,
      withUV ? [0, v0, 0, v1, 1, v1, 1, v0] : null
    );
  }
}

/** Dashed lane center markings with safe loop step */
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

/**
 * Iconic Vice City tropical Palm Tree: gently curving slender 3-segment trunk
 * with 7 arching layered palm fronds!
 */
function addPalmTree(trunkBuilder, frondBuilder, x, z, scale = 1, seed = 0.5) {
  const leanAngle = seed * Math.PI * 2;
  const leanX = Math.cos(leanAngle) * 1.15 * scale;
  const leanZ = Math.sin(leanAngle) * 1.15 * scale;
  const totalH = 9.5 * scale;

  // 3-segment curved trunk
  const segs = 3;
  let px = x, py = 0, pz = z;
  let pr = 0.28 * scale;
  for (let s = 1; s <= segs; s++) {
    const t = s / segs;
    const nx = x + leanX * t * t;
    const ny = totalH * t;
    const nz = z + leanZ * t * t;
    const nr = (0.28 - 0.11 * t) * scale;

    for (let k = 0; k < 4; k++) {
      const a0 = (k / 4) * Math.PI * 2;
      const a1 = ((k + 1) / 4) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const midA = (a0 + a1) * 0.5;
      trunkBuilder.addQuad(
        px + c0 * pr, py, pz + s0 * pr,
        px + c1 * pr, py, pz + s1 * pr,
        nx + c1 * nr, ny, nz + s1 * nr,
        nx + c0 * nr, ny, nz + s0 * nr,
        Math.cos(midA), 0.1, Math.sin(midA)
      );
    }
    px = nx;
    py = ny;
    pz = nz;
    pr = nr;
  }

  // 7 arching tropical palm fronds radiating from crown (px, py, pz)
  const fronds = 7;
  for (let i = 0; i < fronds; i++) {
    const ang = (i / fronds) * Math.PI * 2 + seed * 3.1;
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    const sideX = -dirZ;
    const sideZ = dirX;

    const len1 = 2.0 * scale;
    const len2 = 4.1 * scale;
    const wMid = 0.55 * scale;

    // Mid arching point (rises slightly)
    const mx = px + dirX * len1;
    const my = py + 0.65 * scale;
    const mz = pz + dirZ * len1;

    // Drooping tip
    const tx = px + dirX * len2;
    const ty = py - 1.15 * scale;
    const tz = pz + dirZ * len2;

    // Double-sided angled frond leaflets
    frondBuilder.addTri(
      px, py + 0.1, pz,
      mx + sideX * wMid, my, mz + sideZ * wMid,
      mx - sideX * wMid, my, mz - sideZ * wMid,
      0, 1, 0
    );
    frondBuilder.addTri(
      mx + sideX * wMid, my, mz + sideZ * wMid,
      tx, ty, tz,
      mx - sideX * wMid, my, mz - sideZ * wMid,
      dirX * 0.4, 0.85, dirZ * 0.4
    );
  }
}

/** Stylized Vice City boulevard streetlamp with curved arm and glowing HDR bulb */
function addStreetLamp(poleBuilder, bulbBuilder, x, z, inwardX, inwardZ, height = 7.4) {
  // Slender pole
  poleBuilder.addBox(x, 0, z, 0.24, height, 0.24);
  // Overhang arm reaching toward road
  const armLen = 2.4;
  const ax = x + inwardX * armLen * 0.5;
  const az = z + inwardZ * armLen * 0.5;
  poleBuilder.addBox(ax, height - 0.18, az, Math.abs(inwardX) * armLen + 0.24, 0.18, Math.abs(inwardZ) * armLen + 0.24);
  // Glowing HDR lamp head
  const bx = x + inwardX * armLen;
  const bz = z + inwardZ * armLen;
  bulbBuilder.addBox(bx, height - 0.42, bz, 0.65, 0.26, 0.65);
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
    this._cachedRoads = [];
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
      // Fallback template + offline fallback already configured
    }
  }

  _createSharedMaterials(theme) {
    this.facadeSets = createFacadeAtlas(theme.facadeMode);
    this.asphaltTex = createAsphaltTexture();
    this.waterMat = createWaterMaterial(theme);

    const makeWallMat = (set, roughness, metalness) =>
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        vertexColors: true,
        map: set.map,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: set.emissiveMap,
        emissiveIntensity: theme.windowGlow,
        roughness,
        metalness,
      });

    this.materials = {
      ground: new THREE.MeshStandardMaterial({ color: theme.groundColor, roughness: 0.94, metalness: 0.04 }),
      water: this.waterMat,
      park: new THREE.MeshStandardMaterial({ color: theme.parkColor, roughness: 0.9, metalness: 0.0 }),
      palmTrunk: new THREE.MeshStandardMaterial({ color: theme.palmTrunk, roughness: 0.9, flatShading: true }),
      palmFrond: new THREE.MeshStandardMaterial({
        color: theme.palmFrond,
        roughness: 0.72,
        side: THREE.DoubleSide,
        flatShading: true,
      }),
      sidewalk: new THREE.MeshStandardMaterial({
        color: theme.roadSidewalk,
        roughness: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: 2,
      }),
      roadMinor: new THREE.MeshStandardMaterial({
        color: theme.roadMinor,
        map: this.asphaltTex,
        roughness: 0.62,
        metalness: 0.14,
        polygonOffset: true,
        polygonOffsetFactor: 1,
      }),
      roadMajor: new THREE.MeshStandardMaterial({
        color: theme.roadAsphalt,
        map: this.asphaltTex,
        roughness: 0.48,
        metalness: 0.22,
      }),
      roadHighway: new THREE.MeshStandardMaterial({
        color: theme.roadHighway,
        map: this.asphaltTex,
        roughness: 0.44,
        metalness: 0.25,
      }),
      laneLine: new THREE.MeshBasicMaterial({ color: theme.laneLine }),
      laneLineHighway: new THREE.MeshBasicMaterial({ color: theme.laneLineHighway }),
      lampPole: new THREE.MeshStandardMaterial({ color: 0x262c38, roughness: 0.5, metalness: 0.7 }),
      lampBulb: new THREE.MeshBasicMaterial({
        color: new THREE.Color(theme.lampGlow).multiplyScalar(theme.lampIntensity),
        toneMapped: false,
      }),
      wallGlass: makeWallMat(this.facadeSets.glass, 0.22, 0.58),
      wallDeco: makeWallMat(this.facadeSets.deco, 0.72, 0.08),
      wallCommercial: makeWallMat(this.facadeSets.commercial, 0.42, 0.35),
      wallUrban: makeWallMat(this.facadeSets.urban, 0.78, 0.06),
      buildingRoof: new THREE.MeshStandardMaterial({ color: theme.buildingRoof, roughness: 0.82, metalness: 0.12 }),
      neonTrim: new THREE.MeshBasicMaterial({
        color: 0xffffff,
        vertexColors: true,
        toneMapped: false,
      }),
    };
  }

  _createGroundPlane(theme) {
    const geo = new THREE.PlaneGeometry(5400, 5400);
    geo.rotateX(-Math.PI / 2);
    this.groundMesh = new THREE.Mesh(geo, this.materials.ground);
    this.groundMesh.position.y = -0.35;
    this.groundMesh.name = 'ground';
    this.scene.add(this.groundMesh);
  }

  applyTheme(theme) {
    this.theme = theme;
    this.materials.ground.color.setHex(theme.groundColor);
    this.materials.park.color.setHex(theme.parkColor);
    this.materials.palmTrunk.color.setHex(theme.palmTrunk);
    this.materials.palmFrond.color.setHex(theme.palmFrond);
    this.materials.sidewalk.color.setHex(theme.roadSidewalk);
    this.materials.roadMinor.color.setHex(theme.roadMinor);
    this.materials.roadMajor.color.setHex(theme.roadAsphalt);
    this.materials.roadHighway.color.setHex(theme.roadHighway);
    this.materials.laneLine.color.setHex(theme.laneLine);
    this.materials.laneLineHighway.color.setHex(theme.laneLineHighway);
    this.materials.buildingRoof.color.setHex(theme.buildingRoof);
    this.materials.lampBulb.color.setHex(theme.lampGlow).multiplyScalar(theme.lampIntensity);

    // Update animated water shader uniforms
    const wu = this.waterMat.uniforms;
    wu.uDeep.value.setHex(theme.waterDeep);
    wu.uShallow.value.setHex(theme.waterShallow);
    wu.uReflect.value.setHex(theme.waterReflect);
    wu.uSunColor.value.setHex(theme.skySun);
    wu.uSunDir.value.set(...theme.sunDir).normalize();
    wu.uFogColor.value.setHex(theme.fogColor);
    wu.uFogNear.value = theme.fogNear;
    wu.uFogFar.value = theme.fogFar;

    // Swap 4 facade texture sets
    if (this.facadeSets) {
      for (const s of Object.values(this.facadeSets)) {
        s.map.dispose();
        s.emissiveMap.dispose();
      }
    }
    this.facadeSets = createFacadeAtlas(theme.facadeMode);
    const pairs = [
      ['wallGlass', 'glass'],
      ['wallDeco', 'deco'],
      ['wallCommercial', 'commercial'],
      ['wallUrban', 'urban'],
    ];
    for (const [matKey, setKey] of pairs) {
      const m = this.materials[matKey];
      m.map = this.facadeSets[setKey].map;
      m.emissiveMap = this.facadeSets[setKey].emissiveMap;
      m.emissiveIntensity = theme.windowGlow;
      m.needsUpdate = true;
    }

    // Retint existing building vertex colors + neon roof accents
    const palette = theme.buildingPalette.map((hex) => new THREE.Color(hex));
    const neons = theme.neonColors.map((hex) => new THREE.Color(hex).multiplyScalar(theme.neonIntensity));
    for (const entry of this.tiles.values()) {
      if (entry.wallMetas) {
        for (const meta of entry.wallMetas) {
          const { colorAttr, ranges } = meta;
          for (const item of ranges) {
            const c = palette[item.paletteIndex % palette.length];
            for (let v = item.start; v < item.end; v++) {
              colorAttr.setXYZ(v, c.r, c.g, c.b);
            }
          }
          colorAttr.needsUpdate = true;
        }
      }
      if (entry.neonMeta) {
        const { colorAttr, ranges } = entry.neonMeta;
        for (const item of ranges) {
          const c = neons[item.neonIndex % neons.length];
          for (let v = item.start; v < item.end; v++) {
            colorAttr.setXYZ(v, c.r, c.g, c.b);
          }
        }
        colorAttr.needsUpdate = true;
      }
    }
  }

  update(elapsedSec) {
    this.waterMat.uniforms.uTime.value = elapsedSec;
  }

  updateAround(lat, lon, carX, carZ) {
    this.groundMesh.position.x = carX;
    this.groundMesh.position.z = carZ;

    if (this.pendingBuilds.length > 0) {
      const next = this.pendingBuilds.shift();
      if (this.tiles.has(next.key)) {
        const tile = new VectorTile(new Pbf(next.buf));
        this._buildTileGeometry(tile, next.entry);
        this._roadsDirty = true;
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

    for (const [key, entry] of this.tiles.entries()) {
      const dist = Math.max(Math.abs(entry.tx - center.x), Math.abs(entry.ty - center.y));
      if (dist > TILE_RADIUS + 1) {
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
    this._cachedRoads = [];
    this._roadsDirty = true;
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

  getMinimapRoads() {
    if (this._roadsDirty) {
      const out = [];
      for (const entry of this.tiles.values()) {
        if (entry.roads) {
          for (const r of entry.roads) out.push(r);
        }
      }
      this._cachedRoads = out;
      this._roadsDirty = false;
    }
    return this._cachedRoads;
  }

  async _loadTile(z, tx, ty, key) {
    const abortController = new AbortController();
    const entry = { tx, ty, z, group: null, roads: [], abortController, wallMetas: [], neonMeta: null };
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
        if (!buf && hasBundledOffline) this.offlineOnly = true;
      }
      if (!buf && hasBundledOffline) {
        const res = await fetch(offlineUrl);
        if (res.ok) buf = await res.arrayBuffer();
      }
      if (!buf || !this.tiles.has(key)) return;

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
    const palmTrunkBuilder = new MeshBuilder();
    const palmFrondBuilder = new MeshBuilder();
    const lampPoleBuilder = new MeshBuilder();
    const lampBulbBuilder = new MeshBuilder();

    const sidewalkBuilder = new MeshBuilder();
    const roadMinorBuilder = new MeshBuilder(true);
    const roadMajorBuilder = new MeshBuilder(true);
    const roadHighwayBuilder = new MeshBuilder(true);
    const laneLineBuilder = new MeshBuilder();
    const laneLineHighwayBuilder = new MeshBuilder();

    // 4 architectural facade style batches
    const wallBuilders = {
      glass: { builder: new MeshBuilder(true, true), ranges: [], matKey: 'wallGlass' },
      deco: { builder: new MeshBuilder(true, true), ranges: [], matKey: 'wallDeco' },
      commercial: { builder: new MeshBuilder(true, true), ranges: [], matKey: 'wallCommercial' },
      urban: { builder: new MeshBuilder(true, true), ranges: [], matKey: 'wallUrban' },
    };
    const roofBuilder = new MeshBuilder();
    const neonBuilder = new MeshBuilder(false, true);
    const neonRanges = [];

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
        for (const poly of classifyRings(f.loadGeometry())) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          addFlatPolygon(waterBuilder, ringsXZ, -0.16);
        }
      }
    }
    const waterwayLayer = tile.layers.waterway;
    if (waterwayLayer) {
      for (let i = 0; i < waterwayLayer.length; i++) {
        const f = waterwayLayer.feature(i);
        if (f.type !== 2) continue;
        for (const line of f.loadGeometry()) {
          addRoadRibbon(waterBuilder, line.map((p) => toXZ(p, f.extent)), 6.5, -0.14, false);
        }
      }
    }

    // 2. PARKS & TROPICAL PALM GROVES
    let palmsPlaced = 0;
    const MAX_PARK_PALMS = 85;
    const processGreenLayer = (layer, allowClasses) => {
      if (!layer) return;
      for (let i = 0; i < layer.length; i++) {
        const f = layer.feature(i);
        if (f.type !== 3) continue;
        if (allowClasses && !allowClasses.has(f.properties.class)) continue;
        for (const poly of classifyRings(f.loadGeometry())) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          addFlatPolygon(parkBuilder, ringsXZ, 0.02);

          if (palmsPlaced < MAX_PARK_PALMS && ringsXZ[0].length >= 3) {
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
            if (span > 14) {
              const count = Math.min(7, Math.floor(span / 22) + 1);
              for (let t = 0; t < count && palmsPlaced < MAX_PARK_PALMS; t++) {
                const h1 = coordHash(cx + t * 13.7, cz + t * 29.1);
                const h2 = coordHash(cz + t * 17.3, cx + t * 31.9);
                addPalmTree(
                  palmTrunkBuilder,
                  palmFrondBuilder,
                  cx + (h1 - 0.5) * span * 0.55,
                  cz + (h2 - 0.5) * span * 0.55,
                  0.85 + h1 * 0.45,
                  h2
                );
                palmsPlaced++;
              }
            }
          }
        }
      }
    };

    processGreenLayer(tile.layers.park, null);
    processGreenLayer(tile.layers.landcover, new Set(['grass', 'wood', 'wetland']));
    processGreenLayer(tile.layers.landuse, new Set(['park', 'cemetery', 'stadium', 'pitch', 'playground']));

    // 3. ROADS, SIDEWALKS, BOULEVARD PALMS & STREETLAMPS
    const transLayer = tile.layers.transportation;
    const minimapRoads = [];
    let lampsPlaced = 0;
    let roadPalmsPlaced = 0;
    const MAX_LAMPS = 75;
    const MAX_ROAD_PALMS = 65;

    if (transLayer) {
      for (let i = 0; i < transLayer.length; i++) {
        const f = transLayer.feature(i);
        if (f.type !== 2) continue;
        const cls = f.properties.class;
        const spec = ROAD_SPECS[cls];
        if (!spec || f.properties.brunnel === 'tunnel') continue;

        const isBridge = f.properties.brunnel === 'bridge';
        const layerBoost = (Number(f.properties.layer) || 0) * 0.04;
        const y = spec.y + (isBridge ? 2.4 : 0) + layerBoost;

        for (const line of f.loadGeometry()) {
          if (line.length < 2) continue;
          const pts = line.map((p) => toXZ(p, f.extent));

          if (cls !== 'path' && cls !== 'track') {
            minimapRoads.push({ pts, tier: spec.tier });
          }

          if (spec.tier === 'highway') {
            addRoadRibbon(sidewalkBuilder, pts, spec.width + 2.4, y - 0.03, false);
            addRoadRibbon(roadHighwayBuilder, pts, spec.width, y, true);
            addDashedCenterLine(laneLineHighwayBuilder, pts, y + 0.03, 5.5, 6.5, 0.34);
          } else if (spec.tier === 'major') {
            addRoadRibbon(sidewalkBuilder, pts, spec.width + 2.2, y - 0.025, false);
            addRoadRibbon(roadMajorBuilder, pts, spec.width, y, true);
            if (spec.centerLine) {
              addDashedCenterLine(laneLineBuilder, pts, y + 0.025, 3.8, 5.2, 0.24);
            }
          } else {
            addRoadRibbon(roadMinorBuilder, pts, spec.width, y, true);
          }

          // Scatter boulevard streetlamps & Vice City palms along major avenues
          if ((spec.lamps || spec.palms) && !isBridge) {
            let accum = 24;
            for (let s = 0; s < pts.length - 1; s++) {
              const a = pts[s];
              const b = pts[s + 1];
              const dx = b.x - a.x;
              const dz = b.z - a.z;
              const segLen = Math.hypot(dx, dz);
              if (segLen < 8) continue;
              const ux = dx / segLen;
              const uz = dz / segLen;
              const perpX = -uz;
              const perpZ = ux;

              let d = accum;
              while (d < segLen) {
                const bx = a.x + ux * d;
                const bz = a.z + uz * d;
                const side = ((s + Math.floor(d)) % 2 === 0) ? 1 : -1;
                const offset = spec.width * 0.5 + 1.5;
                if (spec.lamps && lampsPlaced < MAX_LAMPS) {
                  addStreetLamp(
                    lampPoleBuilder,
                    lampBulbBuilder,
                    bx + perpX * offset * side,
                    bz + perpZ * offset * side,
                    -perpX * side,
                    -perpZ * side
                  );
                  lampsPlaced++;
                }
                if (spec.palms && roadPalmsPlaced < MAX_ROAD_PALMS && d + 22 < segLen) {
                  const px = a.x + ux * (d + 22) - perpX * (offset + 0.8) * side;
                  const pz = a.z + uz * (d + 22) - perpZ * (offset + 0.8) * side;
                  const h = coordHash(px, pz);
                  addPalmTree(palmTrunkBuilder, palmFrondBuilder, px, pz, 0.85 + h * 0.35, h);
                  roadPalmsPlaced++;
                }
                d += 64;
              }
              accum = Math.max(12, d - segLen);
            }
          }
        }
      }
    }
    entry.roads = minimapRoads;

    // 4. 3D ARCHITECTURAL BUILDINGS (4 Facade Styles + Rooftop Mechanicals + Vice Neon Roof Trim)
    const buildingLayer = tile.layers.building;
    const palette = this.theme.buildingPalette.map((hex) => new THREE.Color(hex));
    const neonPalette = this.theme.neonColors.map((hex) => new THREE.Color(hex).multiplyScalar(this.theme.neonIntensity));

    if (buildingLayer) {
      for (let i = 0; i < buildingLayer.length; i++) {
        const f = buildingLayer.feature(i);
        if (f.type !== 3 || f.properties.hide_3d) continue;

        for (const poly of classifyRings(f.loadGeometry())) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          const outer = ringsXZ[0];
          if (outer.length < 3) continue;

          const hSeed = coordHash(outer[0].x, outer[0].z);
          const hSeed2 = coordHash(outer[0].z * 1.3, outer[0].x * 0.7);
          const minH = Number(f.properties.render_min_height) || 0;
          const rawH = Number(f.properties.render_height);
          const height = rawH > 1 ? Math.min(rawH, 290) : 9 + hSeed * 16;
          const topY = Math.max(minH + 3.5, height);

          // Choose architectural facade style based on building height & deterministic hash
          let styleKey = 'urban';
          if (topY > 44) styleKey = hSeed2 < 0.62 ? 'glass' : 'commercial';
          else if (topY > 20) styleKey = hSeed2 < 0.38 ? 'deco' : hSeed2 < 0.72 ? 'commercial' : 'glass';
          else styleKey = hSeed2 < 0.52 ? 'deco' : 'urban';

          const batch = wallBuilders[styleKey];
          const paletteIndex = Math.floor(hSeed * palette.length) % palette.length;
          const bColor = palette[paletteIndex];

          const startVert = batch.builder.pos.length / 3;
          const hasNeonTrim = topY > 14 && hSeed2 > 0.62;
          const neonIndex = Math.floor(hSeed * neonPalette.length) % neonPalette.length;
          const neonCol = neonPalette[neonIndex];
          const neonStartVert = neonBuilder.pos.length / 3;

          // Extrude walls
          for (let rIdx = 0; rIdx < ringsXZ.length; rIdx++) {
            const ring = ringsXZ[rIdx];
            let areaXZ = 0;
            for (let k = 0, l = ring.length - 1; k < ring.length; l = k++) {
              areaXZ += (ring[l].x - ring[k].x) * (ring[k].z + ring[l].z);
            }
            const isOuter = rIdx === 0;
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

              const nx = dz / segLen;
              const nz = -dx / segLen;

              const u0 = distAccum / 20;
              const u1 = (distAccum + segLen) / 20;
              const v0 = 0;
              const v1 = (topY - minH) / 24;

              batch.builder.addQuad(
                a.x, minH, a.z,
                b.x, minH, b.z,
                b.x, topY, b.z,
                a.x, topY, a.z,
                nx, 0, nz,
                bColor,
                [u0, v0, u1, v0, u1, v1, u0, v1]
              );

              // Glowing Vice City neon roof rim strip on outer edge
              if (hasNeonTrim && isOuter) {
                const stripH = topY > 45 ? 0.65 : 0.42;
                const off = 0.08;
                neonBuilder.addQuad(
                  a.x + nx * off, topY - stripH, a.z + nz * off,
                  b.x + nx * off, topY - stripH, b.z + nz * off,
                  b.x + nx * off, topY + 0.08, b.z + nz * off,
                  a.x + nx * off, topY + 0.08, a.z + nz * off,
                  nx, 0, nz,
                  neonCol
                );
              }

              distAccum += segLen;
            }
          }

          const endVert = batch.builder.pos.length / 3;
          if (endVert > startVert) {
            batch.ranges.push({ start: startVert, end: endVert, paletteIndex });
          }
          const neonEndVert = neonBuilder.pos.length / 3;
          if (neonEndVert > neonStartVert) {
            neonRanges.push({ start: neonStartVert, end: neonEndVert, neonIndex });
          }

          // Roof cap
          addFlatPolygon(roofBuilder, ringsXZ, topY);

          // Procedural rooftop penthouse mechanicals & skyscraper spires
          if (topY > 22 && outer.length >= 4) {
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
            const bw = Math.min(maxX - minX, maxZ - minZ);
            if (bw > 10) {
              const phW = Math.min(bw * 0.42, 14);
              const phH = Math.min(topY * 0.12, 6.5);
              roofBuilder.addBox(cx, topY, cz, phW, phH, phW * 0.85);
              if (topY > 60) {
                roofBuilder.addBox(cx, topY + phH, cz, 0.45, 11 + hSeed * 9, 0.45);
              }
            }
          }
        }
      }
    }

    const addMesh = (builder, mat) => {
      const geo = builder.build();
      if (!geo) return null;
      const mesh = new THREE.Mesh(geo, mat);
      tileGroup.add(mesh);
      return mesh;
    };

    addMesh(waterBuilder, this.materials.water);
    addMesh(parkBuilder, this.materials.park);
    addMesh(palmTrunkBuilder, this.materials.palmTrunk);
    addMesh(palmFrondBuilder, this.materials.palmFrond);
    addMesh(lampPoleBuilder, this.materials.lampPole);
    addMesh(lampBulbBuilder, this.materials.lampBulb);
    addMesh(sidewalkBuilder, this.materials.sidewalk);
    addMesh(roadMinorBuilder, this.materials.roadMinor);
    addMesh(roadMajorBuilder, this.materials.roadMajor);
    addMesh(roadHighwayBuilder, this.materials.roadHighway);
    addMesh(laneLineBuilder, this.materials.laneLine);
    addMesh(laneLineHighwayBuilder, this.materials.laneLineHighway);

    for (const batch of Object.values(wallBuilders)) {
      const m = addMesh(batch.builder, this.materials[batch.matKey]);
      if (m) {
        entry.wallMetas.push({
          colorAttr: m.geometry.getAttribute('color'),
          ranges: batch.ranges,
        });
      }
    }
    addMesh(roofBuilder, this.materials.buildingRoof);

    const neonMesh = addMesh(neonBuilder, this.materials.neonTrim);
    if (neonMesh) {
      entry.neonMeta = {
        colorAttr: neonMesh.geometry.getAttribute('color'),
        ranges: neonRanges,
      };
    }

    entry.group = tileGroup;
    this.group.add(tileGroup);
  }
}
