import * as THREE from 'three';

/**
 * GTA VI / Vice City HDR holographic route ribbon, glowing floating turn gates,
 * and towering destination beacon designed to pair with UnrealBloomPass.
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
      toneMapped: false,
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
          float cx = abs(vUv.x - 0.5) * 2.0;
          float edgeRail = smoothstep(0.76, 0.94, cx) * (1.0 - smoothstep(0.95, 1.0, cx));

          // Crisp forward-scrolling holographic racing chevrons
          float chevronPhase = fract((vUv.y * 0.12) - (uTime * 1.35) - cx * 0.45);
          float chevron = smoothstep(0.0, 0.12, chevronPhase) * (1.0 - smoothstep(0.22, 0.36, chevronPhase));
          chevron *= (1.0 - smoothstep(0.72, 0.92, cx));

          float baseAlpha = 0.2 * (1.0 - smoothstep(0.84, 1.0, cx));
          float alpha = clamp(baseAlpha + chevron * 0.72 + edgeRail * 0.92, 0.0, 0.96);

          // HDR boost on chevrons & side rails for crisp UnrealBloom glow
          vec3 col = mix(uColorSecondary, uColorPrimary, clamp(chevron + edgeRail * 0.6, 0.0, 1.0));
          col *= (1.05 + chevron * 0.75 + edgeRail * 0.95);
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
      if (m.userData.mat) m.userData.mat.color.setHex(theme.routePrimary).multiplyScalar(1.8);
    }
    if (this.beacon) {
      this.beacon.userData.beamMat.color.setHex(theme.routeSecondary).multiplyScalar(1.4);
      this.beacon.userData.diamondMat.color.setHex(theme.routePrimary).multiplyScalar(2.0);
      this.beacon.userData.ringMat.color.setHex(theme.routePrimary).multiplyScalar(1.8);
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

  setRoute(pointsXZ, maneuvers = []) {
    this.clear();
    if (!pointsXZ || pointsXZ.length < 2) return;

    this._buildRibbon(pointsXZ);
    this._buildTurnMarkers(maneuvers);
    const end = pointsXZ[pointsXZ.length - 1];
    this._buildBeacon(end.x, end.z);
  }

  _buildRibbon(pts) {
    const halfWidth = 2.4;
    const y = 0.44;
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
      if (i > 0) dist += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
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
        color: new THREE.Color(this.theme.routePrimary).multiplyScalar(1.8),
        transparent: true,
        opacity: 0.9,
        toneMapped: false,
        side: THREE.DoubleSide,
      });

      const ring = new THREE.Mesh(new THREE.RingGeometry(2.8, 3.3, 28), mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.52;
      g.add(ring);

      const arrow = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.7, 4), mat);
      arrow.rotation.x = -Math.PI / 2;
      arrow.position.y = 3.8;
      if (Number.isFinite(m.bearingAfter)) {
        const pivot = new THREE.Group();
        pivot.add(arrow);
        pivot.rotation.y = -(m.bearingAfter * Math.PI) / 180;
        g.add(pivot);
      } else {
        g.add(arrow);
      }

      g.position.set(m.x, 0, m.z);
      g.userData = { mat, phase: Math.random() * Math.PI * 2 };
      this.group.add(g);
      this.turnMarkers.push(g);
    }
  }

  _buildBeacon(x, z) {
    const g = new THREE.Group();

    const beamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this.theme.routeSecondary).multiplyScalar(1.4),
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 3.6, 120, 20, 1, true), beamMat);
    beam.position.y = 60;
    g.add(beam);

    const diamondMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this.theme.routePrimary).multiplyScalar(2.0),
      toneMapped: false,
    });
    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(2.5, 0), diamondMat);
    diamond.position.y = 10;
    g.add(diamond);

    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this.theme.routePrimary).multiplyScalar(1.8),
      transparent: true,
      opacity: 0.82,
      toneMapped: false,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(4.4, 5.4, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.56;
    g.add(ring);

    g.position.set(x, 0, z);
    g.userData = { diamond, ring, beamMat, diamondMat, ringMat };
    this.group.add(g);
    this.beacon = g;
  }

  update(elapsedSec) {
    this.ribbonMat.uniforms.uTime.value = elapsedSec;
    for (const m of this.turnMarkers) {
      m.position.y = Math.sin(elapsedSec * 2.8 + m.userData.phase) * 0.42;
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
