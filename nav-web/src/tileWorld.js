import * as THREE from 'three';
import { VectorTile } from '@mapbox/vector-tile';
import Pbf from 'pbf';
import earcut from 'earcut';
import { latLonToTile, tilePointToLatLon } from './geo.js';
import { createBuildingMaterial, createRoofMaterial, createTreeCanopyMaterial, createWaterMaterial } from './themes.js';

const TILE_ZOOM = 14;
const TILE_RADIUS = 1; // 3x3 z14 grid (~2.5km x 2.5km)

const ROAD_SPECS = {
  motorway: { width: 14.5, casing: 2.2, tier: 'highway', centerLine: true },
  trunk: { width: 12.6, casing: 2.0, tier: 'highway', centerLine: true },
  primary: { width: 10.8, casing: 1.7, tier: 'major', centerLine: true },
  secondary: { width: 9.2, casing: 1.5, tier: 'major', centerLine: true },
  tertiary: { width: 7.8, casing: 1.3, tier: 'major', centerLine: false },
  minor: { width: 6.2, casing: 1.1, tier: 'local', centerLine: false },
  service: { width: 4.4, casing: 0.9, tier: 'local', centerLine: false },
  track: { width: 3.0, casing: 0.0, tier: 'local', centerLine: false },
  path: { width: 2.0, casing: 0.0, tier: 'local', centerLine: false },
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

class MeshBuilder {
  constructor() {
    this.pos = [];
    this.norm = [];
  }

  addTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz) {
    this.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    this.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  }

  addQuad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz) {
    this.addTri(ax, ay, az, bx, by, bz, cx, cy, cz, nx, ny, nz);
    this.addTri(ax, ay, az, cx, cy, cz, dx, dy, dz, nx, ny, nz);
  }

  build() {
    if (this.pos.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.norm, 3));
    geo.computeBoundingSphere();
    return geo;
  }
}

/** Specialized builder for Google Maps vertical-AO minimalist 3D building walls */
class BuildingWallBuilder {
  constructor() {
    this.pos = [];
    this.norm = [];
    this.heightRatio = [];
    this.tint = [];
  }

  addWallQuad(ax, ay0, az, bx, by0, bz, topY, nx, nz, tint) {
    // Outward-facing CCW triangles: (a0, b1, b0) and (a0, a1, b1)
    // Cross product (b1-a0)x(b0-a0) = (+dz*H, 0, -dx*H), matching outward normal (nx, 0, nz).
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

/** Add an 8-segment round disc cap at a road vertex so corners & junctions are seamless */
function addRoundCap(builder, cx, cz, radius, y) {
  const segs = 8;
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

/** Crisp cartographic road ribbon with round joint caps at every vertex */
function addCappedRoadRibbon(builder, pts, width, y) {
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

    builder.addQuad(
      a.x + nx, y, a.z + nz,
      b.x + nx, y, b.z + nz,
      b.x - nx, y, b.z - nz,
      a.x - nx, y, a.z - nz,
      0, 1, 0
    );
    addRoundCap(builder, a.x, a.z, half, y);
  }
  const last = pts[pts.length - 1];
  addRoundCap(builder, last.x, last.z, half, y);
}

/** Subtle dashed centerline markings */
function addDashedCenterLine(builder, pts, y, dashLen = 4.0, gapLen = 6.0, width = 0.22) {
  if (pts.length < 2) return;
  const half = width * 0.5;
  let accum = 0;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 1.2) continue;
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
        if (remDash > 0.7) {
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
        d += Math.max(0.25, Math.min(period - phase, segLen - d));
      }
    }
    accum += segLen;
  }
}

/** Soft modern rounded Google Maps park tree (octahedral rounded sphere canopy + subtle trunk) */
function addModernParkTree(trunkBuilder, canopyBuilder, x, z, scale = 1) {
  const th = 2.0 * scale;
  const tr = 0.22 * scale;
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
    trunkBuilder.addQuad(x0, 0, z0, x1, 0, z1, x1, th, z1, x0, th, z0, mx / ml, 0, mz / ml);
  }

  // Soft rounded 6-sided double-dome canopy (clean modern cartographic look)
  const cy = th + 1.9 * scale;
  const rx = 2.2 * scale;
  const ry = 2.0 * scale;
  const segs = 6;
  const rings = [
    { y: cy - ry * 0.85, r: rx * 0.55 },
    { y: cy, r: rx },
    { y: cy + ry * 0.72, r: rx * 0.52 },
  ];
  for (let r = 0; r < rings.length - 1; r++) {
    const r0 = rings[r];
    const r1 = rings[r + 1];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const midA = (a0 + a1) * 0.5;
      canopyBuilder.addQuad(
        x + Math.cos(a0) * r0.r, r0.y, z + Math.sin(a0) * r0.r,
        x + Math.cos(a1) * r0.r, r0.y, z + Math.sin(a1) * r0.r,
        x + Math.cos(a1) * r1.r, r1.y, z + Math.sin(a1) * r1.r,
        x + Math.cos(a0) * r1.r, r1.y, z + Math.sin(a0) * r1.r,
        Math.cos(midA) * 0.85, 0.5, Math.sin(midA) * 0.85
      );
    }
  }
  // Top cap
  const topR = rings[rings.length - 1];
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    canopyBuilder.addTri(
      x + Math.cos(a0) * topR.r, topR.y, z + Math.sin(a0) * topR.r,
      x + Math.cos(a1) * topR.r, topR.y, z + Math.sin(a1) * topR.r,
      x, cy + ry, z,
      0, 1, 0
    );
  }
}

/** Create a crisp high-DPI Google Maps-style floating street label sprite */
function createStreetLabelSprite(text, theme) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const fontSize = 26;
  ctx.font = `600 ${fontSize}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;
  const textW = Math.ceil(ctx.measureText(text).width);
  const padX = 18;
  const w = Math.min(460, textW + padX * 2);
  const h = 44;

  canvas.width = w;
  canvas.height = h;
  ctx.font = `600 ${fontSize}px system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;

  // Crisp rounded pill
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(r, 2);
  ctx.lineTo(w - r, 2);
  ctx.quadraticCurveTo(w - 2, 2, w - 2, r);
  ctx.quadraticCurveTo(w - 2, h - 2, w - r, h - 2);
  ctx.lineTo(r, h - 2);
  ctx.quadraticCurveTo(2, h - 2, 2, r);
  ctx.quadraticCurveTo(2, 2, r, 2);
  ctx.closePath();

  ctx.fillStyle = theme.labelBg;
  ctx.fill();
  ctx.strokeStyle = theme.labelBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = theme.labelText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 1, w - padX * 1.4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  const worldH = 5.4;
  const worldW = (w / h) * worldH;
  sprite.scale.set(worldW, worldH, 1);
  sprite.renderOrder = 12;
  sprite.userData = { labelText: text };
  return sprite;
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
      // Offline fallback active
    }
  }

  _createSharedMaterials(theme) {
    this.buildingWallMat = createBuildingMaterial(theme);
    this.buildingRoofMat = createRoofMaterial(theme);
    this.treeCanopyMat = createTreeCanopyMaterial(theme);
    this.waterMat = createWaterMaterial(theme);

    // Shared smooth geometries for instanced Google Maps botanical trees
    this.sharedTreeGeos = {
      canopy: new THREE.IcosahedronGeometry(1, 2),
      trunk: new THREE.CylinderGeometry(0.18, 0.28, 1, 8),
      shadow: (() => {
        const g = new THREE.PlaneGeometry(1, 1);
        g.rotateX(-Math.PI / 2);
        return g;
      })(),
    };
    const tsc = document.createElement('canvas');
    tsc.width = 64;
    tsc.height = 64;
    const tctx = tsc.getContext('2d');
    const tg = tctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    tg.addColorStop(0, 'rgba(15, 23, 42, 0.24)');
    tg.addColorStop(0.65, 'rgba(15, 23, 42, 0.09)');
    tg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    tctx.fillStyle = tg;
    tctx.fillRect(0, 0, 64, 64);

    this.materials = {
      ground: new THREE.MeshBasicMaterial({ color: theme.groundColor }),
      water: this.waterMat,
      park: new THREE.MeshBasicMaterial({ color: theme.parkColor }),
      treeTrunk: new THREE.MeshLambertMaterial({ color: theme.treeTrunk }),
      treeCanopy: this.treeCanopyMat,
      treeShadow: new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(tsc),
        transparent: true,
        depthWrite: false,
      }),
      roadLocalCasing: new THREE.MeshBasicMaterial({ color: theme.roadLocalCasing }),
      roadLocal: new THREE.MeshBasicMaterial({ color: theme.roadLocal }),
      roadMajorCasing: new THREE.MeshBasicMaterial({ color: theme.roadMajorCasing }),
      roadMajor: new THREE.MeshBasicMaterial({ color: theme.roadMajor }),
      roadHighwayCasing: new THREE.MeshBasicMaterial({ color: theme.roadHighwayCasing }),
      roadHighway: new THREE.MeshBasicMaterial({ color: theme.roadHighway }),
      laneLine: new THREE.MeshBasicMaterial({ color: theme.laneLine }),
      laneLineHighway: new THREE.MeshBasicMaterial({ color: theme.laneLineHighway }),
      buildingWall: this.buildingWallMat,
      buildingRoof: this.buildingRoofMat,
      buildingEdge: new THREE.LineBasicMaterial({
        color: theme.buildingEdge,
      }),
    };
  }

  _createGroundPlane(theme) {
    const geo = new THREE.PlaneGeometry(5400, 5400);
    geo.rotateX(-Math.PI / 2);
    this.groundMesh = new THREE.Mesh(geo, this.materials.ground);
    this.groundMesh.position.y = -0.25;
    this.groundMesh.name = 'ground';
    this.scene.add(this.groundMesh);
  }

  applyTheme(theme) {
    this.theme = theme;
    this.materials.ground.color.setHex(theme.groundColor);
    this.materials.park.color.setHex(theme.parkColor);
    this.materials.treeTrunk.color.setHex(theme.treeTrunk);
    this.materials.roadLocalCasing.color.setHex(theme.roadLocalCasing);
    this.materials.roadLocal.color.setHex(theme.roadLocal);
    this.materials.roadMajorCasing.color.setHex(theme.roadMajorCasing);
    this.materials.roadMajor.color.setHex(theme.roadMajor);
    this.materials.roadHighwayCasing.color.setHex(theme.roadHighwayCasing);
    this.materials.roadHighway.color.setHex(theme.roadHighway);
    this.materials.laneLine.color.setHex(theme.laneLine);
    this.materials.laneLineHighway.color.setHex(theme.laneLineHighway);
    this.materials.buildingEdge.color.setHex(theme.buildingEdge);

    // Update architectural building wall, roof & botanical tree shaders
    const bu = this.buildingWallMat.uniforms;
    bu.uBaseColor.value.setHex(theme.buildingBase);
    bu.uTopColor.value.setHex(theme.buildingTop);
    bu.uSunDir.value.set(...theme.sunPos).normalize();
    bu.uFogColor.value.setHex(theme.fogColor);
    bu.uFogNear.value = theme.fogNear;
    bu.uFogFar.value = theme.fogFar;

    const ru = this.buildingRoofMat.uniforms;
    ru.uRoofColor.value.setHex(theme.buildingRoof);
    ru.uFogColor.value.setHex(theme.fogColor);
    ru.uFogNear.value = theme.fogNear;
    ru.uFogFar.value = theme.fogFar;

    const tu = this.treeCanopyMat.uniforms;
    tu.uBaseColor.value.setHex(theme.treeCanopy);
    tu.uTopColor.value.setHex(theme.treeCanopyTop);
    tu.uSunDir.value.set(...theme.sunPos).normalize();
    tu.uFogColor.value.setHex(theme.fogColor);
    tu.uFogNear.value = theme.fogNear;
    tu.uFogFar.value = theme.fogFar;

    // Update water shader
    const wu = this.waterMat.uniforms;
    wu.uWaterColor.value.setHex(theme.waterColor);
    wu.uShoreColor.value.setHex(theme.waterShore);
    wu.uFogColor.value.setHex(theme.fogColor);
    wu.uFogNear.value = theme.fogNear;
    wu.uFogFar.value = theme.fogFar;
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
        if (obj.geometry && !obj.userData.sharedGeo) obj.geometry.dispose();
        if (obj.isSprite) {
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
    }
  }

  getMinimapRoads() {
    if (this._roadsDirty) {
      const out = [];
      const lbls = [];
      for (const entry of this.tiles.values()) {
        if (entry.roads) {
          for (const r of entry.roads) out.push(r);
        }
        if (entry.labels) {
          for (const l of entry.labels) lbls.push(l);
        }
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

  async _loadTile(z, tx, ty, key) {
    const abortController = new AbortController();
    const entry = { tx, ty, z, group: null, roads: [], labels: [], abortController };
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
      // Ignore failed tile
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
    const treeCanopyBuilder = new MeshBuilder();

    const localCasing = new MeshBuilder();
    const localFill = new MeshBuilder();
    const majorCasing = new MeshBuilder();
    const majorFill = new MeshBuilder();
    const highwayCasing = new MeshBuilder();
    const highwayFill = new MeshBuilder();
    const laneLine = new MeshBuilder();
    const laneLineHighway = new MeshBuilder();

    const wallBuilder = new BuildingWallBuilder();
    const roofBuilder = new MeshBuilder();
    const roofEdgePositions = [];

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
          addFlatPolygon(waterBuilder, ringsXZ, -0.14);
        }
      }
    }
    const waterwayLayer = tile.layers.waterway;
    if (waterwayLayer) {
      for (let i = 0; i < waterwayLayer.length; i++) {
        const f = waterwayLayer.feature(i);
        if (f.type !== 2) continue;
        for (const line of f.loadGeometry()) {
          addCappedRoadRibbon(waterBuilder, line.map((p) => toXZ(p, f.extent)), 6.0, -0.12);
        }
      }
    }

    // 2. PARKS & SMOOTH INSTANCED ORGANIC TREES (strictly point-in-polygon verified)
    const treeSpots = [];
    const MAX_TREES = 55;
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

          if (treeSpots.length < MAX_TREES && ringsXZ[0].length >= 3) {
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
            if (span > 14) {
              const target = Math.min(6, Math.floor(span / 24) + 1);
              let added = 0;
              for (let t = 0; t < target * 3 && added < target && treeSpots.length < MAX_TREES; t++) {
                const h1 = coordHash(minX + t * 19.3, minZ + t * 37.1);
                const h2 = coordHash(minZ + t * 23.7, minX + t * 41.9);
                const px = minX + (0.15 + h1 * 0.7) * spanX;
                const pz = minZ + (0.15 + h2 * 0.7) * spanZ;
                if (!pointInPoly(px, pz, outer)) continue;
                treeSpots.push({ x: px, z: pz, scale: 0.9 + h1 * 0.5, seed: h2 });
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

    // 3. ROADS WITH SEAMLESS ROUND CAPS & CRISP GOOGLE MAPS CASINGS
    const transLayer = tile.layers.transportation;
    const minimapRoads = [];
    if (transLayer) {
      for (let i = 0; i < transLayer.length; i++) {
        const f = transLayer.feature(i);
        if (f.type !== 2) continue;
        const cls = f.properties.class;
        const spec = ROAD_SPECS[cls];
        if (!spec || f.properties.brunnel === 'tunnel') continue;

        const isBridge = f.properties.brunnel === 'bridge';
        const bridgeY = isBridge ? 2.2 : 0;

        for (const line of f.loadGeometry()) {
          if (line.length < 2) continue;
          const pts = line.map((p) => toXZ(p, f.extent));

          if (cls !== 'path' && cls !== 'track') {
            minimapRoads.push({ pts, tier: spec.tier });
          }

          if (spec.tier === 'highway') {
            addCappedRoadRibbon(highwayCasing, pts, spec.width + spec.casing, 0.18 + bridgeY);
            addCappedRoadRibbon(highwayFill, pts, spec.width, 0.21 + bridgeY);
            addDashedCenterLine(laneLineHighway, pts, 0.23 + bridgeY, 5.0, 6.5, 0.28);
          } else if (spec.tier === 'major') {
            addCappedRoadRibbon(majorCasing, pts, spec.width + spec.casing, 0.11 + bridgeY);
            addCappedRoadRibbon(majorFill, pts, spec.width, 0.14 + bridgeY);
            if (spec.centerLine) {
              addDashedCenterLine(laneLine, pts, 0.16 + bridgeY, 3.6, 5.6, 0.2);
            }
          } else {
            if (spec.casing > 0) {
              addCappedRoadRibbon(localCasing, pts, spec.width + spec.casing, 0.05 + bridgeY);
            }
            addCappedRoadRibbon(localFill, pts, spec.width, 0.08 + bridgeY);
          }
        }
      }
    }
    entry.roads = minimapRoads;

    // 4. SOLID SCULPTED GOOGLE MAPS 3D BUILDINGS (Exact Outward Winding + Corner Creases)
    const buildingLayer = tile.layers.building;
    if (buildingLayer) {
      for (let i = 0; i < buildingLayer.length; i++) {
        const f = buildingLayer.feature(i);
        if (f.type !== 3 || f.properties.hide_3d) continue;

        for (const poly of classifyRings(f.loadGeometry())) {
          const ringsXZ = [poly.outer, ...poly.holes].map((r) => r.map((p) => toXZ(p, f.extent)));
          const outer = ringsXZ[0];
          if (outer.length < 3) continue;

          const hSeed = coordHash(outer[0].x, outer[0].z);
          const minH = Number(f.properties.render_min_height) || 0;
          const rawH = Number(f.properties.render_height);
          // Clean Google Maps Driving-Mode proportions (5.5m..24m)
          const height = rawH > 1 ? Math.min(4.2 + Math.log1p(rawH) * 4.4, 24) : 5.2 + hSeed * 4.8;
          const topY = Math.max(minH + 3.0, height);

          for (let rIdx = 0; rIdx < ringsXZ.length; rIdx++) {
            const ring = ringsXZ[rIdx];
            // Exact shoelace area in XZ: positive => (dz, -dx) points OUTWARD on outer rings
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
                // Crisp architectural roof rim
                roofEdgePositions.push(a.x, topY + 0.04, a.z, b.x, topY + 0.04, b.z);

                // Subtle vertical corner crease where adjacent walls turn > 35 deg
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

          addFlatPolygon(roofBuilder, ringsXZ, topY);
        }
      }
    }

    // 5. MULTI-SAMPLE STREET LABEL ANCHORS (rendered crisply by 2D MapLabelOverlay)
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
          // Sample along long avenues every ~130m so nearby visible segments always get a label anchor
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
          // Fallback midpoint for short streets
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

    // 6. SELECT TOP-RANKED OSM LANDMARK POIs (parks, transit, cafes, civic landmarks)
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

    const addMesh = (builder, mat) => {
      const geo = builder.build();
      if (!geo) return null;
      const mesh = new THREE.Mesh(geo, mat);
      tileGroup.add(mesh);
      return mesh;
    };

    addMesh(waterBuilder, this.materials.water);
    addMesh(parkBuilder, this.materials.park);

    // Build smooth Google Maps 3D organic trees via InstancedMesh (2-puff crown + trunk + ground shadow)
    if (treeSpots.length > 0) {
      const dummy = new THREE.Object3D();
      const trunkInst = new THREE.InstancedMesh(this.sharedTreeGeos.trunk, this.materials.treeTrunk, treeSpots.length);
      const shadowInst = new THREE.InstancedMesh(this.sharedTreeGeos.shadow, this.materials.treeShadow, treeSpots.length);
      const canopyInst = new THREE.InstancedMesh(this.sharedTreeGeos.canopy, this.materials.treeCanopy, treeSpots.length * 2);
      trunkInst.userData.sharedGeo = true;
      shadowInst.userData.sharedGeo = true;
      canopyInst.userData.sharedGeo = true;

      for (let i = 0; i < treeSpots.length; i++) {
        const { x, z, scale, seed } = treeSpots[i];
        const trunkH = 2.1 * scale;

        // Soft ground contact shadow
        dummy.position.set(x, 0.04, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(5.4 * scale, 1, 5.4 * scale);
        dummy.updateMatrix();
        shadowInst.setMatrixAt(i, dummy.matrix);

        // Clean tapered trunk
        dummy.position.set(x, trunkH * 0.5, z);
        dummy.scale.set(scale, trunkH, scale);
        dummy.updateMatrix();
        trunkInst.setMatrixAt(i, dummy.matrix);

        // Primary smooth organic canopy puff
        const mainR = 2.35 * scale;
        dummy.position.set(x, trunkH + mainR * 0.72, z);
        dummy.rotation.set(0, seed * Math.PI * 2, 0);
        dummy.scale.set(mainR, mainR * 0.88, mainR);
        dummy.updateMatrix();
        canopyInst.setMatrixAt(i * 2, dummy.matrix);

        // Secondary offset botanical crown puff for natural silhouette
        const subR = 1.65 * scale;
        const ang = seed * Math.PI * 2;
        dummy.position.set(
          x + Math.cos(ang) * mainR * 0.45,
          trunkH + mainR * 0.95,
          z + Math.sin(ang) * mainR * 0.45
        );
        dummy.scale.set(subR, subR * 0.86, subR);
        dummy.updateMatrix();
        canopyInst.setMatrixAt(i * 2 + 1, dummy.matrix);
      }

      trunkInst.instanceMatrix.needsUpdate = true;
      shadowInst.instanceMatrix.needsUpdate = true;
      canopyInst.instanceMatrix.needsUpdate = true;
      tileGroup.add(shadowInst, trunkInst, canopyInst);
    }

    addMesh(localCasing, this.materials.roadLocalCasing);
    addMesh(localFill, this.materials.roadLocal);
    addMesh(majorCasing, this.materials.roadMajorCasing);
    addMesh(majorFill, this.materials.roadMajor);
    addMesh(highwayCasing, this.materials.roadHighwayCasing);
    addMesh(highwayFill, this.materials.roadHighway);
    addMesh(laneLine, this.materials.laneLine);
    addMesh(laneLineHighway, this.materials.laneLineHighway);

    addMesh(wallBuilder, this.materials.buildingWall);
    addMesh(roofBuilder, this.materials.buildingRoof);

    if (roofEdgePositions.length > 0) {
      const edgeGeo = new THREE.BufferGeometry();
      edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(roofEdgePositions, 3));
      const lines = new THREE.LineSegments(edgeGeo, this.materials.buildingEdge);
      tileGroup.add(lines);
    }

    entry.group = tileGroup;
    this.group.add(tileGroup);
  }
}
