import * as THREE from 'three';
import { latLonToTile, tilePointToLatLon } from './geo.js';

/**
 * Multi-LOD 3-Tier Ultra-HD Satellite Hybrid Ground Layer:
 *  - Base Tier (z16, radius 3, y=0.014): ~2.5km x 2.5km instant horizon coverage everywhere on Earth
 *  - HD City Tier (z18, radius 3, y=0.032): 16x pixel density (~0.48m/px) across surrounding blocks
 *  - Ultra-HD Street Tier (z19, radius 2, y=0.048): 64x pixel density (~0.24m/px) right around the car
 *
 * Uses free, keyless Esri World Imagery (Maxar aerials, CORS=*) with full GPU anisotropic filtering
 * (up to 16x) and automatic rejection of small "not available" placeholder tiles at high zooms so
 * valid lower-zoom imagery underneath shines through seamlessly.
 */
const LOD_TIERS = [
  { z: 14, radius: 3, renderOrder: -90, minBytes: 1000, minAlt: 780, maxAlt: Infinity },
  { z: 16, radius: 2, renderOrder: -88, minBytes: 1200, minAlt: 0, maxAlt: 2200 },
  { z: 18, radius: 2, renderOrder: -86, minBytes: 2800, minAlt: 0, maxAlt: 880 },
  { z: 19, radius: 2, renderOrder: -84, minBytes: 3000, minAlt: 0, maxAlt: 360 },
];

export class SatelliteLayer {
  constructor(scene, projection, maxAnisotropy = 16) {
    this.scene = scene;
    this.projection = projection;
    this.maxAnisotropy = Math.max(4, Math.min(16, maxAnisotropy || 16));
    this.group = new THREE.Group();
    this.group.visible = false;
    this.scene.add(this.group);

    // One dedicated group per zoom tier so stale high-zoom tiles hide cleanly when zooming out
    this.tierGroups = new Map();
    for (const tier of LOD_TIERS) {
      const g = new THREE.Group();
      this.group.add(g);
      this.tierGroups.set(tier.z, g);
    }

    this.enabled = false;
    this.tiles = new Map();
    this.lastCenterKeys = new Map();
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    this.group.visible = this.enabled;
    if (!this.enabled) {
      this.lastCenterKeys.clear();
    }
  }

  reset() {
    for (const entry of this.tiles.values()) {
      this._disposeEntry(entry);
    }
    this.tiles.clear();
    this.lastCenterKeys.clear();
  }

  _disposeEntry(entry) {
    if (entry.abortController) entry.abortController.abort();
    if (entry.mesh) {
      const parent = this.tierGroups.get(entry.z) || this.group;
      parent.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      entry.mesh.material.map?.dispose();
      entry.mesh.material.dispose();
      entry.mesh = null;
    }
  }

  updateAround(lat, lon, camAlt = 100) {
    if (!this.enabled) return;

    for (const tier of LOD_TIERS) {
      const active = camAlt >= tier.minAlt && camAlt <= tier.maxAlt;
      const tierGroup = this.tierGroups.get(tier.z);
      if (tierGroup) tierGroup.visible = active;
      if (!active) continue;

      const center = latLonToTile(lat, lon, tier.z);
      const centerKey = `${tier.z}/${center.x}/${center.y}`;
      if (centerKey === this.lastCenterKeys.get(tier.z)) continue;
      this.lastCenterKeys.set(tier.z, centerKey);

      const offsets = [];
      for (let dx = -tier.radius; dx <= tier.radius; dx++) {
        for (let dy = -tier.radius; dy <= tier.radius; dy++) {
          offsets.push([dx, dy, dx * dx + dy * dy]);
        }
      }
      offsets.sort((a, b) => a[2] - b[2]);

      for (const [dx, dy] of offsets) {
        const tx = center.x + dx;
        const ty = center.y + dy;
        const key = `${tier.z}/${tx}/${ty}`;
        if (!this.tiles.has(key)) {
          this._loadTile(tier, tx, ty, key);
        }
      }

      // Evict far-away tiles belonging to this tier
      for (const [key, entry] of this.tiles.entries()) {
        if (entry.z !== tier.z) continue;
        const dist = Math.max(Math.abs(entry.tx - center.x), Math.abs(entry.ty - center.y));
        if (dist > tier.radius + 2) {
          this._disposeEntry(entry);
          this.tiles.delete(key);
        }
      }
    }
  }

  async _loadTile(tier, tx, ty, key) {
    const abortController = new AbortController();
    const entry = { tx, ty, z: tier.z, mesh: null, abortController };
    this.tiles.set(key, entry);

    const nw = tilePointToLatLon(tx, ty, tier.z, 0, 0, 1);
    const se = tilePointToLatLon(tx, ty, tier.z, 1, 1, 1);
    const pNW = this.projection.latLonToXZ(nw.lat, nw.lon);
    const pSE = this.projection.latLonToXZ(se.lat, se.lon);

    const width = Math.abs(pSE.x - pNW.x);
    const height = Math.abs(pSE.z - pNW.z);
    const cx = (pNW.x + pSE.x) * 0.5;
    const cz = (pNW.z + pSE.z) * 0.5;

    const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${tier.z}/${ty}/${tx}`;

    try {
      const res = await fetch(url, { mode: 'cors', signal: abortController.signal });
      if (!res.ok || !this.tiles.has(key)) return;
      const blob = await res.blob();
      // Reject tiny Esri "Map data not yet available" placeholder tiles at z18/z19 so lower LOD shines cleanly
      if (blob.size < tier.minBytes || !this.tiles.has(key)) return;

      const bitmap = await createImageBitmap(blob);
      if (!this.tiles.has(key)) {
        bitmap.close?.();
        return;
      }

      const tex = new THREE.Texture(bitmap);
      // WebGL2 ignores UNPACK_FLIP_Y_WEBGL for ImageBitmap sources, which previously rendered every
      // tile upside-down (North <-> South flipped). Keep flipY=false and map UVs explicitly below.
      tex.flipY = false;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = this.maxAnisotropy;
      tex.needsUpdate = true;

      // Tiny seam overlap prevents hairline subpixel cracks between adjacent satellite tiles
      const overlap = tier.z >= 18 ? 0.06 : 0.16;
      const geo = new THREE.PlaneGeometry(width + overlap, height + overlap);
      geo.rotateX(-Math.PI / 2);
      // With tex.flipY = false, image row 0 (North) is v=0 and row H-1 (South) is v=1.
      // After rotateX(-PI/2), North (-Z) vertices have default v=1 and South (+Z) have v=0, so invert v.
      const uvAttr = geo.attributes.uv;
      for (let i = 0; i < uvAttr.count; i++) {
        uvAttr.setY(i, 1 - uvAttr.getY(i));
      }
      uvAttr.needsUpdate = true;

      // depthWrite:false + strict monotonic per-tier renderOrder (-90 -> -88 -> -86 -> -84) guarantees
      // zero z-fighting between LOD tiers, adjacent tile overlaps, or 3D routes/buildings above.
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        toneMapped: false,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cx, 0.0, cz);
      mesh.renderOrder = tier.renderOrder;
      const parent = this.tierGroups.get(tier.z) || this.group;
      parent.add(mesh);
      entry.mesh = mesh;
    } catch {
      // Silently ignore aborted or offline aerial tiles
    }
  }
}
