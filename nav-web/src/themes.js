import * as THREE from 'three';

/**
 * Apple Maps Detailed City Experience (DCE) + Modern Navigation Themes:
 *  - day (default): Warm cream/stone land (#ecebe6), realistic paved cool-gray asphalt
 *    roads with raised pale sidewalks, double-yellow medians, dashed lanes, zebra crosswalks,
 *    lush multi-tone botanical trees, smooth azure coastal water, and crisp sunlit buildings.
 *  - night: Apple Maps Moonlit Dark Navigation (#19202b land, rich paved charcoal asphalt,
 *    subtle moonlit blue-silver architectural rim lighting, deep indigo coastal water).
 */
export const THEMES = {
  day: {
    id: 'day',
    label: 'Day',
    skyTop: 0xb2d4f5,
    skyHorizon: 0xeaf1f7,
    fogColor: 0xe6edf4,
    fogNear: 320,
    fogFar: 980,
    groundColor: 0xeae9e4,
    waterDeep: 0x7abcf0,
    waterShallow: 0xa4d7fa,
    waterSkyReflect: 0xdff0ff,
    parkColor: 0xc5e3be,
    parkPathColor: 0xe9e5dc,
    treePalette: [0x6aad5d, 0x569952, 0x7cb862, 0x4b8a57, 0x86ba68],
    treeHighlight: 0xb4dc8a,
    treeShadowTint: 0x2f5e39,
    treeTrunk: 0x786252,
    // Apple Maps DCE realistic paved road palette (sidewalk -> curb -> paved asphalt)
    sidewalkColor: 0xefeee9,
    curbColor: 0xb2bac6,
    roadLocalAsphalt: 0xc5cdd8,
    roadMajorAsphalt: 0xb3bcc9,
    roadHighwayAsphalt: 0xa4afbf,
    roadJunctionAsphalt: 0xb8c1ce,
    crosswalkColor: 0xf9fafb,
    // Sculpted sunlit limestone-slate buildings for strong 3D depth & rich Day-mode glass bokeh
    buildingBase: 0xbac4d4,
    buildingTop: 0xe0e7f1,
    buildingRoof: 0xf1f5fa,
    buildingEdge: 0x9aa8be,
    ambientColor: 0xffffff,
    ambientIntensity: 0.76,
    hemiSky: 0xffffff,
    hemiGround: 0xbec5d0,
    hemiIntensity: 0.62,
    sunColor: 0xfff8eb,
    sunIntensity: 1.04,
    sunPos: [210, 270, 150],
    routeFill: 0x2d7ef7,
    routeCasing: 0x1254b8,
    routeChevron: 0xffffff,
    pinColor: 0xea4335,
    pinInner: 0xb31412,
    labelBg: 'rgba(255, 255, 255, 0.94)',
    labelBorder: 'rgba(60, 64, 67, 0.16)',
    labelText: '#2c3034',
    labelHighwayBg: '#fef6dd',
    labelHighwayBorder: '#e8a215',
    labelHighwayText: '#965500',
    isDark: false,
  },
  night: {
    id: 'night',
    label: 'Dark',
    skyTop: 0x111826,
    skyHorizon: 0x1c2636,
    fogColor: 0x1c2636,
    fogNear: 280,
    fogFar: 920,
    groundColor: 0x1b222d,
    waterDeep: 0x102845,
    waterShallow: 0x1b426b,
    waterSkyReflect: 0x3b6696,
    parkColor: 0x1c382c,
    parkPathColor: 0x2f3846,
    treePalette: [0x2c6348, 0x24543e, 0x34704f, 0x1f4a39, 0x3a7852],
    treeHighlight: 0x589c74,
    treeShadowTint: 0x122b20,
    treeTrunk: 0x453b35,
    sidewalkColor: 0x333c4c,
    curbColor: 0x222936,
    roadLocalAsphalt: 0x3a4354,
    roadMajorAsphalt: 0x424d61,
    roadHighwayAsphalt: 0x4b576d,
    roadJunctionAsphalt: 0x404b5e,
    crosswalkColor: 0xaab6c9,
    buildingBase: 0x253042,
    buildingTop: 0x384760,
    buildingRoof: 0x43536e,
    buildingEdge: 0x5c7294,
    ambientColor: 0xdbe8fa,
    ambientIntensity: 0.78,
    hemiSky: 0x89a8d6,
    hemiGround: 0x161f2e,
    hemiIntensity: 0.65,
    sunColor: 0xc5dcff,
    sunIntensity: 0.88,
    sunPos: [-170, 270, 160],
    routeFill: 0x589dff,
    routeCasing: 0x1752ab,
    routeChevron: 0xffffff,
    pinColor: 0xf25c54,
    pinInner: 0xa61c17,
    labelBg: 'rgba(28, 35, 48, 0.94)',
    labelBorder: 'rgba(232, 234, 237, 0.2)',
    labelText: '#e8eaed',
    labelHighwayBg: 'rgba(66, 51, 18, 0.94)',
    labelHighwayBorder: 'rgba(242, 184, 75, 0.5)',
    labelHighwayText: '#fde293',
    isDark: true,
  },
};

/**
 * Generates crisp procedural Apple Maps DCE road-surface textures with realistic
 * paved asphalt micro-grain, solid white curb edge lines, dashed white lane dividers,
 * and double-yellow center medians.
 */
export function createRoadTextures(theme) {
  const isDark = theme.isDark;
  const hexCss = (n) => '#' + n.toString(16).padStart(6, '0');

  const makeRoadTex = (tier) => {
    const w = 256;
    const h = 512;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    const baseHex =
      tier === 'highway' || tier === 'oneway'
        ? theme.roadHighwayAsphalt
        : tier === 'major' || tier === 'ramp'
        ? theme.roadMajorAsphalt
        : theme.roadLocalAsphalt;
    ctx.fillStyle = hexCss(baseHex);
    ctx.fillRect(0, 0, w, h);

    // Subtle paved asphalt aggregate grain + soft lane wear shading
    let seed = tier === 'highway' ? 101 : tier === 'oneway' ? 151 : tier === 'major' ? 202 : tier === 'ramp' ? 252 : 303;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 3600; i++) {
      const gx = Math.floor(rand() * w);
      const gy = Math.floor(rand() * h);
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.045)';
      ctx.fillRect(gx, gy, 2, 2);
    }

    // Subtle curb gutter shading on far left & right edges
    const leftGrad = ctx.createLinearGradient(0, 0, 18, 0);
    leftGrad.addColorStop(0, isDark ? 'rgba(0,0,0,0.38)' : 'rgba(50,60,75,0.22)');
    leftGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, 18, h);

    const rightGrad = ctx.createLinearGradient(w - 18, 0, w, 0);
    rightGrad.addColorStop(0, 'rgba(0,0,0,0)');
    rightGrad.addColorStop(1, isDark ? 'rgba(0,0,0,0.38)' : 'rgba(50,60,75,0.22)');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(w - 18, 0, 18, h);

    const whiteLine = isDark ? 'rgba(226, 234, 246, 0.72)' : 'rgba(255, 255, 255, 0.92)';
    const softWhite = isDark ? 'rgba(210, 222, 238, 0.52)' : 'rgba(255, 255, 255, 0.78)';
    const yellowLine = isDark ? 'rgba(235, 186, 72, 0.82)' : 'rgba(245, 179, 25, 0.95)';

    if (tier === 'highway') {
      // Two-way undivided highway: solid white outer edges + double yellow center + dashed white lanes
      ctx.fillStyle = whiteLine;
      ctx.fillRect(14, 0, 5, h);
      ctx.fillRect(w - 19, 0, 5, h);

      ctx.fillStyle = yellowLine;
      ctx.fillRect(w / 2 - 7, 0, 5, h);
      ctx.fillRect(w / 2 + 2, 0, 5, h);

      ctx.fillStyle = whiteLine;
      for (let y = 24; y < h; y += 128) {
        ctx.fillRect(w * 0.27, y, 4, 58);
        ctx.fillRect(w * 0.73 - 4, y, 4, 58);
      }
    } else if (tier === 'oneway') {
      // One-way divided freeway / multi-lane carriageway: crisp left/right shoulders + dashed white lanes ONLY (no double-yellow center!)
      ctx.fillStyle = yellowLine;
      ctx.fillRect(12, 0, 4.5, h); // Left-side freeway shoulder edge line (standard US divided highway)
      ctx.fillStyle = whiteLine;
      ctx.fillRect(w - 16, 0, 4.5, h); // Right-side solid white edge line

      ctx.fillStyle = softWhite;
      for (let y = 26; y < h; y += 128) {
        ctx.fillRect(w * 0.35, y, 3.5, 56);
        ctx.fillRect(w * 0.65 - 3.5, y, 3.5, 56);
      }
    } else if (tier === 'ramp') {
      // Clean one-way ramp / roundabout ring: crisp white outer edges + optional subtle single dashed center divider (ZERO double-yellow!)
      ctx.fillStyle = softWhite;
      ctx.fillRect(12, 0, 4, h);
      ctx.fillRect(w - 16, 0, 4, h);

      ctx.fillStyle = isDark ? 'rgba(205, 218, 236, 0.34)' : 'rgba(255, 255, 255, 0.56)';
      for (let y = 36; y < h; y += 128) {
        ctx.fillRect(w / 2 - 2, y, 4, 44);
      }
    } else if (tier === 'major') {
      // Apple Maps DCE / Google 2025 subtle green-tinted bike-lane shoulders inside the curbs
      const bikeFill = isDark ? 'rgba(42, 112, 84, 0.36)' : 'rgba(130, 198, 152, 0.46)';
      ctx.fillStyle = bikeFill;
      ctx.fillRect(14, 0, 18, h);
      ctx.fillRect(w - 32, 0, 18, h);

      // Crisp white outer curb edge markings + inner bike-lane buffer lines
      ctx.fillStyle = softWhite;
      ctx.fillRect(10, 0, 3.5, h);
      ctx.fillRect(w - 13.5, 0, 3.5, h);
      ctx.fillRect(32, 0, 2.5, h);
      ctx.fillRect(w - 34.5, 0, 2.5, h);

      // Double yellow center line
      ctx.fillStyle = yellowLine;
      ctx.fillRect(w / 2 - 5, 0, 3.5, h);
      ctx.fillRect(w / 2 + 1.5, 0, 3.5, h);

      // Subtle dashed white lane dividers
      ctx.fillStyle = softWhite;
      for (let y = 32; y < h; y += 128) {
        ctx.fillRect(w * 0.31, y, 2.8, 50);
        ctx.fillRect(w * 0.69 - 2.8, y, 2.8, 50);
      }
    } else {
      // Local street: clean subtle dashed center line + crisp side gutter
      ctx.fillStyle = isDark ? 'rgba(180, 195, 215, 0.34)' : 'rgba(255, 255, 255, 0.65)';
      for (let y = 40; y < h; y += 128) {
        ctx.fillRect(w / 2 - 2, y, 4, 46);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };

  return {
    highway: makeRoadTex('highway'),
    oneway: makeRoadTex('oneway'),
    ramp: makeRoadTex('ramp'),
    major: makeRoadTex('major'),
    local: makeRoadTex('local'),
  };
}

/**
 * Clean atmospheric sky dome (sRGB color-accurate).
 */
export function createSkyDome(theme) {
  const geo = new THREE.SphereGeometry(2000, 40, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(theme.skyTop) },
      uHorizonColor: { value: new THREE.Color(theme.skyHorizon) },
      uSunDir: { value: new THREE.Vector3(...theme.sunPos).normalize() },
      uIsDark: { value: theme.isDark ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform float uIsDark;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        float t = smoothstep(0.0, 0.44, h);
        vec3 col = mix(uHorizonColor, uTopColor, t);

        // Directional atmospheric solar/lunar Mie horizon scattering
        float sunAlign = max(dot(d, normalize(uSunDir)), 0.0);
        float horizonBand = 1.0 - smoothstep(0.0, 0.36, h);
        vec3 glowCol = uIsDark > 0.5 ? vec3(0.32, 0.46, 0.72) : vec3(1.0, 0.94, 0.82);
        col += glowCol * pow(sunAlign, 4.0) * horizonBand * (uIsDark > 0.5 ? 0.22 : 0.28);
        col += glowCol * pow(sunAlign, 28.0) * (uIsDark > 0.5 ? 0.16 : 0.22);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -200;
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * Procedural architectural 3D building facade shader:
 *  - Distinct architectural archetypes per building (warm limestone, modern concrete, glass curtain-wall)
 *  - World-space window grids & mullions with subtle sky-reflective glass in Daylight
 *  - Cozy deterministic warm-amber & soft-white lit office windows in Moonlit Dark Mode
 *  - Ground-floor lobby plinth + base contact AO + optional Satellite Hybrid translucency
 */
export function createBuildingMaterial(theme) {
  return new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    uniforms: {
      uBaseColor: { value: new THREE.Color(theme.buildingBase) },
      uTopColor: { value: new THREE.Color(theme.buildingTop) },
      uSkyColor: { value: new THREE.Color(theme.skyTop) },
      uSunDir: { value: new THREE.Vector3(...theme.sunPos).normalize() },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
      uIsDark: { value: theme.isDark ? 1.0 : 0.0 },
      uOpacity: { value: 1.0 },
    },
    vertexShader: `
      attribute float aHeightRatio;
      attribute float aTint;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying float vTint;
      void main() {
        vNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vHeightRatio = aHeightRatio;
        vTint = aTint;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uBaseColor;
      uniform vec3 uTopColor;
      uniform vec3 uSkyColor;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform float uIsDark;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying float vTint;

      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);

        bool isPenthouse = vTint < 0.0;
        float tintVal = abs(vTint);
        float bSeed = floor(tintVal * 64.0 + 0.5);

        // Soft vertical gradient + strong base contact ambient occlusion
        float ao = smoothstep(0.0, 0.85, vHeightRatio);
        float baseAO = isPenthouse ? mix(0.90, 1.0, ao) : mix(0.82, 1.0, smoothstep(0.0, 3.0, vWorldPos.y));
        vec3 baseCol = mix(uBaseColor, uTopColor, ao);

        // Subtle architectural material archetype tinting (warm stone / crisp concrete / cool glass)
        vec3 warmTint = mix(vec3(0.95, 0.92, 0.87), vec3(0.27, 0.30, 0.38), uIsDark);
        vec3 coolGlass = mix(vec3(0.80, 0.88, 0.95), vec3(0.18, 0.26, 0.38), uIsDark);
        float isWarm = 1.0 - smoothstep(0.28, 0.40, tintVal);
        float isGlassTower = smoothstep(0.68, 0.78, tintVal);
        baseCol = mix(baseCol, baseCol * warmTint * (uIsDark > 0.5 ? 2.8 : 1.02), isWarm * 0.35);
        baseCol = mix(baseCol, coolGlass, isGlassTower * (uIsDark > 0.5 ? 0.25 : 0.22));
        baseCol *= (0.96 + tintVal * 0.08);

        // Crisp directional sunlight + gentle sky rim bounce
        float ndl = dot(N, L);
        float light = 0.72 + 0.36 * (ndl * 0.5 + 0.5);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

        // World-space architectural window grid (tangent coordinate along facade)
        float wallU = vWorldPos.x * abs(N.z) + vWorldPos.z * abs(N.x);
        float floorH = mix(3.4, 3.1, isGlassTower);
        float colW = mix(2.8, 2.2, isGlassTower);
        float fy = fract(vWorldPos.y / floorH);
        float fx = fract(wallU / colW);

        // Keep ground-floor lobby plinth, top cornice, and rooftop mechanical penthouses clean
        float abovePlinth = smoothstep(2.4, 3.0, vWorldPos.y);
        float belowRoof = 1.0 - smoothstep(0.91, 0.96, vHeightRatio);
        float winY = smoothstep(0.22, 0.28, fy) * (1.0 - smoothstep(0.76, 0.82, fy));
        float winX = isGlassTower > 0.5
          ? smoothstep(0.08, 0.14, fx) * (1.0 - smoothstep(0.86, 0.92, fx))
          : smoothstep(0.18, 0.24, fx) * (1.0 - smoothstep(0.76, 0.82, fx));
        float winMask = isPenthouse ? 0.0 : (winX * winY * abovePlinth * belowRoof);

        // Subtle parapet/floor spandrel band (or fine mechanical louver lines on penthouses)
        float spandrel = isPenthouse
          ? smoothstep(0.78, 0.92, fract(vWorldPos.y / 0.95)) * 0.06
          : smoothstep(0.90, 0.97, fy) * 0.055;
        vec3 col = baseCol * light * baseAO * (1.0 - spandrel);

        // Subtle lobby plinth darkening on ground floor
        float plinthMask = isPenthouse ? 0.0 : (1.0 - smoothstep(2.2, 2.8, vWorldPos.y));
        col *= (1.0 - plinthMask * 0.075);

        // Crisp, speckle-free window panes using exact quantized integer window IDs
        vec2 winId = vec2(floor(wallU / colW), floor(vWorldPos.y / floorH));
        float wHash = hash21(winId + vec2(bSeed * 1.37, bSeed * 2.91));
        float paneTone = hash21(winId + vec2(bSeed * 3.13 + 17.0, bSeed * 0.71));

        if (uIsDark < 0.5) {
          vec3 dayGlass = mix(vec3(0.55, 0.67, 0.79), uSkyColor, 0.36 + fresnel * 0.44);
          dayGlass *= (0.88 + 0.16 * (ndl * 0.5 + 0.5) + (wHash - 0.5) * 0.08);
          float glassStrength = mix(0.28, 0.50, isGlassTower);
          col = mix(col, dayGlass, winMask * glassStrength);
        } else {
          vec3 darkGlass = mix(vec3(0.08, 0.12, 0.19), uSkyColor * 0.72, 0.22 + fresnel * 0.38);
          float isLit = step(0.66, wHash);
          vec3 warmGlow = mix(vec3(0.98, 0.83, 0.52), vec3(0.84, 0.91, 1.0), step(0.85, paneTone));
          vec3 nightWin = mix(darkGlass, warmGlow * (0.52 + 0.26 * paneTone), isLit);
          col = mix(col, nightWin, winMask * mix(0.56, 0.76, isGlassTower));
        }

        // Gentle sky specular rim on glass towers
        col += uSkyColor * fresnel * isGlassTower * (uIsDark > 0.5 ? 0.14 : 0.12);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Sunlit architectural building roof material with subtle concrete membrane panel detail.
 */
export function createRoofMaterial(theme) {
  return new THREE.ShaderMaterial({
    transparent: false,
    depthWrite: true,
    uniforms: {
      uRoofColor: { value: new THREE.Color(theme.buildingRoof) },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
      uIsDark: { value: theme.isDark ? 1.0 : 0.0 },
      uOpacity: { value: 1.0 },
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
      uniform vec3 uRoofColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform float uIsDark;
      uniform float uOpacity;
      varying vec3 vWorldPos;

      void main() {
        // Subtle architectural roof membrane grid + soft surface micro-variation
        vec2 g = abs(fract(vWorldPos.xz / 8.5) - 0.5);
        float seam = smoothstep(0.46, 0.495, max(g.x, g.y));
        float subtlePatch = sin(vWorldPos.x * 0.09) * cos(vWorldPos.z * 0.09) * 0.02;
        vec3 col = uRoofColor * (1.0 + subtlePatch - seam * (uIsDark > 0.5 ? 0.07 : 0.032));

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);
        gl_FragColor = vec4(col, uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Apple Maps DCE sculpted botanical tree foliage material:
 * Supports per-instance botanical hue variation (instanceColor), baked lobe AO
 * (via vertex attribute aOcc), warm sunlit leaf crown highlights, and crisp foliage micro-shading.
 */
export function createTreeCanopyMaterial(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uHighlight: { value: new THREE.Color(theme.treeHighlight) },
      uShadowTint: { value: new THREE.Color(theme.treeShadowTint) },
      uSunDir: { value: new THREE.Vector3(...theme.sunPos).normalize() },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
    },
    vertexShader: `
      attribute float aOcc;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec3 vInstColor;
      varying float vOcc;
      void main() {
        vOcc = aOcc;
        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vNormal = normalize(nMat * mat3(instanceMatrix) * normal);
          #ifdef USE_INSTANCING_COLOR
            vInstColor = instanceColor;
          #else
            vInstColor = vec3(0.42, 0.68, 0.38);
          #endif
        #else
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNormal = normalize(nMat * normal);
          vInstColor = vec3(0.42, 0.68, 0.38);
        #endif
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uHighlight;
      uniform vec3 uShadowTint;
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec3 vInstColor;
      varying float vOcc;

      void main() {
        vec3 n = normalize(vNormal);
        float sun = dot(n, normalize(uSunDir)) * 0.5 + 0.5;
        float up = clamp(n.y * 0.5 + 0.5, 0.0, 1.0);

        // Subtle organic foliage dapple texture in world space
        float leaf = sin(vWorldPos.x * 2.4 + vWorldPos.z * 1.9) * cos(vWorldPos.y * 2.8 - vWorldPos.z * 2.1);
        float dapple = leaf * 0.045;

        // Blend inner shaded boughs -> rich tree base hue -> warm sunlit leaf tips
        vec3 col = mix(uShadowTint, vInstColor, clamp(vOcc * 0.72 + up * 0.35, 0.0, 1.0));
        float rimSun = smoothstep(0.45, 0.95, sun * 0.65 + up * 0.35) * vOcc;
        col = mix(col, uHighlight, rimSun * 0.42);
        col *= (1.0 + dapple);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Smooth Apple Maps coastal water shader with organic multi-octave animated waves,
 * Fresnel sky reflection, and gentle sunlit water shimmer.
 */
export function createWaterMaterial(theme) {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(theme.waterDeep) },
      uShallow: { value: new THREE.Color(theme.waterShallow) },
      uReflect: { value: new THREE.Color(theme.waterSkyReflect) },
      uSunDir: { value: new THREE.Vector3(...theme.sunPos).normalize() },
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
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vWorldPos.xz * 0.048;
        float w1 = sin(p.x * 1.35 + uTime * 0.72) * cos(p.y * 1.18 - uTime * 0.52);
        float w2 = sin((p.x * 0.85 - p.y * 1.45) * 2.3 + uTime * 1.05) * 0.45;
        float w3 = cos((p.x + p.y) * 4.2 - uTime * 1.4) * 0.24;
        float micro = sin(vWorldPos.x * 0.65 + uTime * 1.8) * cos(vWorldPos.z * 0.72 - uTime * 1.5) * 0.14;
        float wave = w1 + w2 + w3 + micro;

        // Large-scale bathymetric coastal color variation
        float depthPatch = sin(vWorldPos.x * 0.0085 + 1.2) * cos(vWorldPos.z * 0.009 - 0.5) * 0.5 + 0.5;
        vec3 n = normalize(vec3(wave * 0.075, 1.0, (w1 - w2 + micro * 1.4) * 0.075));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);

        vec3 base = mix(uDeep, uShallow, clamp(0.24 + depthPatch * 0.28 + 0.14 * wave, 0.0, 1.0));
        vec3 col = mix(base, uReflect, clamp(fresnel * 0.48, 0.0, 0.52));

        // Crisp sunlit wave specular glints + broad water sheen
        vec3 halfV = normalize(normalize(uSunDir) + viewDir);
        float specBroad = pow(max(dot(n, halfV), 0.0), 36.0);
        float specSparkle = pow(max(dot(n, halfV), 0.0), 180.0);
        col += uReflect * (specBroad * 0.22 + specSparkle * 0.65);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Tactile botanical park lawn material with subtle sunlit/shaded turf patches & fine grass micro-grain.
 */
export function createParkMaterial(theme) {
  return new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uParkColor: { value: new THREE.Color(theme.parkColor) },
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
      uniform vec3 uParkColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vWorldPos.xz;
        float meadow = sin(p.x * 0.055 + cos(p.y * 0.045)) * cos(p.y * 0.062 - p.x * 0.025);
        float mowStripe = sin((p.x + p.y) * 0.55) * 0.014;
        float grain = sin(p.x * 1.9 + p.y * 1.3) * cos(p.y * 2.1 - p.x * 1.7) * 0.018;
        vec3 col = uParkColor * (1.0 + meadow * 0.045 + mowStripe + grain);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * Distance-faded architectural roof & corner edge line shader.
 * Dissolves cleanly into atmospheric mist so Low camera views never show a noisy horizon picket fence.
 */
export function createBuildingEdgeMaterial(theme) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uEdgeColor: { value: new THREE.Color(theme.buildingEdge) },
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
      uniform vec3 uEdgeColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;
      void main() {
        float dist = length(cameraPosition - vWorldPos);
        float alpha = 1.0 - smoothstep(uFogNear * 0.45, uFogFar * 0.68, dist);
        if (alpha < 0.02) discard;
        vec3 col = mix(uEdgeColor, uFogColor, smoothstep(uFogNear * 0.4, uFogFar * 0.72, dist));
        gl_FragColor = vec4(col, alpha * 0.85);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
