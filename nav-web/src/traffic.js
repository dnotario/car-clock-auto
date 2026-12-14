import * as THREE from 'three';

/**
 * Minimalist Living-City Ambient 3D Traffic System (`TrafficSystem`).
 * Spawns sleek Apple/CarPlay-style neutral sedans gliding smoothly in right-hand lanes
 * along loaded OSM major avenues & highways, with soft ground shadows and crisp
 * headlights/taillights illuminated in Moonlit Dark Mode.
 */
const MAX_CARS = 52;
const CAR_PALETTE_DAY = [0xf5f6f8, 0xd4d9e0, 0x8d99a8, 0x566476, 0xe8e2d8, 0x73859c];
const CAR_PALETTE_NIGHT = [0xc2ccd9, 0x8f9eb3, 0x627187, 0x455369, 0xa8b4c4, 0x7b8ea8];

function mergeSimpleGeos(geos) {
  let total = 0;
  for (const g of geos) total += g.getAttribute('position').count;
  const pos = new Float32Array(total * 3);
  const norm = new Float32Array(total * 3);
  let off = 0;
  for (const g of geos) {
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

function makePart(geo, tx, ty, tz, sx = 1, sy = 1, sz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(tx, ty, tz),
    new THREE.Quaternion(),
    new THREE.Vector3(sx, sy, sz)
  );
  g.applyMatrix4(m);
  g.computeVertexNormals();
  return g;
}

function buildTrafficGeos() {
  // Lower sleek sedan body (oriented facing -Z forward)
  const body = mergeSimpleGeos([
    makePart(new THREE.BoxGeometry(1.78, 0.54, 4.15), 0, 0.48, 0),
    makePart(new THREE.BoxGeometry(1.66, 0.22, 3.65), 0, 0.78, 0.1),
  ]);
  // Dark tinted greenhouse cabin
  const cabin = makePart(new THREE.BoxGeometry(1.48, 0.44, 2.05), 0, 1.02, 0.16);
  // Crisp white headlight pair (front = -Z)
  const headlights = mergeSimpleGeos([
    makePart(new THREE.BoxGeometry(0.36, 0.15, 0.08), -0.58, 0.56, -2.08),
    makePart(new THREE.BoxGeometry(0.36, 0.15, 0.08), 0.58, 0.56, -2.08),
  ]);
  // Ruby-red taillight bar (rear = +Z)
  const taillights = mergeSimpleGeos([
    makePart(new THREE.BoxGeometry(0.42, 0.14, 0.08), -0.56, 0.58, 2.08),
    makePart(new THREE.BoxGeometry(0.42, 0.14, 0.08), 0.56, 0.58, 2.08),
  ]);
  const shadow = new THREE.PlaneGeometry(2.6, 5.1);
  shadow.rotateX(-Math.PI / 2);
  return { body, cabin, headlights, taillights, shadow };
}

export class TrafficSystem {
  constructor(scene, theme) {
    this.scene = scene;
    this.theme = theme;
    this.geos = buildTrafficGeos();

    // Soft contact shadow decal texture
    const sc = document.createElement('canvas');
    sc.width = 64;
    sc.height = 64;
    const sctx = sc.getContext('2d');
    const sg = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    sg.addColorStop(0, 'rgba(10, 18, 30, 0.32)');
    sg.addColorStop(0.65, 'rgba(10, 18, 30, 0.12)');
    sg.addColorStop(1, 'rgba(10, 18, 30, 0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 64, 64);

    this.bodyMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    this.cabinMat = new THREE.MeshLambertMaterial({ color: theme.isDark ? 0x162030 : 0x3b4859 });
    this.headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff8e1 });
    this.taillightMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    this.shadowMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(sc),
      transparent: true,
      depthWrite: false,
    });

    this.group = new THREE.Group();
    this.bodyInst = new THREE.InstancedMesh(this.geos.body, this.bodyMat, MAX_CARS);
    this.cabinInst = new THREE.InstancedMesh(this.geos.cabin, this.cabinMat, MAX_CARS);
    this.headInst = new THREE.InstancedMesh(this.geos.headlights, this.headlightMat, MAX_CARS);
    this.tailInst = new THREE.InstancedMesh(this.geos.taillights, this.taillightMat, MAX_CARS);
    this.shadowInst = new THREE.InstancedMesh(this.geos.shadow, this.shadowMat, MAX_CARS);

    this.bodyInst.frustumCulled = false;
    this.cabinInst.frustumCulled = false;
    this.headInst.frustumCulled = false;
    this.tailInst.frustumCulled = false;
    this.shadowInst.frustumCulled = false;
    this.shadowInst.renderOrder = 2;

    this.group.add(this.shadowInst, this.bodyInst, this.cabinInst, this.headInst, this.tailInst);
    this.scene.add(this.group);

    this.cars = [];
    this.dummy = new THREE.Object3D();
    this.applyTheme(theme);
    this._hideAll();
  }

  _hideAll() {
    this.dummy.position.set(0, -50, 0);
    this.dummy.scale.set(0.001, 0.001, 0.001);
    this.dummy.updateMatrix();
    for (let i = 0; i < MAX_CARS; i++) {
      this.bodyInst.setMatrixAt(i, this.dummy.matrix);
      this.cabinInst.setMatrixAt(i, this.dummy.matrix);
      this.headInst.setMatrixAt(i, this.dummy.matrix);
      this.tailInst.setMatrixAt(i, this.dummy.matrix);
      this.shadowInst.setMatrixAt(i, this.dummy.matrix);
    }
    this._markDirty();
  }

  _markDirty() {
    this.bodyInst.instanceMatrix.needsUpdate = true;
    this.cabinInst.instanceMatrix.needsUpdate = true;
    this.headInst.instanceMatrix.needsUpdate = true;
    this.tailInst.instanceMatrix.needsUpdate = true;
    this.shadowInst.instanceMatrix.needsUpdate = true;
  }

  applyTheme(theme) {
    this.theme = theme;
    this.cabinMat.color.setHex(theme.isDark ? 0x141d2c : 0x3b4859);
    const pal = (theme.isDark ? CAR_PALETTE_NIGHT : CAR_PALETTE_DAY).map((h) => new THREE.Color(h));
    for (let i = 0; i < MAX_CARS; i++) {
      this.bodyInst.setColorAt(i, pal[i % pal.length]);
    }
    if (this.bodyInst.instanceColor) this.bodyInst.instanceColor.needsUpdate = true;
    this.headInst.visible = true;
    this.tailInst.visible = true;
    this.headlightMat.color.setHex(theme.isDark ? 0xfff4cf : 0xeef3f8);
    this.taillightMat.color.setHex(theme.isDark ? 0xff453a : 0xc8372d);
  }

  reset() {
    this.cars = [];
    this._hideAll();
  }

  _spawnCar(roads, playerX, playerZ, seedIdx) {
    const candidates = [];
    for (let i = 0; i < roads.length; i++) {
      const r = roads[i];
      if (r.tier !== 'major' && r.tier !== 'highway') continue;
      if (!r.pts || r.pts.length < 2) continue;
      const mid = r.pts[Math.floor(r.pts.length / 2)];
      const d = Math.hypot(mid.x - playerX, mid.z - playerZ);
      if (d > 28 && d < 320) candidates.push(r);
    }
    if (!candidates.length) return null;

    const chosen = candidates[(seedIdx * 7 + Math.floor(Math.random() * candidates.length)) % candidates.length];
    const dir = Math.random() > 0.5 ? 1 : -1;
    const pts = dir === 1 ? chosen.pts : chosen.pts.slice().reverse();
    const laneOffset = chosen.tier === 'highway' ? 3.2 : 2.35;
    const segIdx = Math.floor(Math.random() * Math.max(1, pts.length - 1));
    return {
      pts,
      segIdx,
      segT: Math.random(),
      speed: (chosen.tier === 'highway' ? 12.5 : 8.5) + Math.random() * 3.5,
      laneOffset,
      y: chosen.tier === 'highway' ? 0.22 : 0.16,
      x: pts[segIdx].x,
      z: pts[segIdx].z,
      heading: 0,
    };
  }

  update(dt, roads, playerX, playerZ) {
    if (!roads || roads.length === 0) return;

    // Populate ambient vehicles on loaded major roads
    while (this.cars.length < MAX_CARS) {
      const c = this._spawnCar(roads, playerX, playerZ, this.cars.length);
      if (!c) break;
      this.cars.push(c);
    }

    for (let i = 0; i < MAX_CARS; i++) {
      let c = this.cars[i];
      if (!c) {
        this.dummy.position.set(0, -50, 0);
        this.dummy.scale.set(0.001, 0.001, 0.001);
        this.dummy.updateMatrix();
        this.bodyInst.setMatrixAt(i, this.dummy.matrix);
        this.cabinInst.setMatrixAt(i, this.dummy.matrix);
        this.headInst.setMatrixAt(i, this.dummy.matrix);
        this.tailInst.setMatrixAt(i, this.dummy.matrix);
        this.shadowInst.setMatrixAt(i, this.dummy.matrix);
        continue;
      }

      // Advance smoothly along polyline
      let rem = c.speed * dt;
      let resp = false;
      while (rem > 0) {
        if (c.segIdx >= c.pts.length - 1) {
          resp = true;
          break;
        }
        const a = c.pts[c.segIdx];
        const b = c.pts[c.segIdx + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        if (len < 0.2) {
          c.segIdx++;
          c.segT = 0;
          continue;
        }
        const left = (1 - c.segT) * len;
        if (rem < left) {
          c.segT += rem / len;
          rem = 0;
        } else {
          rem -= left;
          c.segIdx++;
          c.segT = 0;
        }
      }

      if (resp || c.segIdx >= c.pts.length - 1) {
        const fresh = this._spawnCar(roads, playerX, playerZ, i + Math.floor(Math.random() * 50));
        if (fresh) {
          this.cars[i] = fresh;
          c = fresh;
        }
      }

      const a = c.pts[Math.min(c.segIdx, c.pts.length - 2)];
      const b = c.pts[Math.min(c.segIdx + 1, c.pts.length - 1)];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz) || 1;
      const ux = dx / len;
      const uz = dz / len;
      // Right-hand lane offset when traveling along (ux, uz): right normal = (-uz, ux)
      const rx = -uz;
      const rz = ux;

      c.x = a.x + dx * c.segT + rx * c.laneOffset;
      c.z = a.z + dz * c.segT + rz * c.laneOffset;
      // Mesh faces -Z, so rotation.y aligns -Z with (ux, uz)
      c.heading = Math.atan2(-ux, -uz);

      // Hide politely if too close to player's navigation puck or too far away
      const distPlayer = Math.hypot(c.x - playerX, c.z - playerZ);
      if (distPlayer < 16 || distPlayer > 380) {
        this.dummy.position.set(0, -50, 0);
        this.dummy.scale.set(0.001, 0.001, 0.001);
        this.dummy.updateMatrix();
      } else {
        this.dummy.position.set(c.x, c.y, c.z);
        this.dummy.rotation.set(0, c.heading, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
      }

      this.bodyInst.setMatrixAt(i, this.dummy.matrix);
      this.cabinInst.setMatrixAt(i, this.dummy.matrix);
      this.headInst.setMatrixAt(i, this.dummy.matrix);
      this.tailInst.setMatrixAt(i, this.dummy.matrix);

      // Ground contact shadow right beneath car
      if (distPlayer >= 16 && distPlayer <= 380) {
        this.dummy.position.set(c.x, c.y + 0.015, c.z);
        this.dummy.rotation.set(0, c.heading, 0);
        this.dummy.scale.set(1, 1, 1);
        this.dummy.updateMatrix();
      }
      this.shadowInst.setMatrixAt(i, this.dummy.matrix);
    }

    this._markDirty();
  }
}
