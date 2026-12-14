import * as THREE from 'three';

/**
 * GTA VI / Vice City inspired visual themes:
 *  - sunset (default): Iconic Leonida golden-hour coral/pink/gold sky, neon accents, turquoise bay
 *  - night: Ocean Drive midnight neon drive with warm amber/magenta/cyan skyline glow
 *  - day: Blazing tropical Vice City daylight with bright Art Deco pastels & turquoise water
 */
export const THEMES = {
  sunset: {
    id: 'sunset',
    label: 'Vice Sunset',
    skyZenith: 0x13193b,
    skyMid: 0x7b2d6e,
    skyHorizon: 0xff7b54,
    skySun: 0xffe08a,
    sunDir: [-0.62, 0.16, -0.77],
    fogColor: 0xd96b66,
    fogNear: 210,
    fogFar: 940,
    groundColor: 0x2a2433,
    waterDeep: 0x0d3b5c,
    waterShallow: 0x16808c,
    waterReflect: 0xff8a65,
    parkColor: 0x265c42,
    palmTrunk: 0x6b4d3c,
    palmFrond: 0x276b45,
    roadAsphalt: 0x23242e,
    roadHighway: 0x2b2d38,
    roadMinor: 0x20222b,
    roadSidewalk: 0x685c66,
    laneLine: 0xffe8c2,
    laneLineHighway: 0xffbe3b,
    buildingPalette: [0xe6958e, 0xd4a5a5, 0xf2c6a0, 0x8eaec7, 0xb896b8, 0xdbe2e8],
    buildingRoof: 0x3b3545,
    neonColors: [0xff4d94, 0x00f0ff, 0xffb347],
    neonIntensity: 2.0,
    lampGlow: 0xffcc70,
    lampIntensity: 2.2,
    ambientColor: 0xffa088,
    ambientIntensity: 0.65,
    hemiSky: 0xff8a7a,
    hemiGround: 0x241d33,
    hemiIntensity: 0.9,
    sunColor: 0xffb469,
    sunIntensity: 1.9,
    sunPos: [-280, 120, -320],
    routePrimary: 0x00f5d4,
    routeSecondary: 0xff4d94,
    headlightsOn: true,
    underglowOn: true,
    windowGlow: 1.15,
    facadeMode: 'sunset',
    bloomStrength: 0.55,
    bloomThreshold: 0.78,
    starsOpacity: 0.25,
  },
  night: {
    id: 'night',
    label: 'Vice Night',
    skyZenith: 0x040714,
    skyMid: 0x0c1a38,
    skyHorizon: 0x21365e,
    skySun: 0x7ab8ff,
    sunDir: [-0.45, 0.28, -0.85],
    fogColor: 0x111d36,
    fogNear: 190,
    fogFar: 860,
    groundColor: 0x0b101d,
    waterDeep: 0x06192e,
    waterShallow: 0x0a3854,
    waterReflect: 0x39c8ff,
    parkColor: 0x102e26,
    palmTrunk: 0x362a24,
    palmFrond: 0x144535,
    roadAsphalt: 0x141923,
    roadHighway: 0x1a2130,
    roadMinor: 0x11161f,
    roadSidewalk: 0x2b364a,
    laneLine: 0x99b8dc,
    laneLineHighway: 0xffc145,
    buildingPalette: [0x2a3650, 0x313e59, 0x27324a, 0x3a435c, 0x2b3c54, 0x343854],
    buildingRoof: 0x131a29,
    neonColors: [0x00f5ff, 0xff3b8d, 0xffa630],
    neonIntensity: 2.6,
    lampGlow: 0xffd280,
    lampIntensity: 2.6,
    ambientColor: 0x4b6a9b,
    ambientIntensity: 0.65,
    hemiSky: 0x3a64a8,
    hemiGround: 0x0d1221,
    hemiIntensity: 0.75,
    sunColor: 0x8cc2ff,
    sunIntensity: 1.15,
    sunPos: [-200, 220, -240],
    routePrimary: 0x00f5d4,
    routeSecondary: 0x00b4ff,
    headlightsOn: true,
    underglowOn: true,
    windowGlow: 1.75,
    facadeMode: 'night',
    bloomStrength: 0.68,
    bloomThreshold: 0.72,
    starsOpacity: 0.85,
  },
  day: {
    id: 'day',
    label: 'Leonida Day',
    skyZenith: 0x1b74d6,
    skyMid: 0x5bb8f5,
    skyHorizon: 0xdff5ff,
    skySun: 0xfff8dc,
    sunDir: [0.48, 0.58, -0.66],
    fogColor: 0xcbeafa,
    fogNear: 280,
    fogFar: 1120,
    groundColor: 0xe6dfd5,
    waterDeep: 0x0088b8,
    waterShallow: 0x00c8c8,
    waterReflect: 0xc8f4ff,
    parkColor: 0x5ab868,
    palmTrunk: 0x8c6d53,
    palmFrond: 0x34964a,
    roadAsphalt: 0x3a404a,
    roadHighway: 0x454c57,
    roadMinor: 0x4d5460,
    roadSidewalk: 0xd6cfc5,
    laneLine: 0xf8fafc,
    laneLineHighway: 0xffb703,
    buildingPalette: [0xfff0e6, 0xfce0d8, 0xdcf5f0, 0xffe8c2, 0xe4edf5, 0xf5f5f5],
    buildingRoof: 0xcfd6de,
    neonColors: [0xff4d94, 0x00b4d8, 0xff9f1c],
    neonIntensity: 0.65,
    lampGlow: 0xfff2cc,
    lampIntensity: 0.4,
    ambientColor: 0xffffff,
    ambientIntensity: 0.65,
    hemiSky: 0xbce6ff,
    hemiGround: 0xa69b8d,
    hemiIntensity: 0.9,
    sunColor: 0xfff4d9,
    sunIntensity: 1.7,
    sunPos: [220, 320, -240],
    routePrimary: 0x0088ff,
    routeSecondary: 0x00d9ff,
    headlightsOn: false,
    underglowOn: false,
    windowGlow: 0.12,
    facadeMode: 'day',
    bloomStrength: 0.28,
    bloomThreshold: 0.88,
    starsOpacity: 0.0,
  },
};

/**
 * Generates a 2x2 Architectural Facade Texture Atlas (albedo + emissive + roughness)
 * with 4 distinct GTA VI / Vice City building styles packed into a single draw call:
 *   [0,0] Modern Glass Curtain-Wall Skyscraper
 *   [1,0] Art Deco Pastel Condo with Balconies
 *   [0,1] Commercial High-Rise with Banded Windows
 *   [1,1] Urban Mid-Rise Stucco/Brick Apartments
 */
export function createFacadeAtlas(mode = 'sunset') {
  const size = 512;
  const half = size / 2;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const actx = albedoCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const ectx = emissiveCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');

  // Fill defaults
  actx.fillStyle = mode === 'day' ? '#e8e4de' : mode === 'sunset' ? '#c8b8ba' : '#7b8aa8';
  actx.fillRect(0, 0, size, size);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#b8b8b8'; // ~0.72 wall roughness
  rctx.fillRect(0, 0, size, size);

  let seed = mode === 'night' ? 9127 : mode === 'sunset' ? 4813 : 2026;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const litColor = () => {
    const r = rand();
    if (r < 0.55) return '#ffcf87'; // Warm apartment tungsten
    if (r < 0.78) return '#ffe9ba'; // Bright warm white
    if (r < 0.90) return '#7de8ff'; // Cool cyan office / TV glow
    return '#ff8fc8'; // Subtle Vice pink accent interior
  };

  // --- Quadrant 0 (top-left): Modern Glass Curtain-Wall Skyscraper ---
  {
    const ox = 0, oy = 0;
    const cols = 8, rows = 8;
    const cw = half / cols, ch = half / rows;
    const grad = actx.createLinearGradient(ox, oy, ox, oy + half);
    if (mode === 'sunset') {
      grad.addColorStop(0, '#4f6d9a');
      grad.addColorStop(0.55, '#b86b82');
      grad.addColorStop(1, '#e89d72');
    } else if (mode === 'day') {
      grad.addColorStop(0, '#5a99cf');
      grad.addColorStop(1, '#a9d8f5');
    } else {
      grad.addColorStop(0, '#132442');
      grad.addColorStop(1, '#243c66');
    }
    actx.fillStyle = grad;
    actx.fillRect(ox, oy, half, half);
    rctx.fillStyle = '#282828'; // Glossy reflective glass!
    rctx.fillRect(ox, oy, half, half);

    // Metallic mullions
    actx.fillStyle = mode === 'day' ? 'rgba(40,55,75,0.45)' : 'rgba(12,18,32,0.72)';
    for (let r = 0; r < rows; r++) {
      actx.fillRect(ox, oy + r * ch, half, 4);
      rctx.fillStyle = '#909090';
      rctx.fillRect(ox, oy + r * ch, half, 4);
    }
    for (let c = 0; c < cols; c++) {
      actx.fillRect(ox + c * cw, oy, 3, half);
    }

    // Lit office strips
    const chance = mode === 'night' ? 0.42 : mode === 'sunset' ? 0.28 : 0.05;
    for (let r = 0; r < rows; r++) {
      const floorLit = rand() < chance;
      for (let c = 0; c < cols; c++) {
        if ((floorLit && rand() < 0.72) || rand() < chance * 0.4) {
          const col = litColor();
          ectx.fillStyle = col;
          ectx.fillRect(ox + c * cw + 4, oy + r * ch + 5, cw - 6, ch - 8);
          actx.fillStyle = col;
          actx.fillRect(ox + c * cw + 4, oy + r * ch + 5, cw - 6, ch - 8);
        }
      }
    }
  }

  // --- Quadrant 1 (top-right): Vice City Art Deco Pastel Condo with Balconies ---
  {
    const ox = half, oy = 0;
    const cols = 4, rows = 8;
    const cw = half / cols, ch = half / rows;
    actx.fillStyle = mode === 'day' ? '#f5ede6' : mode === 'sunset' ? '#d9bfc0' : '#6c7994';
    actx.fillRect(ox, oy, half, half);

    for (let r = 0; r < rows; r++) {
      // Horizontal Art Deco cantilevered balcony slab + shadow under it
      actx.fillStyle = mode === 'day' ? '#ffffff' : mode === 'sunset' ? '#f5d4c8' : '#8596b8';
      actx.fillRect(ox, oy + r * ch, half, 5);
      actx.fillStyle = 'rgba(10, 12, 24, 0.35)';
      actx.fillRect(ox, oy + r * ch + 5, half, 4);

      for (let c = 0; c < cols; c++) {
        const wx = ox + c * cw + 6;
        const wy = oy + r * ch + 10;
        const ww = cw - 12;
        const wh = ch - 13;
        actx.fillStyle = mode === 'day' ? '#4e7999' : '#121a2d';
        actx.fillRect(wx, wy, ww, wh);
        rctx.fillStyle = '#383838';
        rctx.fillRect(wx, wy, ww, wh);

        const chance = mode === 'night' ? 0.36 : mode === 'sunset' ? 0.25 : 0.04;
        if (rand() < chance) {
          const col = litColor();
          ectx.fillStyle = col;
          ectx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
          actx.fillStyle = col;
          actx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        }
      }
    }
  }

  // --- Quadrant 2 (bottom-left): Commercial Ribbon-Window High-Rise ---
  {
    const ox = 0, oy = half;
    const rows = 8;
    const ch = half / rows;
    actx.fillStyle = mode === 'day' ? '#cfd8e3' : mode === 'sunset' ? '#8c7e91' : '#3a4763';
    actx.fillRect(ox, oy, half, half);

    for (let r = 0; r < rows; r++) {
      const wy = oy + r * ch + 9;
      const wh = ch - 14;
      // Continuous horizontal ribbon window
      actx.fillStyle = mode === 'day' ? '#3d6d96' : mode === 'sunset' ? '#352d4a' : '#0f182b';
      actx.fillRect(ox + 4, wy, half - 8, wh);
      rctx.fillStyle = '#242424';
      rctx.fillRect(ox + 4, wy, half - 8, wh);

      const segs = 8;
      const sw = (half - 8) / segs;
      const chance = mode === 'night' ? 0.45 : mode === 'sunset' ? 0.32 : 0.06;
      for (let s = 0; s < segs; s++) {
        if (rand() < chance) {
          const col = litColor();
          ectx.fillStyle = col;
          ectx.fillRect(ox + 5 + s * sw, wy + 2, sw - 3, wh - 4);
          actx.fillStyle = col;
          actx.fillRect(ox + 5 + s * sw, wy + 2, sw - 3, wh - 4);
        }
      }
    }
  }

  // --- Quadrant 3 (bottom-right): Urban Mid-Rise Apartments ---
  {
    const ox = half, oy = half;
    const cols = 6, rows = 8;
    const cw = half / cols, ch = half / rows;
    actx.fillStyle = mode === 'day' ? '#e3d8cc' : mode === 'sunset' ? '#bfa39c' : '#525f7a';
    actx.fillRect(ox, oy, half, half);

    for (let r = 0; r < rows; r++) {
      actx.fillStyle = 'rgba(0,0,0,0.14)';
      actx.fillRect(ox, oy + r * ch, half, 2);
      for (let c = 0; c < cols; c++) {
        const wx = ox + c * cw + 7;
        const wy = oy + r * ch + 7;
        const ww = cw - 14;
        const wh = ch - 12;
        actx.fillStyle = mode === 'day' ? '#486882' : '#101726';
        actx.fillRect(wx, wy, ww, wh);
        rctx.fillStyle = '#404040';
        rctx.fillRect(wx, wy, ww, wh);

        const chance = mode === 'night' ? 0.38 : mode === 'sunset' ? 0.24 : 0.03;
        if (rand() < chance) {
          const col = litColor();
          ectx.fillStyle = col;
          ectx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
          actx.fillStyle = col;
          actx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
        }
      }
    }
  }

  const setupTex = (canvas, isColor = true) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  const sliceQuadrant = (srcCanvas, qx, qy) => {
    const c = document.createElement('canvas');
    c.width = half;
    c.height = half;
    c.getContext('2d').drawImage(srcCanvas, qx * half, qy * half, half, half, 0, 0, half, half);
    return c;
  };

  const coords = [
    ['glass', 0, 0],
    ['deco', 1, 0],
    ['commercial', 0, 1],
    ['urban', 1, 1],
  ];

  const styles = {};
  for (const [name, qx, qy] of coords) {
    styles[name] = {
      map: setupTex(sliceQuadrant(albedoCanvas, qx, qy), true),
      emissiveMap: setupTex(sliceQuadrant(emissiveCanvas, qx, qy), true),
    };
  }
  return styles;
}

/**
 * Generates a subtle procedural asphalt texture with fine aggregate noise
 * and dual tire-wear tracks so roads feel grounded and catch sunset/headlight reflections.
 */
export function createAsphaltTexture() {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d4d4d4';
  ctx.fillRect(0, 0, w, h);

  // Subtle darker tire tracks in left & right lanes
  const drawTrack = (cx) => {
    const g = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.16)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 18, 0, 36, h);
  };
  drawTrack(w * 0.28);
  drawTrack(w * 0.72);

  // Fine asphalt speckle grain
  let seed = 42421;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    const x = Math.floor(rand() * w);
    const y = Math.floor(rand() * h);
    const v = rand() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.13)';
    ctx.fillStyle = v;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Multi-band GTA VI Vice City Atmospheric Sky Dome with glowing low sun disc,
 * backlit drifting tropical clouds, and subtle night stars.
 */
export function createSkyDome(theme) {
  const geo = new THREE.SphereGeometry(1600, 36, 24);
  const sunDir = new THREE.Vector3(...theme.sunDir).normalize();

  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uZenith: { value: new THREE.Color(theme.skyZenith) },
      uMid: { value: new THREE.Color(theme.skyMid) },
      uHorizon: { value: new THREE.Color(theme.skyHorizon) },
      uSunColor: { value: new THREE.Color(theme.skySun) },
      uSunDir: { value: sunDir },
      uStars: { value: theme.starsOpacity },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uStars;
      varying vec3 vDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);

        // 3-stop atmospheric sky gradient
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
        col = mix(col, uZenith, smoothstep(0.22, 0.85, h));

        // Sun glow halo + crisp glowing Vice City sun disc
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float halo = pow(sunDot, 10.0) * 0.55 + pow(sunDot, 64.0) * 0.65;
        float disc = smoothstep(0.9968, 0.9985, sunDot) * 2.4;
        col += uSunColor * (halo + disc);

        // Stylized backlit drifting clouds in upper hemisphere
        if (d.y > 0.03) {
          vec2 uv = d.xz / (d.y + 0.22) * 1.45 + vec2(uTime * 0.008, -uTime * 0.004);
          float c = fbm(uv);
          float cloudMask = smoothstep(0.48, 0.78, c) * smoothstep(0.03, 0.2, d.y) * (1.0 - smoothstep(0.65, 0.95, d.y));
          vec3 cloudCol = mix(uMid * 0.75, uSunColor * 1.15, pow(sunDot, 2.5) * 0.85 + 0.2);
          col = mix(col, cloudCol, cloudMask * 0.52);
        }

        // Subtle high-altitude stars for night/sunset
        if (uStars > 0.01 && d.y > 0.18) {
          vec2 starGrid = floor(d.xz / (d.y + 0.1) * 95.0);
          float st = hash(starGrid);
          float sparkle = smoothstep(0.994, 0.999, st) * smoothstep(0.18, 0.5, d.y);
          col += vec3(0.9, 0.95, 1.0) * sparkle * uStars * 1.2;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return mesh;
}

/**
 * Animated shimmering Vice City tropical ocean/bay water shader with Fresnel sky reflection
 * and sun specular glitter.
 */
export function createWaterMaterial(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(theme.waterDeep) },
      uShallow: { value: new THREE.Color(theme.waterShallow) },
      uReflect: { value: new THREE.Color(theme.waterReflect) },
      uSunColor: { value: new THREE.Color(theme.skySun) },
      uSunDir: { value: new THREE.Vector3(...theme.sunDir).normalize() },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uReflect;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vWorldPos.xz * 0.08;
        float w1 = sin(p.x * 1.9 + uTime * 1.4) * cos(p.y * 1.7 - uTime * 1.1);
        float w2 = sin((p.x + p.y) * 3.1 - uTime * 2.0) * 0.5;
        vec3 n = normalize(vec3((w1 + w2) * 0.09, 1.0, (w1 - w2) * 0.09));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);

        vec3 base = mix(uDeep, uShallow, 0.35 + 0.25 * w1);
        vec3 col = mix(base, uReflect, clamp(fresnel * 0.85, 0.0, 0.85));

        // Sun specular shimmer path on the water
        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(n, halfVec), 0.0), 96.0);
        col += uSunColor * spec * 1.6;

        // Match scene distance fog
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogFactor);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
