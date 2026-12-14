import * as THREE from 'three';
import { latLonToTile, tilePointToLatLon } from './geo.js';

const SAT_ZOOM = 16;
const SAT_RADIUS = 3; // 7x7 grid of z16 tiles (~2.2km x 2.2km high-res aerial imagery)

/**
 * Optional Live Satellite Hybrid 3D Ground Layer using free, keyless Esri World Imagery
 * (Maxar/aerial photography with Access-Control-Allow-Origin: *).
 * Streams z16 satellite tiles onto crisp ground quads beneath translucent 3D buildings & route ribbon.
 */
export class SatelliteLayer {
  constructor(scene, projection) {
    this.scene = scene;
    this.projection = projection;
    this.group = new THREE.Group();
    this.group.visible = false;
    this.scene.add(this.group);

    this.enabled = false;
    this.tiles = new Map();
    this.lastCenterKey = null;
    this.loader = new THREE.TextureLoader();
    this.loader.setCrossOrigin('anonymous');
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    this.group.visible = this.enabled;
    if (!this.enabled) {
      this.lastCenterKey = null;
    }
  }

  reset() {
    for (const entry of this.tiles.values()) {
      this._disposeEntry(entry);
    }
    this.tiles.clear();
    this.lastCenterKey = null;
  }

  _disposeEntry(entry) {
    if (entry.mesh) {
      this.group.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      entry.mesh.material.map?.dispose();
      entry.mesh.material.dispose();
    }
  }

  updateAround(lat, lon) {
    if (!this.enabled) return;
    const center = latLonToTile(lat, lon, SAT_ZOOM);
    const centerKey = `${center.z}/${center.x}/${center.y}`;
    if (centerKey === this.lastCenterKey) return;
    this.lastCenterKey = centerKey;

    const offsets = [];
    for (let dx = -SAT_RADIUS; dx <= SAT_RADIUS; dx++) {
      for (let dy = -SAT_RADIUS; dy <= SAT_RADIUS; dy++) {
        offsets.push([dx, dy, dx * dx + dy * dy]);
      }
    }
    offsets.sort((a, b) => a[2] - b[2]);

    for (const [dx, dy] of offsets) {
      const tx = center.x + dx;
      const ty = center.y + dy;
      const key = `${SAT_ZOOM}/${tx}/${ty}`;
      if (!this.tiles.has(key)) {
        this._loadTile(SAT_ZOOM, tx, ty, key);
      }
    }

    for (const [key, entry] of this.tiles.entries()) {
      const dist = Math.max(Math.abs(entry.tx - center.x), Math.abs(entry.ty - center.y));
      if (dist > SAT_RADIUS + 2) {
        this._disposeEntry(entry);
        this.tiles.delete(key);
      }
    }
  }

  _loadTile(z, tx, ty, key) {
    const entry = { tx, ty, z, mesh: null };
    this.tiles.set(key, entry);

    const nw = tilePointToLatLon(tx, ty, z, 0, 0, 1);
    const se = tilePointToLatLon(tx, ty, z, 1, 1, 1);
    const pNW = this.projection.latLonToXZ(nw.lat, nw.lon);
    const pSE = this.projection.latLonToXZ(se.lat, se.lon);

    const width = Math.abs(pSE.x - pNW.x);
    const height = Math.abs(pSE.z - pNW.z);
    const cx = (pNW.x + pSE.x) * 0.5;
    const cz = (pNW.z + pSE.z) * 0.5;

    const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`;
    this.loader.load(
      url,
      (tex) => {
        if (!this.tiles.has(key)) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        const geo = new THREE.PlaneGeometry(width + 0.4, height + 0.4);
        geo.rotateX(-Math.PI / 2);
        const mat = new THREE.MeshBasicMaterial({ map: tex });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(cx, 0.03, cz);
        mesh.renderOrder = 1;
        this.group.add(mesh);
        entry.mesh = mesh;
      },
      undefined,
      () => {
        // Silently ignore offline/failed aerial tiles
      }
    );
  }
}
