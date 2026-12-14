import * as THREE from 'three';

/**
 * Curated video-game visual themes for the 3D navigation world.
 * Each theme tunes sky, fog, lighting, roads, architectural facades, foliage, and route holograms.
 */
export const THEMES = {
  night: {
    id: 'night',
    label: 'Midnight',
    skyTop: 0x050b16,
    skyHorizon: 0x11243b,
    fogColor: 0x0d1b2e,
    fogNear: 240,
    fogFar: 920,
    groundColor: 0x0b121e,
    waterColor: 0x09243a,
    parkColor: 0x0f2b22,
    treeFoliage: 0x184b36,
    treeTrunk: 0x3b2c20,
    roadAsphalt: 0x1a2230,
    roadHighway: 0x222c3d,
    roadMinor: 0x151c28,
    roadCurb: 0x33445e,
    laneLine: 0x8ea9cc,
    laneLineHighway: 0xf2c14e,
    buildingPalette: [0x1c283b, 0x223047, 0x192334, 0x28364e, 0x1f2d42],
    buildingRoof: 0x151f2f,
    ambientColor: 0x456084,
    ambientIntensity: 0.7,
    hemiSky: 0x3b6699,
    hemiGround: 0x0c1320,
    hemiIntensity: 0.75,
    sunColor: 0x99c8ff,
    sunIntensity: 1.05,
    sunPos: [-180, 260, -140],
    routePrimary: 0x00f0b5,
    routeSecondary: 0x00b4ff,
    headlightsOn: true,
    windowGlow: 1.0,
    facadeMode: 'night',
  },
  dusk: {
    id: 'dusk',
    label: 'Sunset',
    skyTop: 0x1a2c4e,
    skyHorizon: 0xe68452,
    fogColor: 0xc97b59,
    fogNear: 280,
    fogFar: 1020,
    groundColor: 0x262933,
    waterColor: 0x1c4a6b,
    parkColor: 0x274d36,
    treeFoliage: 0x326b42,
    treeTrunk: 0x4e3524,
    roadAsphalt: 0x2d323e,
    roadHighway: 0x373c4a,
    roadMinor: 0x272c36,
    roadCurb: 0x5c6270,
    laneLine: 0xdce4f0,
    laneLineHighway: 0xffc857,
    buildingPalette: [0x5c5358, 0x6b5c5b, 0x4f4e5c, 0x7a655d, 0x585b68],
    buildingRoof: 0x413e47,
    ambientColor: 0xffb380,
    ambientIntensity: 0.55,
    hemiSky: 0xff9f68,
    hemiGround: 0x262b3d,
    hemiIntensity: 0.8,
    sunColor: 0xffa654,
    sunIntensity: 1.65,
    sunPos: [-260, 140, 180],
    routePrimary: 0x00e5ff,
    routeSecondary: 0x2f80ff,
    headlightsOn: true,
    windowGlow: 0.55,
    facadeMode: 'dusk',
  },
  day: {
    id: 'day',
    label: 'Daylight',
    skyTop: 0x3b82d6,
    skyHorizon: 0xd8ecff,
    fogColor: 0xd2e6f7,
    fogNear: 320,
    fogFar: 1120,
    groundColor: 0xdfe5ec,
    waterColor: 0x3b96d4,
    parkColor: 0x76bf7a,
    treeFoliage: 0x3f8f4e,
    treeTrunk: 0x6b4c35,
    roadAsphalt: 0x454d59,
    roadHighway: 0x525b68,
    roadMinor: 0x626b78,
    roadCurb: 0xbac3cf,
    laneLine: 0xf4f7fa,
    laneLineHighway: 0xf7b924,
    buildingPalette: [0xe6eaef, 0xd8dfe8, 0xebe6df, 0xcfd9e6, 0xe2e4e8],
    buildingRoof: 0xc2cbd6,
    ambientColor: 0xffffff,
    ambientIntensity: 0.6,
    hemiSky: 0xbce0ff,
    hemiGround: 0x7d8a96,
    hemiIntensity: 0.85,
    sunColor: 0xfff5e0,
    sunIntensity: 1.55,
    sunPos: [200, 320, 160],
    routePrimary: 0x007aff,
    routeSecondary: 0x00c6ff,
    headlightsOn: false,
    windowGlow: 0.0,
    facadeMode: 'day',
  },
};

/**
 * Generates a crisp procedural architectural facade texture (albedo + emissive)
 * with window bays, spandrels, and floor divisions so buildings look game-ready.
 */
export function createFacadeTextures(mode = 'night') {
  const w = 256;
  const h = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const actx = albedoCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const ectx = emissiveCanvas.getContext('2d');

  // Base wall color (multiplied by vertex colors)
  if (mode === 'day') {
    actx.fillStyle = '#dde3ea';
  } else if (mode === 'dusk') {
    actx.fillStyle = '#9ea6b5';
  } else {
    actx.fillStyle = '#8fa0ba';
  }
  actx.fillRect(0, 0, w, h);

  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, w, h);

  // Deterministic pseudo-random helper
  let seed = mode === 'night' ? 1337 : mode === 'dusk' ? 7331 : 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const cols = 8;
  const rows = 8;
  const cellW = w / cols;
  const cellH = h / rows;

  // Floor ledge stripes
  for (let r = 0; r < rows; r++) {
    actx.fillStyle = mode === 'day' ? 'rgba(60,75,95,0.16)' : 'rgba(10,16,28,0.45)';
    actx.fillRect(0, r * cellH, w, 4);
  }

  // Windows
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = c * cellW + 5;
      const wy = r * cellH + 7;
      const ww = cellW - 10;
      const wh = cellH - 12;

      if (mode === 'day') {
        // Reflective sky-tinted architectural glass
        const shade = 0.78 + rand() * 0.18;
        const grad = actx.createLinearGradient(wx, wy, wx, wy + wh);
        grad.addColorStop(0, `rgba(${Math.round(80 * shade)}, ${Math.round(115 * shade)}, ${Math.round(150 * shade)}, 0.85)`);
        grad.addColorStop(1, `rgba(${Math.round(140 * shade)}, ${Math.round(175 * shade)}, ${Math.round(205 * shade)}, 0.75)`);
        actx.fillStyle = grad;
        actx.fillRect(wx, wy, ww, wh);
      } else {
        // Dark glass frame
        actx.fillStyle = '#0d1524';
        actx.fillRect(wx, wy, ww, wh);

        // Some windows warmly or coolly lit
        const litChance = mode === 'night' ? 0.38 : 0.24;
        if (rand() < litChance) {
          const isWarm = rand() < 0.72;
          const b = 0.65 + rand() * 0.35;
          const color = isWarm
            ? `rgba(${Math.round(255 * b)}, ${Math.round(208 * b)}, ${Math.round(125 * b)}, 1)`
            : `rgba(${Math.round(135 * b)}, ${Math.round(220 * b)}, ${Math.round(255 * b)}, 1)`;
          ectx.fillStyle = color;
          ectx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
          actx.fillStyle = color;
          actx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
        }
      }
    }
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  return { map, emissiveMap };
}

/** Create a smooth gradient sky dome mesh that updates cleanly with theme changes */
export function createSkyDome(theme) {
  const geo = new THREE.SphereGeometry(1450, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(theme.skyTop) },
      uHorizonColor: { value: new THREE.Color(theme.skyHorizon) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = position;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = normalize(vWorldPos).y;
        float t = pow(clamp(h, 0.0, 1.0), 0.55);
        vec3 col = mix(uHorizonColor, uTopColor, t);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return mesh;
}
