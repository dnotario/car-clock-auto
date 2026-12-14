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
