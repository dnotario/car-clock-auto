import * as THREE from 'three';

/**
 * Procedural Apple Maps DCE Sculpted Botanical 3D Tree Geometries.
 * Builds merged multi-lobe organic canopies (with baked inner-crevice ambient occlusion `aOcc`)
 * and real tapered Y-branched trunks so trees look sculpted and botanical rather than like balls or cones.
 */

function mergeGeos(geos) {
  let totalVerts = 0;
  for (const g of geos) totalVerts += g.getAttribute('position').count;

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const hasOcc = Boolean(geos[0]?.getAttribute('aOcc'));
  const occ = hasOcc ? new Float32Array(totalVerts) : null;

  let offset = 0;
  for (const g of geos) {
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const o = hasOcc ? g.getAttribute('aOcc') : null;
    pos.set(p.array, offset * 3);
    norm.set(n.array, offset * 3);
    if (occ && o) occ.set(o.array, offset);
    offset += p.count;
    g.dispose();
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  if (occ) out.setAttribute('aOcc', new THREE.BufferAttribute(occ, 1));
  out.computeBoundingSphere();
  return out;
}

/** Create one organically noise-perturbed foliage lobe with baked inner-crown AO */
function makeOrganicLobe(cx, cy, cz, rx, ry, rz, detail = 2, phase = 0, crownCenterY = 4.2, crownRadius = 2.6) {
  let geo = new THREE.IcosahedronGeometry(1, detail);
  if (geo.index) geo = geo.toNonIndexed();
  const pos = geo.getAttribute('position');
  const occ = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);

    // Organic multi-frequency botanical puff noise (breaks up artificial sphere silhouette)
    const n1 = Math.sin(vx * 3.7 + phase) * Math.cos(vy * 3.3 - phase) * Math.sin(vz * 3.5 + phase * 0.7);
    const n2 = Math.cos(vx * 6.4 - vz * 5.8 + phase) * 0.45;
    const disp = 1.0 + n1 * 0.14 + n2 * 0.06;

    const wx = cx + vx * rx * disp;
    const wy = cy + vy * ry * disp;
    const wz = cz + vz * rz * disp;
    pos.setXYZ(i, wx, wy, wz);

    // Baked ambient occlusion: deeper crevices toward crown center/bottom are darker, outer sunlit tips are bright
    const distFromCenter = Math.hypot(wx, (wy - crownCenterY) * 0.9, wz) / crownRadius;
    const heightBoost = Math.max(0, Math.min(1, (wy - (crownCenterY - crownRadius)) / (crownRadius * 2)));
    occ[i] = Math.max(0.22, Math.min(1.0, distFromCenter * 0.58 + heightBoost * 0.48));
  }

  geo.computeVertexNormals();
  geo.setAttribute('aOcc', new THREE.BufferAttribute(occ, 1));
  return geo;
}

/** Create a tapered cylindrical branch segment from point A to point B */
function makeBranchSegment(ax, ay, az, bx, by, bz, rBottom, rTop, segs = 7) {
  const start = new THREE.Vector3(ax, ay, az);
  const end = new THREE.Vector3(bx, by, bz);
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  let geo = new THREE.CylinderGeometry(rTop, rBottom, len, segs, 1, false);
  if (geo.index) geo = geo.toNonIndexed();

  const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  geo.applyMatrix4(mat);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Broadleaf Deciduous Tree (Apple Maps DCE park oak / boulevard maple):
 * - Flared tapered main trunk + 3 visible angled Y-limbs reaching into the canopy
 * - 6 organically sculpted layered foliage boughs with baked crevice AO
 */
export function buildDeciduousTreeGeos() {
  const trunkParts = [
    // Root flare + lower trunk
    makeBranchSegment(0, 0, 0, 0.06, 1.3, 0.03, 0.34, 0.22, 8),
    // Upper trunk slightly curved
    makeBranchSegment(0.06, 1.25, 0.03, 0.0, 2.45, -0.04, 0.22, 0.16, 7),
    // 3 primary limbs splitting outward into the foliage clusters
    makeBranchSegment(0.02, 2.1, 0.0, 1.05, 3.35, 0.55, 0.13, 0.06, 6),
    makeBranchSegment(0.02, 2.2, 0.0, -0.95, 3.4, 0.65, 0.12, 0.06, 6),
    makeBranchSegment(0.02, 2.25, 0.0, -0.1, 3.55, -1.0, 0.12, 0.06, 6),
  ];

  // 6 overlapping organic bough clusters forming a lush asymmetric botanical canopy
  const canopyParts = [
    // 3 wide lower boughs
    makeOrganicLobe(1.18, 3.55, 0.65, 1.38, 1.12, 1.28, 2, 1.1, 4.1, 2.55),
    makeOrganicLobe(-1.12, 3.6, 0.72, 1.32, 1.08, 1.3, 2, 2.7, 4.1, 2.55),
    makeOrganicLobe(-0.08, 3.7, -1.15, 1.42, 1.14, 1.25, 2, 4.3, 4.1, 2.55),
    // 2 mid-crown filler clusters
    makeOrganicLobe(0.55, 4.55, -0.42, 1.35, 1.15, 1.32, 2, 5.9, 4.1, 2.55),
    makeOrganicLobe(-0.62, 4.5, 0.15, 1.28, 1.12, 1.26, 2, 7.2, 4.1, 2.55),
    // Sunlit upper apex crown
    makeOrganicLobe(0.05, 5.25, -0.05, 1.26, 1.05, 1.22, 2, 8.8, 4.1, 2.55),
  ];

  return {
    trunk: mergeGeos(trunkParts),
    canopy: mergeGeos(canopyParts),
  };
}

/**
 * Sculpted Tapered Cypress / Ornamental Conifer Tree (soft organic tiered boughs, zero spiky cones):
 */
export function buildConiferTreeGeos() {
  const trunkParts = [
    makeBranchSegment(0, 0, 0, 0, 2.4, 0, 0.28, 0.15, 7),
  ];

  const canopyParts = [
    makeOrganicLobe(0, 2.45, 0, 1.55, 1.05, 1.55, 2, 1.4, 4.2, 2.6),
    makeOrganicLobe(0.12, 3.65, -0.08, 1.32, 1.08, 1.32, 2, 3.2, 4.2, 2.6),
    makeOrganicLobe(-0.08, 4.85, 0.08, 1.02, 1.04, 1.02, 2, 5.1, 4.2, 2.6),
    makeOrganicLobe(0, 5.9, 0, 0.68, 0.92, 0.68, 2, 7.3, 4.2, 2.6),
  ];

  return {
    trunk: mergeGeos(trunkParts),
    canopy: mergeGeos(canopyParts),
  };
}

/**
 * Sculpted California Waterfront Palm Tree (for Embarcadero, coastal parks & boulevards):
 * - Gently curved 4-segment tapered trunk (~7.2m)
 * - 9 radially arching multi-segment palm fronds with baked inner-crown AO
 */
export function buildPalmTreeGeos() {
  const trunkParts = [
    makeBranchSegment(0, 0, 0, 0.14, 1.9, 0.06, 0.34, 0.25, 8),
    makeBranchSegment(0.14, 1.85, 0.06, 0.32, 3.8, 0.12, 0.25, 0.20, 7),
    makeBranchSegment(0.32, 3.75, 0.12, 0.44, 5.5, 0.16, 0.20, 0.16, 7),
    makeBranchSegment(0.44, 5.45, 0.16, 0.48, 6.85, 0.18, 0.16, 0.14, 7),
  ];

  const cx = 0.48;
  const cy = 6.85;
  const cz = 0.18;
  const canopyParts = [];

  // Compact central heart cluster
  canopyParts.push(makeOrganicLobe(cx, cy + 0.15, cz, 0.55, 0.48, 0.55, 1, 0.9, cy + 0.2, 2.2));

  // 9 arching sculpted palm fronds (upper tier + drooping outer tier)
  const fronds = 9;
  for (let i = 0; i < fronds; i++) {
    const ang = (i / fronds) * Math.PI * 2 + (i % 2) * 0.18;
    const isUpper = i % 3 === 0;
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    const perpX = -dirZ;
    const perpZ = dirX;
    const reach = isUpper ? 2.15 : 2.65;
    const peakY = isUpper ? 1.15 : 0.65;
    const tipDrop = isUpper ? 0.35 : -0.55;

    // Build a 4-segment arching 3D diamond-section frond strip
    const segs = 4;
    const positions = [];
    const occs = [];
    const spine = [];
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const dist = t * reach;
      const archY = Math.sin(t * Math.PI * 0.78) * peakY + t * t * tipDrop;
      const halfW = Math.sin(Math.pow(t, 0.65) * Math.PI) * (isUpper ? 0.42 : 0.48) + 0.05;
      spine.push({
        x: cx + dirX * dist,
        y: cy + archY,
        z: cz + dirZ * dist,
        hw: halfW,
        t,
      });
    }

    const pushTri = (a, b, c, oa, ob, oc) => {
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      occs.push(oa, ob, oc);
    };

    for (let s = 0; s < segs; s++) {
      const p0 = spine[s];
      const p1 = spine[s + 1];
      const ridge0 = [p0.x, p0.y + 0.12 * (1 - p0.t * 0.6), p0.z];
      const ridge1 = [p1.x, p1.y + 0.12 * (1 - p1.t * 0.6), p1.z];
      const left0 = [p0.x + perpX * p0.hw, p0.y - 0.10, p0.z + perpZ * p0.hw];
      const left1 = [p1.x + perpX * p1.hw, p1.y - 0.10, p1.z + perpZ * p1.hw];
      const right0 = [p0.x - perpX * p0.hw, p0.y - 0.10, p0.z - perpZ * p0.hw];
      const right1 = [p1.x - perpX * p1.hw, p1.y - 0.10, p1.z - perpZ * p1.hw];

      const o0 = 0.32 + p0.t * 0.65;
      const o1 = 0.32 + p1.t * 0.65;
      // Top-left & top-right tent faces (both sides visible cleanly from elevated camera)
      pushTri(ridge0, left0, left1, o0, o0 * 0.92, o1 * 0.92);
      pushTri(ridge0, left1, ridge1, o0, o1 * 0.92, o1);
      pushTri(ridge0, ridge1, right1, o0, o1, o1 * 0.92);
      pushTri(ridge0, right1, right0, o0, o1 * 0.92, o0 * 0.92);
      // Underside faces so low-angle views never see hollow fronds
      pushTri(ridge0, left1, left0, o0 * 0.7, o1 * 0.7, o0 * 0.7);
      pushTri(ridge0, ridge1, left1, o0 * 0.7, o1 * 0.7, o1 * 0.7);
      pushTri(ridge0, right1, ridge1, o0 * 0.7, o1 * 0.7, o1 * 0.7);
      pushTri(ridge0, right0, right1, o0 * 0.7, o0 * 0.7, o1 * 0.7);
    }

    const frondGeo = new THREE.BufferGeometry();
    frondGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    frondGeo.setAttribute('aOcc', new THREE.Float32BufferAttribute(occs, 1));
    frondGeo.computeVertexNormals();
    canopyParts.push(frondGeo);
  }

  return {
    trunk: mergeGeos(trunkParts),
    canopy: mergeGeos(canopyParts),
  };
}
