import * as THREE from 'three';

/**
 * Authentic Modern Google Maps Navigation Route Graphics:
 *  - Signature Google Blue (#4285f4) elevated route ribbon with darker Google Navy (#1557b0) edge casing
 *  - Clean subtle white forward directional chevrons gliding along the path
 *  - Road-painted white turn indicators at upcoming maneuvers
 *  - Sculpted classic Google Red (#ea4335) 3D teardrop destination pin with ground shadow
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
        uProgressDist: { value: 0 },
        uFill: { value: new THREE.Color(theme.routeFill) },
        uCasing: { value: new THREE.Color(theme.routeCasing) },
        uChevron: { value: new THREE.Color(theme.routeChevron) },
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
        uniform float uProgressDist;
        uniform vec3 uFill;
        uniform vec3 uCasing;
        uniform vec3 uChevron;
        varying vec2 vUv;

        void main() {
          // Smoothly trim/fade out the route behind the navigation puck (vUv.y < uProgressDist)
          float behindFade = smoothstep(uProgressDist - 12.0, uProgressDist - 1.0, vUv.y);
          if (behindFade < 0.02) discard;

          float cx = abs(vUv.x - 0.5) * 2.0;

          // Crisp Google Navy outer casing border (cx in 0.78..0.98)
          float casingMask = smoothstep(0.74, 0.80, cx);
          vec3 col = mix(uFill, uCasing, casingMask);

          // Crisp subtle white forward-pointing (^) directional chevrons every ~16m ahead of puck
          float aheadMask = smoothstep(uProgressDist - 1.0, uProgressDist + 4.0, vUv.y);
          float period = 16.0;
          float phase = fract((vUv.y / period) - (uTime * 0.45) + cx * 0.28);
          float chevron = smoothstep(0.0, 0.035, phase) * (1.0 - smoothstep(0.085, 0.12, phase));
          chevron *= (1.0 - smoothstep(0.46, 0.58, cx)) * aheadMask;

          col = mix(col, uChevron, chevron * 0.85);

          float alpha = (1.0 - smoothstep(0.94, 1.0, cx)) * 0.96 * behindFade;
          gl_FragColor = vec4(col, alpha);
          #include <colorspace_fragment>
        }
      `,
    });

    this.ribbonMesh = null;
    this.jointMesh = null;
    this.turnMarkers = [];
    this.pinGroup = null;
  }

  applyTheme(theme) {
    this.theme = theme;
    this.ribbonMat.uniforms.uFill.value.setHex(theme.routeFill);
    this.ribbonMat.uniforms.uCasing.value.setHex(theme.routeCasing);
    this.ribbonMat.uniforms.uChevron.value.setHex(theme.routeChevron);
    if (this.jointMesh) {
      this.jointMesh.material.color.setHex(theme.routeFill);
    }
    if (this.pinGroup) {
      this.pinGroup.userData.pinMat.color.setHex(theme.pinColor);
      this.pinGroup.userData.dotMat.color.setHex(theme.pinInner);
    }
  }

  clear() {
    if (this.ribbonMesh) {
      this.group.remove(this.ribbonMesh);
      this.ribbonMesh.geometry.dispose();
      this.ribbonMesh = null;
    }
    if (this.jointMesh) {
      this.group.remove(this.jointMesh);
      this.jointMesh.geometry.dispose();
      this.jointMesh.material.dispose();
      this.jointMesh = null;
    }
    for (const m of this.turnMarkers) {
      this.group.remove(m);
      m.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      });
    }
    this.turnMarkers = [];
    if (this.pinGroup) {
      this.group.remove(this.pinGroup);
      this.pinGroup.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      });
      this.pinGroup = null;
    }
  }

  setRoute(pointsXZ, maneuvers = []) {
    this.clear();
    if (!pointsXZ || pointsXZ.length < 2) return;

    this._buildRibbon(pointsXZ);
    this._buildTurnArrows(maneuvers);
    const end = pointsXZ[pointsXZ.length - 1];
    this._buildGooglePin(end.x, end.z);
  }

  _buildRibbon(pts) {
    const halfWidth = 2.65;
    const y = 0.34;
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
    this.ribbonMesh.renderOrder = 6;
    this.group.add(this.ribbonMesh);

    // Subtle round end-cap only at destination end (start end trims dynamically behind puck)
    const capPos = [];
    const endPt = pts[pts.length - 1];
    const segs = 12;
    const r = halfWidth * 0.92;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      capPos.push(
        endPt.x, y - 0.01, endPt.z,
        endPt.x + Math.cos(a1) * r, y - 0.01, endPt.z + Math.sin(a1) * r,
        endPt.x + Math.cos(a0) * r, y - 0.01, endPt.z + Math.sin(a0) * r
      );
    }
    const capGeo = new THREE.BufferGeometry();
    capGeo.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
    this.jointMesh = new THREE.Mesh(
      capGeo,
      new THREE.MeshBasicMaterial({ color: this.theme.routeFill, side: THREE.DoubleSide })
    );
    this.jointMesh.renderOrder = 5;
    this.group.add(this.jointMesh);
  }

  /** Clean Google Maps white turn indicator disc + directional arrow on the road surface */
  _buildTurnArrows(maneuvers) {
    for (const m of maneuvers) {
      if (m.type === 'depart' || m.type === 'arrive') continue;
      const g = new THREE.Group();

      // White crisp turn medallion on the route
      const discMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(2.3, 24), discMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.37;
      g.add(disc);

      // Navy outer stroke ring
      const ringMat = new THREE.MeshBasicMaterial({ color: this.theme.routeCasing, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.65, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.375;
      g.add(ring);

      // Crisp Google Blue directional arrow inside the turn medallion
      const arrowShape = new THREE.Shape();
      arrowShape.moveTo(0, 1.35);
      arrowShape.lineTo(1.05, -0.85);
      arrowShape.lineTo(0, -0.35);
      arrowShape.lineTo(-1.05, -0.85);
      arrowShape.closePath();

      const arrowGeo = new THREE.ShapeGeometry(arrowShape);
      arrowGeo.rotateX(-Math.PI / 2);
      const arrowMesh = new THREE.Mesh(
        arrowGeo,
        new THREE.MeshBasicMaterial({ color: this.theme.routeCasing, side: THREE.DoubleSide })
      );
      arrowMesh.position.y = 0.39;
      if (Number.isFinite(m.bearingAfter)) {
        arrowMesh.rotation.y = -(m.bearingAfter * Math.PI) / 180;
      }
      g.add(arrowMesh);

      g.position.set(m.x, 0, m.z);
      g.renderOrder = 7;
      this.group.add(g);
      this.turnMarkers.push(g);
    }
  }

  /** Classic sculpted Google Maps Red (#ea4335) 3D teardrop destination pin */
  _buildGooglePin(x, z) {
    const g = new THREE.Group();

    // Soft ground contact shadow
    const sc = document.createElement('canvas');
    sc.width = 64;
    sc.height = 64;
    const sctx = sc.getContext('2d');
    const sg = sctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    sg.addColorStop(0, 'rgba(15, 23, 42, 0.38)');
    sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 64, 64);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 7.5),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.42;
    g.add(shadow);

    const pinBody = new THREE.Group();
    const pinMat = new THREE.MeshStandardMaterial({
      color: this.theme.pinColor,
      roughness: 0.28,
      metalness: 0.08,
    });
    const dotMat = new THREE.MeshStandardMaterial({
      color: this.theme.pinInner,
      roughness: 0.35,
    });

    // Tapered bottom tip cone
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.8, 6.4, 24), pinMat);
    cone.rotation.x = Math.PI;
    cone.position.y = 4.2;
    pinBody.add(cone);

    // Rounded pinhead bulb
    const head = new THREE.Mesh(new THREE.SphereGeometry(3.15, 24, 18), pinMat);
    head.position.y = 8.4;
    pinBody.add(head);

    // Classic dark-red center dot (visible from front and back)
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 6.45, 20), dotMat);
    dot.rotation.x = Math.PI / 2;
    dot.position.y = 8.4;
    pinBody.add(dot);

    g.add(pinBody);
    g.position.set(x, 0, z);
    g.userData = { pinBody, pinMat, dotMat };
    this.group.add(g);
    this.pinGroup = g;
  }

  update(elapsedSec, progressDist = 0) {
    this.ribbonMat.uniforms.uTime.value = elapsedSec;
    this.ribbonMat.uniforms.uProgressDist.value = progressDist;
    if (this.pinGroup) {
      const { pinBody } = this.pinGroup.userData;
      pinBody.position.y = Math.sin(elapsedSec * 2.4) * 0.65;
      pinBody.rotation.y = elapsedSec * 0.9;
    }
  }
}
