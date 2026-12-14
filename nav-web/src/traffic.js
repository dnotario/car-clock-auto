import * as THREE from 'three';

const TRAFFIC_COLORS = [
  0xf8fafc, // Pearl White
  0x22d3ee, // Miami Cyan
  0xfb7185, // Vice Coral
  0xfbbf24, // Sunset Gold
  0x94a3b8, // Metallic Silver
  0x1e293b, // Midnight Slate
  0x34d399, // Mint Pastel
];

/**
 * Ambient AI traffic cruising smoothly along real loaded OSM major roads.
 * Gives the city genuine GTA VI living-world atmosphere with blooming headlights & taillights.
 */
export class TrafficManager {
  constructor(scene, maxCars = 20) {
    this.scene = scene;
    this.maxCars = maxCars;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.cars = [];
    this._sharedGeos = {
      body: new THREE.BoxGeometry(1.9, 0.58, 4.15),
      cabin: new THREE.BoxGeometry(1.56, 0.48, 2.0),
      headlight: new THREE.BoxGeometry(1.5, 0.1, 0.08),
      taillight: new THREE.BoxGeometry(1.6, 0.1, 0.08),
    };
    this._sharedMats = {
      glass: new THREE.MeshStandardMaterial({ color: 0x101c2e, roughness: 0.15, metalness: 0.8 }),
      headlight: new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xeef9ff).multiplyScalar(2.1),
        toneMapped: false,
      }),
      taillight: new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xff2545).multiplyScalar(2.2),
        toneMapped: false,
      }),
      bodies: TRAFFIC_COLORS.map(
        (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.28, metalness: 0.55 })
      ),
    };

    for (let i = 0; i < maxCars; i++) {
      const mesh = this._createCarMesh(i);
      mesh.visible = false;
      this.group.add(mesh);
      this.cars.push({
        mesh,
        pts: null,
        segIdx: 0,
        segT: 0,
        dir: 1,
        speed: 9 + (i % 6) * 1.6,
      });
    }
  }

  _createCarMesh(idx) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(this._sharedGeos.body, this._sharedMats.bodies[idx % this._sharedMats.bodies.length]);
    body.position.y = 0.62;
    g.add(body);

    const cabin = new THREE.Mesh(this._sharedGeos.cabin, this._sharedMats.glass);
    cabin.position.set(0, 1.08, 0.18);
    g.add(cabin);

    const hl = new THREE.Mesh(this._sharedGeos.headlight, this._sharedMats.headlight);
    hl.position.set(0, 0.68, -2.08);
    g.add(hl);

    const tl = new THREE.Mesh(this._sharedGeos.taillight, this._sharedMats.taillight);
    tl.position.set(0, 0.72, 2.08);
    g.add(tl);

    return g;
  }

  _spawnOnNearbyRoad(car, playerX, playerZ, roads) {
    if (!roads || roads.length === 0) return false;
    // Try up to 16 random candidate major/highway roads within 320m of player
    for (let attempt = 0; attempt < 16; attempt++) {
      const r = roads[Math.floor(Math.random() * roads.length)];
      if (!r || r.tier === 'minor' || r.pts.length < 2) continue;
      const p0 = r.pts[0];
      const dist = Math.hypot(p0.x - playerX, p0.z - playerZ);
      if (dist < 40 || dist > 360) continue;

      car.pts = r.pts;
      car.dir = Math.random() < 0.5 ? 1 : -1;
      car.segIdx = car.dir === 1 ? 0 : r.pts.length - 2;
      car.segT = Math.random();
      car.mesh.visible = true;
      return true;
    }
    return false;
  }

  reset() {
    for (const c of this.cars) {
      c.pts = null;
      c.mesh.visible = false;
    }
  }

  update(dt, playerX, playerZ, roads) {
    if (!roads || roads.length === 0) return;

    for (const car of this.cars) {
      if (!car.pts) {
        this._spawnOnNearbyRoad(car, playerX, playerZ, roads);
        continue;
      }

      const a = car.pts[car.segIdx];
      const b = car.pts[car.segIdx + 1];
      if (!a || !b) {
        car.pts = null;
        car.mesh.visible = false;
        continue;
      }

      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segLen = Math.hypot(dx, dz);
      if (segLen < 0.5) {
        car.segIdx += car.dir;
        if (car.segIdx < 0 || car.segIdx >= car.pts.length - 1) {
          car.pts = null;
          car.mesh.visible = false;
        }
        continue;
      }

      car.segT += ((car.speed * dt) / segLen) * car.dir;
      if (car.segT > 1 || car.segT < 0) {
        car.segIdx += car.dir;
        if (car.segIdx < 0 || car.segIdx >= car.pts.length - 1) {
          car.pts = null;
          car.mesh.visible = false;
          continue;
        }
        car.segT = car.dir === 1 ? 0 : 1;
      }

      const curA = car.pts[car.segIdx];
      const curB = car.pts[car.segIdx + 1];
      const cdx = (curB.x - curA.x) * car.dir;
      const cdz = (curB.z - curA.z) * car.dir;
      const clen = Math.hypot(cdx, cdz) || 1;
      // Right-hand lane offset (~2.2m to the right of centerline)
      const rightX = -cdz / clen;
      const rightZ = cdx / clen;

      const x = curA.x + (curB.x - curA.x) * car.segT + rightX * 2.2;
      const z = curA.z + (curB.z - curA.z) * car.segT + rightZ * 2.2;

      // Recycle if too far from player or colliding right on top of player
      const dPlayer = Math.hypot(x - playerX, z - playerZ);
      if (dPlayer > 420) {
        car.pts = null;
        car.mesh.visible = false;
        continue;
      }

      car.mesh.position.set(x, 0.26, z);
      const heading = Math.atan2(cdx, -cdz);
      car.mesh.rotation.y = -heading;
      car.mesh.visible = dPlayer > 9; // Keep clear of player's exact position
    }
  }
}
