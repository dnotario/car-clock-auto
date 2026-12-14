import * as THREE from 'three';

/**
 * Video-game holographic route ribbon, floating 3D turn chevrons, and destination beacon.
 */
export class RouteRenderer {
  constructor(scene, theme) {
    this.scene = scene;
    this.theme = theme;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.ribbonMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uColorPrimary: { value: new THREE.Color(theme.routePrimary) },
        uColorSecondary: { value: new THREE.Color(theme.routeSecondary) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorPrimary;
        uniform vec3 uColorSecondary;
        varying vec2 vUv;

        void main() {
          // vUv.x: across road width [0, 1], vUv.y: distance along route in meters
          float cx = abs(vUv.x - 0.5) * 2.0; // 0 at center, 1 at edge
          float edgeGlow = smoothstep(0.68, 0.96, cx) * (1.0 - smoothstep(0.96, 1.0, cx));

          // Animated forward-flowing holographic chevrons
          float chevronPhase = fract((vUv.y * 0.11) - (uTime * 1.15) - cx * 0.42);
          float chevron = smoothstep(0.0, 0.14, chevronPhase) * (1.0 - smoothstep(0.24, 0.42, chevronPhase));
          chevron *= (1.0 - smoothstep(0.75, 0.95, cx));

          // Soft base body
          float baseAlpha = 0.24 * (1.0 - smoothstep(0.85, 1.0, cx));
          float alpha = clamp(baseAlpha + chevron * 0.65 + edgeGlow * 0.85, 0.0, 0.95);

          vec3 col = mix(uColorSecondary, uColorPrimary, clamp(chevron + edgeGlow * 0.7, 0.0, 1.0));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    this.turnMarkers = [];
    this.beacon = null;
    this.ribbonMesh = null;
  }

  applyTheme(theme) {
    this.theme = theme;
    this.ribbonMat.uniforms.uColorPrimary.value.setHex(theme.routePrimary);
    this.ribbonMat.uniforms.uColorSecondary.value.setHex(theme.routeSecondary);
    for (const m of this.turnMarkers) {
      if (m.userData.mat) m.userData.mat.color.setHex(theme.routePrimary);
    }
    if (this.beacon) {
      this.beacon.userData.beamMat.color.setHex(theme.routePrimary);
      this.beacon.userData.diamondMat.color.setHex(theme.routePrimary);
      this.beacon.userData.ringMat.color.setHex(theme.routeSecondary);
    }
  }

  clear() {
    if (this.ribbonMesh) {
      this.group.remove(this.ribbonMesh);
      this.ribbonMesh.geometry.dispose();
      this.ribbonMesh = null;
    }
    for (const m of this.turnMarkers) {
      this.group.remove(m);
      m.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      });
    }
    this.turnMarkers = [];
    if (this.beacon) {
      this.group.remove(this.beacon);
      this.beacon.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      });
      this.beacon = null;
    }
  }

  /**
   * Build the 3D holographic ribbon, turn gates, and destination beacon.
   * @param {Array<{x: number, z: number}>} pointsXZ - Route polyline in local meters
   * @param {Array<{x: number, z: number, modifier?: string, type?: string, bearingAfter?: number}>} maneuvers
   */
  setRoute(pointsXZ, maneuvers = []) {
    this.clear();
    if (!pointsXZ || pointsXZ.length < 2) return;

    this._buildRibbon(pointsXZ);
    this._buildTurnMarkers(maneuvers);
    const end = pointsXZ[pointsXZ.length - 1];
    this._buildBeacon(end.x, end.z);
  }

  _buildRibbon(pts) {
    const halfWidth = 2.6;
    const y = 0.46;
    const positions = [];
    const uvs = [];
    const indices = [];

    let dist = 0;
    const normals = [];
    for (let i = 0; i < pts.length; i++) {
      let dx = 0, dz = 0;
      if (i > 0) {
        const d1x = pts[i].x - pts[i - 1].x;
        const d1z = pts[i].z - pts[i - 1].z;
        const l1 = Math.hypot(d1x, d1z) || 1;
        dx += d1x / l1;
        dz += d1z / l1;
      }
      if (i < pts.length - 1) {
        const d2x = pts[i + 1].x - pts[i].x;
        const d2z = pts[i + 1].z - pts[i].z;
        const l2 = Math.hypot(d2x, d2z) || 1;
        dx += d2x / l2;
        dz += d2z / l2;
      }
      const len = Math.hypot(dx, dz) || 1;
      normals.push({ nx: -dz / len, nz: dx / len });
    }

    for (let i = 0; i < pts.length; i++) {
      if (i > 0) {
        dist += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      }
      const { nx, nz } = normals[i];
      const p = pts[i];
      positions.push(p.x - nx * halfWidth, y, p.z - nz * halfWidth);
      positions.push(p.x + nx * halfWidth, y, p.z + nz * halfWidth);
      uvs.push(0, dist, 1, dist);

      if (i < pts.length - 1) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    this.ribbonMesh = new THREE.Mesh(geo, this.ribbonMat);
    this.ribbonMesh.renderOrder = 5;
    this.group.add(this.ribbonMesh);
  }

  _buildTurnMarkers(maneuvers) {
    for (const m of maneuvers) {
      if (m.type === 'depart' || m.type === 'arrive') continue;
      const g = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        color: this.theme.routePrimary,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      });

      // Holographic floating chevron ring
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.2, 24), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.55;
      g.add(ring);

      // Floating directional arrow crystal pointing in bearingAfter
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.8, 4), mat);
      arrow.rotation.x = -Math.PI / 2;
      arrow.position.y = 4.2;
      if (Number.isFinite(m.bearingAfter)) {
        arrow.rotation.z = 0;
        const arrowPivot = new THREE.Group();
        arrowPivot.add(arrow);
        arrowPivot.rotation.y = -(m.bearingAfter * Math.PI) / 180;
        g.add(arrowPivot);
      } else {
        g.add(arrow);
      }

      g.position.set(m.x, 0, m.z);
      g.userData = { mat, baseY: 0, phase: Math.random() * Math.PI * 2 };
      this.group.add(g);
      this.turnMarkers.push(g);
    }
  }

  _buildBeacon(x, z) {
    const g = new THREE.Group();

    const beamMat = new THREE.MeshBasicMaterial({
      color: this.theme.routePrimary,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.4, 95, 20, 1, true), beamMat);
    beam.position.y = 48;
    g.add(beam);

    const diamondMat = new THREE.MeshBasicMaterial({
      color: this.theme.routePrimary,
      transparent: true,
      opacity: 0.92,
    });
    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 0), diamondMat);
    diamond.position.y = 10;
    g.add(diamond);

    const ringMat = new THREE.MeshBasicMaterial({
      color: this.theme.routeSecondary,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.2, 5.4, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.6;
    g.add(ring);

    g.position.set(x, 0, z);
    g.userData = { diamond, ring, beamMat, diamondMat, ringMat };
    this.group.add(g);
    this.beacon = g;
  }

  update(elapsedSec) {
    this.ribbonMat.uniforms.uTime.value = elapsedSec;
    for (const m of this.turnMarkers) {
      m.position.y = Math.sin(elapsedSec * 2.8 + m.userData.phase) * 0.45;
    }
    if (this.beacon) {
      const { diamond, ring } = this.beacon.userData;
      diamond.rotation.y = elapsedSec * 1.8;
      diamond.position.y = 10 + Math.sin(elapsedSec * 2.5) * 1.1;
      const pulse = 1 + Math.sin(elapsedSec * 3.2) * 0.14;
      ring.scale.set(pulse, pulse, 1);
    }
  }
}
