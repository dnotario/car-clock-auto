import * as THREE from 'three';

/**
 * Modern Google Maps 3D Navigation Themes (2025/2026 Cartographic Refresh):
 *  - day (default): Crisp Google Maps Daylight (warm #f1f3f4 land, pure white roads,
 *    Google amber highways, soft sage #ceead6 parks, coastal azure #a8d4f8 water,
 *    minimalist sunlit 3D buildings with soft vertical AO)
 *  - night: Modern Google Maps Dark Navigation (#1f242c land, #313a48 roads,
 *    muted gold highways, deep teal parks, clean low-glare dark buildings)
 */
export const THEMES = {
  day: {
    id: 'day',
    label: 'Day',
    skyTop: 0xbcd9f7,
    skyHorizon: 0xebf2f9,
    fogColor: 0xe8eff6,
    fogNear: 300,
    fogFar: 980,
    groundColor: 0xeeeff1,
    waterColor: 0x9ecdf7,
    waterShore: 0xb7dcf9,
    parkColor: 0xcbe8d2,
    treeCanopy: 0x86c496,
    treeCanopyHighlight: 0xa0d4ad,
    treeTrunk: 0x9c8b7e,
    roadLocal: 0xffffff,
    roadLocalCasing: 0xd2d6dc,
    roadMajor: 0xffffff,
    roadMajorCasing: 0xc5cad2,
    roadHighway: 0xfdd663,
    roadHighwayCasing: 0xe5a928,
    laneLine: 0xdce0e5,
    laneLineHighway: 0xfff3c4,
    // Architectural minimalist Google Maps 3D building gradient (base -> roof)
    buildingBase: 0xd5dae0,
    buildingTop: 0xf2f4f7,
    buildingRoof: 0xf6f8fa,
    buildingEdge: 0xc2c8d1,
    ambientColor: 0xffffff,
    ambientIntensity: 0.78,
    hemiSky: 0xffffff,
    hemiGround: 0xc8d0da,
    hemiIntensity: 0.65,
    sunColor: 0xfffcf5,
    sunIntensity: 0.95,
    sunPos: [180, 320, 140],
    routeFill: 0x4285f4,
    routeCasing: 0x1557b0,
    routeChevron: 0xffffff,
    pinColor: 0xea4335,
    pinInner: 0xb31412,
    labelBg: 'rgba(255, 255, 255, 0.92)',
    labelBorder: 'rgba(60, 64, 67, 0.16)',
    labelText: '#3c4043',
    poiBg: 'rgba(255, 255, 255, 0.95)',
    poiText: '#1f1f1f',
    isDark: false,
  },
  night: {
    id: 'night',
    label: 'Dark',
    skyTop: 0x111722,
    skyHorizon: 0x1f2836,
    fogColor: 0x1e2633,
    fogNear: 260,
    fogFar: 900,
    groundColor: 0x1c222b,
    waterColor: 0x132c47,
    waterShore: 0x1b3c5e,
    parkColor: 0x1b332a,
    treeCanopy: 0x265240,
    treeCanopyHighlight: 0x336b54,
    treeTrunk: 0x4a423d,
    roadLocal: 0x2f3744,
    roadLocalCasing: 0x222833,
    roadMajor: 0x384252,
    roadMajorCasing: 0x262d38,
    roadHighway: 0x7a5c22,
    roadHighwayCasing: 0x4f3a12,
    laneLine: 0x4e5b70,
    laneLineHighway: 0xc99c3c,
    buildingBase: 0x232b37,
    buildingTop: 0x323d4d,
    buildingRoof: 0x394557,
    buildingEdge: 0x46546a,
    ambientColor: 0xd8e4f5,
    ambientIntensity: 0.72,
    hemiSky: 0x7c96bd,
    hemiGround: 0x141a24,
    hemiIntensity: 0.6,
    sunColor: 0xc2d9ff,
    sunIntensity: 0.85,
    sunPos: [-160, 280, 160],
    routeFill: 0x5ea1ff,
    routeCasing: 0x1a56b0,
    routeChevron: 0xffffff,
    pinColor: 0xf25c54,
    pinInner: 0xa61c17,
    labelBg: 'rgba(32, 38, 48, 0.92)',
    labelBorder: 'rgba(232, 234, 237, 0.16)',
    labelText: '#e8eaed',
    poiBg: 'rgba(32, 38, 48, 0.95)',
    poiText: '#f1f3f4',
    isDark: true,
  },
};

/**
 * Clean, understated Google Maps atmospheric sky dome (no garish sunset clouds or neon).
 * Smoothly blends distant city horizon fog into a calm cartographic sky.
 */
export function createSkyDome(theme) {
  const geo = new THREE.SphereGeometry(1600, 32, 18);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(theme.skyTop) },
      uHorizonColor: { value: new THREE.Color(theme.skyHorizon) },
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
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        float t = smoothstep(0.0, 0.42, h);
        vec3 col = mix(uHorizonColor, uTopColor, t);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -10;
  return mesh;
}

/**
 * Minimalist modern Google Maps 3D architectural building wall material:
 * Uses vertex-height vertical Ambient Occlusion (cool soft ground contact shadow -> crisp sunlit upper facade),
 * subtle directional sunlight shading, and faint modern architectural floor bands (no noisy pixel windows!).
 */
export function createBuildingMaterial(theme) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uBaseColor: { value: new THREE.Color(theme.buildingBase) },
      uTopColor: { value: new THREE.Color(theme.buildingTop) },
      uSunDir: { value: new THREE.Vector3(...theme.sunPos).normalize() },
      uFogColor: { value: new THREE.Color(theme.fogColor) },
      uFogNear: { value: theme.fogNear },
      uFogFar: { value: theme.fogFar },
      uOpacity: { value: 0.94 },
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
      uniform vec3 uSunDir;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying float vHeightRatio;
      varying float vTint;

      void main() {
        // Soft vertical ambient occlusion gradient from street level to roofline
        float ao = smoothstep(0.0, 0.85, vHeightRatio);
        vec3 baseCol = mix(uBaseColor, uTopColor, ao);

        // Subtle per-building warm/cool architectural tint (+/- 4%)
        baseCol *= (0.96 + vTint * 0.08);

        // Clean directional daylight shading (never harsh black shadows)
        float ndl = dot(normalize(vNormal), normalize(uSunDir));
        float light = 0.82 + 0.22 * (ndl * 0.5 + 0.5);

        // Very subtle modern architectural floor lines (every ~4.2m)
        float floorLine = smoothstep(0.92, 0.98, fract(vWorldPos.y / 4.2));
        vec3 col = baseCol * light * (1.0 - floorLine * 0.045);

        // Distance atmospheric fade matching scene fog
        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
}

/**
 * Calm, modern Google Maps water shader with gentle subtle wave sheen
 * (stays clean and cartographic without noisy arcade sparkles).
 */
export function createWaterMaterial(theme) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uWaterColor: { value: new THREE.Color(theme.waterColor) },
      uShoreColor: { value: new THREE.Color(theme.waterShore) },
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
      uniform vec3 uWaterColor;
      uniform vec3 uShoreColor;
      uniform vec3 uFogColor;
      uniform float uFogNear;
      uniform float uFogFar;
      varying vec3 vWorldPos;

      void main() {
        vec2 p = vWorldPos.xz * 0.035;
        float ripple = sin(p.x * 1.4 + uTime * 0.65) * cos(p.y * 1.2 - uTime * 0.5);
        vec3 col = mix(uWaterColor, uShoreColor, 0.25 + 0.14 * ripple);

        float dist = length(cameraPosition - vWorldPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogColor, fogF);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
