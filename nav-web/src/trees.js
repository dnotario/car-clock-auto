import * as THREE from 'three';

/**
 * Procedural Apple Maps DCE Sculpted Botanical 3D Tree Geometries & Regional Biome System.
 *
 * 5 Distinct Sculpted Botanical Species (all with baked inner-crown crevice AO `aOcc` & tapered trunks):
 *  1. `pnwFir`    — Towering Pacific Northwest Douglas Fir / Western Red Cedar / Alpine Spruce
 *  2. `deciduous` — Broadleaf Oak / Bigleaf Maple / London Plane / Zelkova
 *  3. `cypress`   — Sculpted Tapered Mediterranean Cypress / Ornamental Cedar
 *  4. `palm`      — Gently Curved Coastal / Tropical Palm with 9 Arching 3D Fronds
 *  5. `desert`    — Spreading Multi-Stem Southwest Palo Verde / Mesquite / Acacia
 *
 * `getRegionalBiome(lat, lon)` maps any coordinate on Earth to its authentic regional biome
 * (species mix for woods, parks, and street boulevards + Day/Night regional foliage palettes).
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

    const n1 = Math.sin(vx * 3.7 + phase) * Math.cos(vy * 3.3 - phase) * Math.sin(vz * 3.5 + phase * 0.7);
    const n2 = Math.cos(vx * 6.4 - vz * 5.8 + phase) * 0.45;
    const disp = 1.0 + n1 * 0.14 + n2 * 0.06;

    const wx = cx + vx * rx * disp;
    const wy = cy + vy * ry * disp;
    const wz = cz + vz * rz * disp;
    pos.setXYZ(i, wx, wy, wz);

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
 * 1. Broadleaf Deciduous Tree (Oak / Bigleaf Maple / London Plane / Zelkova):
 * - Flared tapered main trunk + 3 visible angled Y-limbs reaching into the canopy
 * - 6 organically sculpted layered foliage boughs with baked crevice AO
 */
export function buildDeciduousTreeGeos() {
  const trunkParts = [
    makeBranchSegment(0, 0, 0, 0.06, 1.3, 0.03, 0.34, 0.22, 8),
    makeBranchSegment(0.06, 1.25, 0.03, 0.0, 2.45, -0.04, 0.22, 0.16, 7),
    makeBranchSegment(0.02, 2.1, 0.0, 1.05, 3.35, 0.55, 0.13, 0.06, 6),
    makeBranchSegment(0.02, 2.2, 0.0, -0.95, 3.4, 0.65, 0.12, 0.06, 6),
    makeBranchSegment(0.02, 2.25, 0.0, -0.1, 3.55, -1.0, 0.12, 0.06, 6),
  ];

  const canopyParts = [
    makeOrganicLobe(1.18, 3.55, 0.65, 1.38, 1.12, 1.28, 2, 1.1, 4.1, 2.55),
    makeOrganicLobe(-1.12, 3.6, 0.72, 1.32, 1.08, 1.3, 2, 2.7, 4.1, 2.55),
    makeOrganicLobe(-0.08, 3.7, -1.15, 1.42, 1.14, 1.25, 2, 4.3, 4.1, 2.55),
    makeOrganicLobe(0.55, 4.55, -0.42, 1.35, 1.15, 1.32, 2, 5.9, 4.1, 2.55),
    makeOrganicLobe(-0.62, 4.5, 0.15, 1.28, 1.12, 1.26, 2, 7.2, 4.1, 2.55),
    makeOrganicLobe(0.05, 5.25, -0.05, 1.26, 1.05, 1.22, 2, 8.8, 4.1, 2.55),
  ];

  return {
    trunk: mergeGeos(trunkParts),
    canopy: mergeGeos(canopyParts),
  };
}

/**
 * 2. Towering Pacific Northwest Douglas Fir / Western Red Cedar / Boreal Spruce (~9.0m tall):
 * - Tall straight dark evergreen trunk rising into 5 tiered asymmetric bough whorls
 * - Sculpted organic evergreen boughs (not rigid cones) tapering to a graceful fir spire
 */
export function buildPnwFirTreeGeos() {
  const trunkParts = [
    makeBranchSegment(0, 0, 0, 0.03, 3.2, 0.02, 0.36, 0.24, 8),
    makeBranchSegment(0.03, 3.1, 0.02, 0.0, 6.2, -0.02, 0.24, 0.12, 7),
  ];

  const canopyParts = [];
  // 5 tiered drooping evergreen bough rings tapering smoothly upward
  const tiers = [
    { y: 2.65, ringR: 1.05, lobeR: 1.08, lobeY: 0.72, count: 4, phase: 0.2 },
    { y: 4.05, ringR: 0.86, lobeR: 0.96, lobeY: 0.74, count: 4, phase: 1.0 },
    { y: 5.4, ringR: 0.65, lobeR: 0.82, lobeY: 0.72, count: 3, phase: 2.1 },
    { y: 6.7, ringR: 0.42, lobeR: 0.68, lobeY: 0.72, count: 3, phase: 3.4 },
  ];

  for (const tier of tiers) {
    for (let i = 0; i < tier.count; i++) {
      const ang = (i / tier.count) * Math.PI * 2 + tier.phase;
      const cx = Math.cos(ang) * tier.ringR;
      const cz = Math.sin(ang) * tier.ringR;
      canopyParts.push(
        makeOrganicLobe(cx, tier.y, cz, tier.lobeR, tier.lobeY, tier.lobeR, 1, tier.phase + i * 1.7, 5.2, 3.4)
      );
    }
  }
  // Core spine foliage & sunlit tapered fir spire tip
  canopyParts.push(makeOrganicLobe(0, 4.5, 0, 1.12, 1.85, 1.12, 1, 5.3, 5.2, 3.4));
  canopyParts.push(makeOrganicLobe(0, 7.65, 0, 0.56, 0.88, 0.56, 1, 6.9, 5.2, 3.4));
  canopyParts.push(makeOrganicLobe(0, 8.65, 0, 0.34, 0.72, 0.34, 1, 8.2, 5.2, 3.4));

  return {
    trunk: mergeGeos(trunkParts),
    canopy: mergeGeos(canopyParts),
  };
}

/**
 * 3. Sculpted Tapered Cypress / Ornamental Conifer Tree (Mediterranean / Park Cedar):
 */
export function buildConiferTreeGeos() {
  const trunkParts = [
    makeBranchSegment(0, 0, 0, 0, 2.4, 0, 0.28, 0.15, 7),
  ];

  const canopyParts = [
    makeOrganicLobe(0, 2.45, 0, 1.48, 1.05, 1.48, 2, 1.4, 4.2, 2.6),
    makeOrganicLobe(0.12, 3.65, -0.08, 1.26, 1.08, 1.26, 2, 3.2, 4.2, 2.6),
    makeOrganicLobe(-0.08, 4.85, 0.08, 0.98, 1.04, 0.98, 2, 5.1, 4.2, 2.6),
    makeOrganicLobe(0, 5.9, 0, 0.64, 0.92, 0.64, 2, 7.3, 4.2, 2.6),
  ];

  return {
    trunk: mergeGeos(trunkParts),
    canopy: mergeGeos(canopyParts),
  };
}

/**
 * 4. Sculpted Coastal / Tropical Palm Tree (ONLY planted in warm Mediterranean/Tropical/Desert regions):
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

  canopyParts.push(makeOrganicLobe(cx, cy + 0.15, cz, 0.55, 0.48, 0.55, 1, 0.9, cy + 0.2, 2.2));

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
      pushTri(ridge0, left0, left1, o0, o0 * 0.92, o1 * 0.92);
      pushTri(ridge0, left1, ridge1, o0, o1 * 0.92, o1);
      pushTri(ridge0, ridge1, right1, o0, o1, o1 * 0.92);
      pushTri(ridge0, right1, right0, o0, o1 * 0.92, o0 * 0.92);
      pushTri(ridge0, left1, left0, o0 * 0.7, o1 * 0.7, o0 * 0.7);
      pushTri(ridge0, ridge1, left1, o0 * 0.7, o1 * 0.7, o1 * 0.7);
      pushTri(ridge0, right1, ridge1, o0 * 0.7, o1 * 0.7, o1 * 0.7);
      pushTri(ridge0, right0, right1, o0 * 0.7, o0 * 0.7, o1 * 0.7);
    }

    const frondGeo = new THREE.BufferGeometry();
    frondGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
    frondGeo.setAttribute('aOcc', new THREE.BufferAttribute(new Float32Array(occs), 1));
    frondGeo.computeVertexNormals();
    canopyParts.push(frondGeo);
  }

  return {
    trunk: mergeGeos(trunkParts),
    canopy: mergeGeos(canopyParts),
  };
}

/**
 * 5. Sculpted Arid Southwest Desert Mesquite / Palo Verde / Acacia Tree:
 * - Low gnarled multi-stem branching trunk spreading wide into an airy flat-topped umbrella canopy
 */
export function buildDesertTreeGeos() {
  const trunkParts = [
    makeBranchSegment(0, 0, 0, 0.15, 1.1, 0.05, 0.28, 0.18, 7),
    makeBranchSegment(0.12, 0.95, 0.04, 1.35, 2.55, 0.65, 0.14, 0.06, 6),
    makeBranchSegment(0.10, 0.95, 0.04, -1.25, 2.65, 0.45, 0.13, 0.06, 6),
    makeBranchSegment(0.12, 1.0, 0.02, 0.05, 2.75, -1.2, 0.13, 0.06, 6),
  ];

  const canopyParts = [
    makeOrganicLobe(1.45, 2.85, 0.72, 1.55, 0.68, 1.38, 1, 1.2, 3.1, 2.8),
    makeOrganicLobe(-1.35, 2.95, 0.52, 1.48, 0.66, 1.42, 1, 2.9, 3.1, 2.8),
    makeOrganicLobe(0.08, 3.05, -1.25, 1.52, 0.68, 1.32, 1, 4.5, 3.1, 2.8),
    makeOrganicLobe(0.05, 3.45, -0.05, 1.65, 0.62, 1.55, 1, 6.1, 3.1, 2.8),
  ];

  return {
    trunk: mergeGeos(trunkParts),
    canopy: mergeGeos(canopyParts),
  };
}

/**
 * Geographic Regional Biome Definitions (Real-World Botanical Species & Foliage Palettes)
 */
const BIOMES = {
  pnw: {
    id: 'pnw',
    name: 'Pacific Northwest Evergreen',
    dayPalette: [0x2d5e3e, 0x366b47, 0x265236, 0x41784e, 0x4f8454],
    nightPalette: [0x1c3a2b, 0x224634, 0x173124, 0x29503b, 0x2e5842],
    parkWeights: [
      ['pnwFir', 0.72],
      ['deciduous', 0.18],
      ['cypress', 0.10],
    ],
    streetWeights: [
      ['pnwFir', 0.46],
      ['deciduous', 0.42],
      ['cypress', 0.12],
    ],
    coastalPalmProb: 0,
    parkScaleMult: 1.22,
    streetScaleMult: 1.06,
  },
  boreal: {
    id: 'boreal',
    name: 'Boreal & Alpine Conifer',
    dayPalette: [0x315c48, 0x3c6b53, 0x2a503f, 0x4c795b, 0x5c8962],
    nightPalette: [0x1d382f, 0x234438, 0x183028, 0x2b4d3f, 0x335847],
    parkWeights: [
      ['pnwFir', 0.78],
      ['deciduous', 0.14],
      ['cypress', 0.08],
    ],
    streetWeights: [
      ['pnwFir', 0.42],
      ['deciduous', 0.48],
      ['cypress', 0.10],
    ],
    coastalPalmProb: 0,
    parkScaleMult: 1.15,
    streetScaleMult: 1.0,
  },
  tropical: {
    id: 'tropical',
    name: 'Tropical & Subtropical Coastal',
    dayPalette: [0x4c9e47, 0x62af4f, 0x3d8c46, 0x74ba57, 0x459753],
    nightPalette: [0x264f32, 0x2f5d3a, 0x1f452b, 0x366741, 0x2a5637],
    parkWeights: [
      ['palm', 0.56],
      ['deciduous', 0.38],
      ['cypress', 0.06],
    ],
    streetWeights: [
      ['palm', 0.76],
      ['deciduous', 0.24],
    ],
    coastalPalmProb: 0.92,
    parkScaleMult: 1.06,
    streetScaleMult: 1.04,
  },
  desert: {
    id: 'desert',
    name: 'Arid Desert & Southwest',
    dayPalette: [0x7c975f, 0x8ba269, 0x6b8553, 0x95aa71, 0x728b5b],
    nightPalette: [0x374732, 0x3f5039, 0x2f3e2b, 0x475940, 0x3a4a34],
    parkWeights: [
      ['desert', 0.62],
      ['palm', 0.24],
      ['cypress', 0.14],
    ],
    streetWeights: [
      ['desert', 0.54],
      ['palm', 0.46],
    ],
    coastalPalmProb: 0.65,
    parkScaleMult: 0.94,
    streetScaleMult: 0.92,
  },
  mediterranean: {
    id: 'mediterranean',
    name: 'California & Mediterranean Coast',
    dayPalette: [0x6aad5d, 0x569952, 0x7cb862, 0x4b8a57, 0x86ba68],
    nightPalette: [0x2c523a, 0x244632, 0x335d42, 0x1f3d2b, 0x386346],
    parkWeights: [
      ['deciduous', 0.56],
      ['cypress', 0.26],
      ['palm', 0.18],
    ],
    streetWeights: [
      ['deciduous', 0.78],
      ['cypress', 0.22],
    ],
    coastalPalmProb: 0.85,
    parkScaleMult: 1.04,
    streetScaleMult: 1.0,
  },
  eastAsia: {
    id: 'eastAsia',
    name: 'Temperate East Asia',
    dayPalette: [0x589853, 0x6ba75d, 0x488148, 0x7ab467, 0x518d4f],
    nightPalette: [0x284d35, 0x30583d, 0x21422d, 0x376144, 0x2b5138],
    parkWeights: [
      ['deciduous', 0.54],
      ['cypress', 0.28],
      ['pnwFir', 0.18],
    ],
    streetWeights: [
      ['deciduous', 0.78],
      ['cypress', 0.22],
    ],
    coastalPalmProb: 0,
    parkScaleMult: 1.02,
    streetScaleMult: 0.96,
  },
  temperate: {
    id: 'temperate',
    name: 'Temperate Broadleaf',
    dayPalette: [0x5ca252, 0x6cb15b, 0x4c9047, 0x78bc63, 0x55984f],
    nightPalette: [0x2a5038, 0x315a3f, 0x22442f, 0x386446, 0x2d543b],
    parkWeights: [
      ['deciduous', 0.72],
      ['pnwFir', 0.18],
      ['cypress', 0.10],
    ],
    streetWeights: [
      ['deciduous', 0.90],
      ['cypress', 0.10],
    ],
    coastalPalmProb: 0,
    parkScaleMult: 1.05,
    streetScaleMult: 0.98,
  },
};

/** Resolve authentic real-world tree biome from WGS84 (lat, lon) */
export function getRegionalBiome(lat, lon) {
  const absLat = Math.abs(lat);

  // Pacific Northwest Evergreen Rainforest (WA, OR, BC, Northern CA Redwoods coast)
  if (lat >= 41.8 && lat <= 56.5 && lon >= -132.0 && lon <= -116.0) {
    return BIOMES.pnw;
  }

  // Arid US Southwest / Northern Mexico Desert (AZ, NV, NM, inland SoCal, West TX)
  if (lat >= 23.0 && lat <= 37.5 && lon >= -117.0 && lon <= -103.5) {
    return BIOMES.desert;
  }
  // Sahara / Arabian / Persian Desert Belt
  if (lat >= 14.0 && lat <= 32.5 && lon >= -16.5 && lon <= 60.0) {
    return BIOMES.desert;
  }
  // Australian Outback
  if (lat <= -19.5 && lat >= -32.0 && lon >= 116.0 && lon <= 144.0) {
    return BIOMES.desert;
  }

  // Tropical & Subtropical Belt (Miami, Hawaii, Caribbean, SE Asia, Equatorial Americas/Africa)
  if (absLat < 27.5) {
    return BIOMES.tropical;
  }

  // California Coast / Bay Area / SoCal Mediterranean
  if (lat >= 32.0 && lat <= 41.8 && lon >= -124.8 && lon <= -117.0) {
    return BIOMES.mediterranean;
  }
  // Mediterranean Basin (Southern Spain, Italy, Greece, Southern France, Coastal Turkey)
  if (lat >= 35.0 && lat <= 44.0 && lon >= -9.5 && lon <= 30.0) {
    return BIOMES.mediterranean;
  }
  // Southern Coastal Australia & Cape South Africa Mediterranean
  if ((lat <= -31.0 && lat >= -38.5 && lon >= 114.0 && lon <= 154.0) || (lat <= -31.5 && lat >= -35.0 && lon >= 17.5 && lon <= 26.5)) {
    return BIOMES.mediterranean;
  }

  // High-Latitude Boreal / Subarctic / Rocky Mountains Conifer Forest
  if (absLat >= 53.0 || (lat >= 37.5 && lat <= 53.0 && lon >= -116.0 && lon <= -104.5)) {
    return BIOMES.boreal;
  }

  // Temperate East Asia (Japan, Korea, East China)
  if (lat >= 29.0 && lat <= 44.5 && lon >= 122.0 && lon <= 146.5) {
    return BIOMES.eastAsia;
  }

  // Temperate Broadleaf (Northeast/Midwest US, UK, Northern France, Germany, etc.)
  return BIOMES.temperate;
}

/** Pick a species from a weighted biome table using deterministic hash seed in [0, 1) */
export function pickBiomeSpecies(biome, context, seed, nearCoast = false) {
  if (nearCoast && biome.coastalPalmProb > 0 && seed < biome.coastalPalmProb) {
    return 'palm';
  }
  const table = context === 'street' ? biome.streetWeights : biome.parkWeights;
  let acc = 0;
  for (let i = 0; i < table.length; i++) {
    acc += table[i][1];
    if (seed <= acc) return table[i][0];
  }
  return table[0][0];
}
