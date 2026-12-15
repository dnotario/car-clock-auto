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
        uExtraWidth: { value: 0 },
        uFill: { value: new THREE.Color(theme.routeFill) },
        uCasing: { value: new THREE.Color(theme.routeCasing) },
        uChevron: { value: new THREE.Color(theme.routeChevron) },
      },
      vertexShader: `
        attribute vec3 aOffset;
        uniform float uExtraWidth;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position + aOffset * uExtraWidth;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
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
          // Smoothly trim/fade out the route right behind the navigation puck (no stray tail!)
          float behindFade = smoothstep(uProgressDist - 2.4, uProgressDist + 0.3, vUv.y);
          if (behindFade < 0.02) discard;

          float cx = abs(vUv.x - 0.5) * 2.0;

          // Subtle luminous center ridge + crisp outer navy casing + soft translucent outer edge glow
          float centerSheen = (1.0 - smoothstep(0.0, 0.52, cx)) * 0.14;
          vec3 fillCol = mix(uFill, vec3(1.0), centerSheen);
          float casingMask = smoothstep(0.68, 0.75, cx);
          vec3 col = mix(fillCol, uCasing, casingMask);

          // Crisp subtle white forward-pointing (^) directional chevrons every ~16m ahead of puck
          float aheadMask = smoothstep(uProgressDist - 1.0, uProgressDist + 4.0, vUv.y);
          float period = 16.0;
          float phase = fract((vUv.y / period) - (uTime * 0.45) + cx * 0.28);
          float chevron = smoothstep(0.0, 0.035, phase) * (1.0 - smoothstep(0.085, 0.12, phase));
          chevron *= (1.0 - smoothstep(0.42, 0.55, cx)) * aheadMask;

          col = mix(col, uChevron, chevron * 0.88);

          // Core ribbon (cx < 0.84) + soft atmospheric blue edge aura (cx in 0.84..1.0)
          float coreAlpha = 1.0 - smoothstep(0.80, 0.85, cx);
          float glowAlpha = (1.0 - smoothstep(0.78, 1.0, cx)) * 0.34;
          float alpha = max(coreAlpha * 0.96, glowAlpha) * behindFade;
          col = mix(uFill, col, clamp(coreAlpha + 0.25, 0.0, 1.0));

          gl_FragColor = vec4(col, alpha);
          #include <colorspace_fragment>
        }
      `,
    });

    this.ribbonMesh = null;
    this.jointMesh = null;
    this.turnMarkers = [];
    this.stopPins = [];
    this.candidatePins = [];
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

  clearCandidatePins() {
    for (const p of this.candidatePins) {
      this.group.remove(p);
      p.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      });
    }
    this.candidatePins = [];
  }

  setCandidatePins(candidates = []) {
    this.clearCandidatePins();
    for (const c of candidates) {
      if (!Number.isFinite(c.x) || !Number.isFinite(c.z)) continue;
      const pin = this._createMiniPin(c.x, c.z, 0x0ea5e9, 0.78);
      this.group.add(pin);
      this.candidatePins.push(pin);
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
    for (const p of this.stopPins) {
      this.group.remove(p);
      p.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      });
    }
    this.stopPins = [];
    this.clearCandidatePins();
    if (this.pinGroup) {
      this.group.remove(this.pinGroup);
      this.pinGroup.traverse((c) => {
        if (c.geometry) c.geometry.dispose();
        if (c.material) c.material.dispose();
      });
      this.pinGroup = null;
    }
  }

  setRoute(pointsXZ, maneuvers = [], stops = []) {
    this.clear();
    if (!pointsXZ || pointsXZ.length < 2) return;

    this._buildRibbon(pointsXZ);
    this._buildTurnArrows(maneuvers);
    for (const st of stops) {
      if (Number.isFinite(st.x) && Number.isFinite(st.z)) {
        const pin = this._createMiniPin(st.x, st.z, 0xf59e0b, 0.92);
        this.group.add(pin);
        this.stopPins.push(pin);
      }
    }
    const end = pointsXZ[pointsXZ.length - 1];
    this._buildGooglePin(end.x, end.z);
  }

  _createMiniPin(x, z, hexColor, scale = 0.85) {
    const g = new THREE.Group();
    const pinMat = new THREE.MeshPhysicalMaterial({
      color: hexColor,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
    });
    const dotMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.7 * scale, 2.3 * scale, 24),
      new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.45;
    g.add(ring);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2 * scale, 5.2 * scale, 20), pinMat);
    cone.rotation.x = Math.PI;
    cone.position.y = 3.5 * scale;
    g.add(cone);

    const head = new THREE.Mesh(new THREE.SphereGeometry(2.55 * scale, 20, 16), pinMat);
    head.position.y = 6.9 * scale;
    g.add(head);

    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.95 * scale, 0.95 * scale, 5.2 * scale, 16), dotMat);
    dot.rotation.x = Math.PI / 2;
    dot.position.y = 6.9 * scale;
    g.add(dot);

    g.position.set(x, 0, z);
    g.renderOrder = 8;
    return g;
  }

  _smoothRoutePoints(rawPts) {
    if (rawPts.length < 3) return rawPts;
    // Step 1: Deduplicate near-identical consecutive points
    const clean = [rawPts[0]];
    for (let i = 1; i < rawPts.length; i++) {
      const prev = clean[clean.length - 1];
      if (Math.hypot(rawPts[i].x - prev.x, rawPts[i].z - prev.z) > 0.35) {
        clean.push(rawPts[i]);
      }
    }
    if (clean.length < 3) return clean;

    // Step 2: Fillet sharp street corners (e.g. 90° Kearny St turn) with smooth quadratic Bezier arcs
    const out = [clean[0]];
    for (let i = 1; i < clean.length - 1; i++) {
      const a = clean[i - 1];
      const b = clean[i];
      const c = clean[i + 1];
      const v1x = b.x - a.x;
      const v1z = b.z - a.z;
      const v2x = c.x - b.x;
      const v2z = c.z - b.z;
      const l1 = Math.hypot(v1x, v1z);
      const l2 = Math.hypot(v2x, v2z);
      if (l1 < 0.4 || l2 < 0.4) {
        out.push(b);
        continue;
      }
      const dot = Math.max(-1, Math.min(1, (v1x * v2x + v1z * v2z) / (l1 * l2)));
      const turnAng = Math.acos(dot);
      if (turnAng < 0.08) {
        out.push(b);
        continue;
      }

      // Fillet radius scales naturally with turn sharpness and adjacent block lengths (up to 8.5m)
      const maxR = Math.min(8.5, l1 * 0.42, l2 * 0.42);
      const filletR = Math.min(maxR, 2.5 + turnAng * 4.2);
      const pStart = { x: b.x - (v1x / l1) * filletR, z: b.z - (v1z / l1) * filletR };
      const pEnd = { x: b.x + (v2x / l2) * filletR, z: b.z + (v2z / l2) * filletR };

      const steps = Math.max(4, Math.min(12, Math.ceil(turnAng / 0.14)));
      out.push(pStart);
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const omt = 1 - t;
        out.push({
          x: omt * omt * pStart.x + 2 * omt * t * b.x + t * t * pEnd.x,
          z: omt * omt * pStart.z + 2 * omt * t * b.z + t * t * pEnd.z,
        });
      }
      out.push(pEnd);
    }
    out.push(clean[clean.length - 1]);

    // Step 3: Light Laplacian relaxation pass on interior curved vertices so multi-point curves (like Embarcadero) have zero micro-kinks
    const dedup = [out[0]];
    for (let i = 1; i < out.length; i++) {
      const prev = dedup[dedup.length - 1];
      if (Math.hypot(out[i].x - prev.x, out[i].z - prev.z) > 0.6) dedup.push(out[i]);
    }
    if (dedup.length >= 4) {
      const relaxed = dedup.map((p) => ({ x: p.x, z: p.z }));
      for (let i = 1; i < dedup.length - 1; i++) {
        const dPrev = Math.hypot(dedup[i].x - dedup[i - 1].x, dedup[i].z - dedup[i - 1].z);
        const dNext = Math.hypot(dedup[i + 1].x - dedup[i].x, dedup[i + 1].z - dedup[i].z);
        if (dPrev < 16 && dNext < 16) {
          relaxed[i].x = dedup[i].x * 0.56 + (dedup[i - 1].x + dedup[i + 1].x) * 0.22;
          relaxed[i].z = dedup[i].z * 0.56 + (dedup[i - 1].z + dedup[i + 1].z) * 0.22;
        }
      }
      return relaxed;
    }
    return dedup;
  }

  _buildRibbon(rawPts) {
    const pts = this._smoothRoutePoints(rawPts);
    const halfWidth = 1.92; // Sleek Apple/Google navigation proportions (keeps road markings & crosswalks crisp!)
    const y = 0.46;
    const positions = [];
    const offsets = [];
    const uvs = [];
    const indices = [];

    let dist = 0;
    const normals = [];
    for (let i = 0; i < pts.length; i++) {
      let n1x = 0, n1z = 0, n2x = 0, n2z = 0;
      let has1 = false, has2 = false;
      let l1 = 10, l2 = 10;
      if (i > 0) {
        const d1x = pts[i].x - pts[i - 1].x;
        const d1z = pts[i].z - pts[i - 1].z;
        l1 = Math.hypot(d1x, d1z);
        if (l1 > 1e-4) {
          n1x = -d1z / l1;
          n1z = d1x / l1;
          has1 = true;
        }
      }
      if (i < pts.length - 1) {
        const d2x = pts[i + 1].x - pts[i].x;
        const d2z = pts[i + 1].z - pts[i].z;
        l2 = Math.hypot(d2x, d2z);
        if (l2 > 1e-4) {
          n2x = -d2z / l2;
          n2z = d2x / l2;
          has2 = true;
        }
      }
      if (has1 && has2) {
        const ax = n1x + n2x;
        const az = n1z + n2z;
        const al = Math.hypot(ax, az);
        if (al > 0.2) {
          const mx = ax / al;
          const mz = az / al;
          const dot = Math.max(0.76, mx * n2x + mz * n2z);
          const tanHalf = Math.sqrt(Math.max(0, 1 - dot * dot)) / dot;
          const minL = Math.min(l1, l2);
          const maxScaleByLen = tanHalf > 1e-4 ? Math.max(1.0, (minL * 0.42) / (halfWidth * tanHalf)) : 1.18;
          const scale = Math.min(1.18, 1.0 / dot, maxScaleByLen);
          normals.push({ nx: mx * scale, nz: mz * scale });
        } else {
          normals.push({ nx: n2x, nz: n2z });
        }
      } else if (has2) {
        normals.push({ nx: n2x, nz: n2z });
      } else {
        normals.push({ nx: n1x, nz: n1z });
      }
    }

    for (let i = 0; i < pts.length; i++) {
      if (i > 0) dist += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      const { nx, nz } = normals[i];
      const p = pts[i];
      positions.push(p.x - nx * halfWidth, y, p.z - nz * halfWidth);
      positions.push(p.x + nx * halfWidth, y, p.z + nz * halfWidth);
      offsets.push(-nx * halfWidth, 0, -nz * halfWidth);
      offsets.push(nx * halfWidth, 0, nz * halfWidth);
      uvs.push(0, dist, 1, dist);

      if (i < pts.length - 1) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aOffset', new THREE.Float32BufferAttribute(offsets, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    this.ribbonMesh = new THREE.Mesh(geo, this.ribbonMat);
    this.ribbonMesh.renderOrder = 6;
    this.group.add(this.ribbonMesh);

    // Smooth 24-segment round end-cap at destination end
    const capPos = [];
    const endPt = pts[pts.length - 1];
    const segs = 24;
    const r = halfWidth * 0.78;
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

  /** Road-painted white turn medallion + floating 3D directional turn-ahead beacon */
  _buildTurnArrows(maneuvers) {
    for (const m of maneuvers) {
      if (m.type === 'depart' || m.type === 'arrive') continue;
      const g = new THREE.Group();

      // White crisp turn medallion on the route
      const discMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(2.35, 24), discMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.48;
      g.add(disc);

      // Navy outer stroke ring
      const ringMat = new THREE.MeshBasicMaterial({ color: this.theme.routeCasing, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(2.3, 2.7, 24), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.485;
      g.add(ring);

      // Crisp Google/Apple Blue directional arrow inside the road turn medallion
      const arrowShape = new THREE.Shape();
      arrowShape.moveTo(0, 1.38);
      arrowShape.lineTo(1.08, -0.85);
      arrowShape.lineTo(0, -0.35);
      arrowShape.lineTo(-1.08, -0.85);
      arrowShape.closePath();

      const arrowGeo = new THREE.ShapeGeometry(arrowShape);
      arrowGeo.rotateX(-Math.PI / 2);
      const arrowMesh = new THREE.Mesh(
        arrowGeo,
        new THREE.MeshBasicMaterial({ color: this.theme.routeCasing, side: THREE.DoubleSide })
      );
      arrowMesh.position.y = 0.50;
      const rotY = Number.isFinite(m.bearingAfter) ? -(m.bearingAfter * Math.PI) / 180 : 0;
      arrowMesh.rotation.y = rotY;
      g.add(arrowMesh);

      // Floating 3D directional turn-ahead chevron beacon hovering cleanly above upcoming turn
      const beaconGroup = new THREE.Group();
      const beaconShape = new THREE.Shape();
      beaconShape.moveTo(0, 1.75);
      beaconShape.lineTo(1.32, -1.0);
      beaconShape.lineTo(0, -0.42);
      beaconShape.lineTo(-1.32, -1.0);
      beaconShape.closePath();

      const beaconGeo = new THREE.ExtrudeGeometry(beaconShape, {
        depth: 0.30,
        bevelEnabled: true,
        bevelThickness: 0.07,
        bevelSize: 0.06,
        bevelSegments: 2,
      });
      beaconGeo.rotateX(-Math.PI / 2);
      const beaconMat = new THREE.MeshPhysicalMaterial({
        color: this.theme.routeFill,
        emissive: this.theme.routeFill,
        emissiveIntensity: 0.55,
        roughness: 0.18,
        metalness: 0.12,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.94,
      });
      const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
      beaconMesh.rotation.y = rotY;
      beaconGroup.add(beaconMesh);
      beaconGroup.position.y = 4.6;
      g.add(beaconGroup);

      // Slim translucent light-beam stem anchoring floating turn beacon to road medallion
      const stemMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.22, 4.1, 8),
        new THREE.MeshBasicMaterial({
          color: this.theme.routeFill,
          transparent: true,
          opacity: 0.28,
          depthWrite: false,
        })
      );
      stemMesh.position.y = 2.4;
      g.add(stemMesh);

      g.userData = { beaconGroup };
      g.position.set(m.x, 0, m.z);
      g.renderOrder = 7;
      this.group.add(g);
      this.turnMarkers.push(g);
    }
  }

  /** Classic sculpted Red 3D teardrop destination pin with animated ground pulse halo */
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

    // Expanding destination pulse ring
    const pulseMat = new THREE.MeshBasicMaterial({
      color: this.theme.pinColor,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const pulseRing = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.1, 32), pulseMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.y = 0.44;
    g.add(pulseRing);

    const pinBody = new THREE.Group();
    const pinMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.pinColor,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });
    const dotMat = new THREE.MeshStandardMaterial({
      color: this.theme.pinInner,
      roughness: 0.35,
    });

    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.8, 6.4, 24), pinMat);
    cone.rotation.x = Math.PI;
    cone.position.y = 4.2;
    pinBody.add(cone);

    const head = new THREE.Mesh(new THREE.SphereGeometry(3.15, 24, 18), pinMat);
    head.position.y = 8.4;
    pinBody.add(head);

    const dot = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 6.45, 20), dotMat);
    dot.rotation.x = Math.PI / 2;
    dot.position.y = 8.4;
    pinBody.add(dot);

    g.add(pinBody);
    g.position.set(x, 0, z);
    g.userData = { pinBody, pinMat, dotMat, pulseRing, pulseMat };
    this.group.add(g);
    this.pinGroup = g;
  }

  update(elapsedSec, progressDist = 0, camAlt = 60) {
    this.ribbonMat.uniforms.uTime.value = elapsedSec;
    this.ribbonMat.uniforms.uProgressDist.value = progressDist;
    // Keep exact lane-width ribbon in low 3D chase view; expand cleanly in high-altitude Route Preview/Overview
    const altT = Math.max(0, Math.min(1, (camAlt - 150) / 1100));
    this.ribbonMat.uniforms.uExtraWidth.value = altT * 6.5;

    for (let i = 0; i < this.turnMarkers.length; i++) {
      const bg = this.turnMarkers[i].userData?.beaconGroup;
      if (bg) {
        bg.position.y = 4.55 + Math.sin(elapsedSec * 2.8 + i * 1.1) * 0.42;
      }
    }
    if (this.pinGroup) {
      const pinScale = 1.0 + altT * 3.4;
      this.pinGroup.scale.setScalar(pinScale);
      const { pinBody, pulseRing, pulseMat } = this.pinGroup.userData;
      pinBody.position.y = Math.sin(elapsedSec * 2.4) * 0.65;
      pinBody.rotation.y = elapsedSec * 0.9;
      if (pulseRing && pulseMat) {
        const p = (elapsedSec * 0.55) % 1;
        const s = 1.0 + p * 2.4;
        pulseRing.scale.set(s, s, 1);
        pulseMat.opacity = (1 - p) * 0.5;
      }
    }
  }
}
