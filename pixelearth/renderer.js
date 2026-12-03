import {
  BIOME_BEACH,
  BIOME_DEEP_OCEAN,
  BIOME_DESERT,
  BIOME_FOREST,
  BIOME_GRASS,
  BIOME_ICE,
  BIOME_MOUNTAIN,
  BIOME_SHALLOW_OCEAN,
  BIOME_TUNDRA,
  MAP_H,
  MAP_W,
} from './earthData.js';
import { AC_H, AC_W } from './alphaCenData.js';
import { EX_H, EX_W } from './extraSystemsData.js?v=ow2';
import { JUPITER_H, JUPITER_W } from './jupiterData.js';
import { MARS_H, MARS_W } from './marsData.js';
import { MERCURY_H, MERCURY_W } from './mercuryData.js';
import { getMoonTexture, MOON_H, MOON_W } from './moonData.js';
import { NEPTUNE_H, NEPTUNE_W } from './neptuneData.js';
import { PALETTES, PALETTE_BY_ID } from './palettes.js?v=ow2';
import { PLUTO_H, PLUTO_W } from './plutoData.js';
import { SATURN_H, SATURN_W } from './saturnData.js';
import { SUN_H, SUN_W } from './sunData.js';
import { T1_H, T1_W } from './trappistData.js';
import { URANUS_H, URANUS_W } from './uranusData.js';
import { VENUS_H, VENUS_W } from './venusData.js';
import { DMG_H, DMG_W, getBodyClass, getCustomSpinMul, localPosToDmgUV } from './weapons.js';

// Randomized 3D orbital planes (inclination + ascending node longitude) for Jupiter & Saturn moons
const GALILEAN_MOONS = [
  { name: 'Io', dist: 1.52, speed: 1.65, phase: 0.4, incl: 0.34, node: 0.45, rFrac: 0.085, light: [242, 206, 86], dark: [186, 88, 34], hot: [255, 118, 34], seed: 1.4, kind: 'io' },
  { name: 'Europa', dist: 1.82, speed: 1.15, phase: 2.3, incl: -0.46, node: 1.95, rFrac: 0.075, light: [238, 240, 246], dark: [176, 134, 108], seed: 2.8, kind: 'europa' },
  { name: 'Ganymede', dist: 2.16, speed: 0.72, phase: 4.1, incl: 0.56, node: 3.70, rFrac: 0.115, light: [186, 178, 168], dark: [110, 102, 94], seed: 4.1, kind: 'ganymede' },
  { name: 'Callisto', dist: 2.50, speed: 0.44, phase: 5.7, incl: -0.66, node: 5.15, rFrac: 0.102, light: [148, 140, 132], dark: [78, 72, 68], seed: 6.3, kind: 'callisto' },
];

const SATURN_MOONS = [
  { name: 'Enceladus', dist: 2.48, speed: 1.72, phase: 0.9, incl: 0.24, node: 0.55, rFrac: 0.058, light: [246, 250, 255], dark: [182, 198, 216], stripe: [96, 198, 246], seed: 1.9, kind: 'enceladus' },
  { name: 'Tethys', dist: 2.66, speed: 1.24, phase: 2.8, incl: -0.32, node: 1.85, rFrac: 0.068, light: [228, 228, 224], dark: [148, 146, 142], seed: 3.1, kind: 'cratered' },
  { name: 'Dione', dist: 2.88, speed: 0.92, phase: 4.6, incl: 0.40, node: 3.25, rFrac: 0.074, light: [220, 216, 210], dark: [132, 128, 122], seed: 4.5, kind: 'cratered' },
  { name: 'Rhea', dist: 3.10, speed: 0.68, phase: 1.5, incl: -0.48, node: 4.75, rFrac: 0.088, light: [204, 198, 190], dark: [122, 116, 110], seed: 5.8, kind: 'cratered' },
  { name: 'Titan', dist: 3.40, speed: 0.42, phase: 0.3, incl: 0.30, node: 2.45, rFrac: 0.135, light: [238, 174, 78], dark: [168, 102, 34], lake: [44, 52, 74], seed: 7.2, kind: 'titan' },
  { name: 'Iapetus', dist: 3.74, speed: 0.26, phase: 3.9, incl: 0.68, node: 5.45, rFrac: 0.084, light: [224, 220, 214], dark: [64, 54, 48], seed: 8.9, kind: 'iapetus' },
];

const URANUS_MOONS = [
  { name: 'Miranda', dist: 2.02, speed: 1.85, phase: 0.4, incl: 0.18, node: 0.50, rFrac: 0.050, light: [204, 214, 224], dark: [122, 134, 148], seed: 1.2, followTilt: true, kind: 'miranda' },
  { name: 'Ariel', dist: 2.26, speed: 1.35, phase: 1.9, incl: -0.24, node: 1.80, rFrac: 0.070, light: [228, 240, 246], dark: [148, 166, 178], seed: 2.4, followTilt: true, kind: 'cratered' },
  { name: 'Umbriel', dist: 2.52, speed: 0.96, phase: 3.4, incl: 0.30, node: 3.10, rFrac: 0.070, light: [142, 152, 164], dark: [78, 86, 98], seed: 3.9, followTilt: true, kind: 'cratered' },
  { name: 'Titania', dist: 2.84, speed: 0.64, phase: 5.0, incl: -0.36, node: 4.50, rFrac: 0.092, light: [212, 222, 230], dark: [126, 136, 148], seed: 5.3, followTilt: true, kind: 'cratered' },
  { name: 'Oberon', dist: 3.14, speed: 0.44, phase: 0.9, incl: 0.44, node: 5.70, rFrac: 0.088, light: [192, 198, 206], dark: [108, 114, 124], seed: 6.8, followTilt: true, kind: 'cratered' },
];

const NEPTUNE_MOONS = [
  { name: 'Proteus', dist: 1.56, speed: 1.58, phase: 0.7, incl: -0.24, node: 0.90, rFrac: 0.052, light: [122, 128, 138], dark: [72, 76, 86], seed: 2.1, kind: 'cratered' },
  { name: 'Triton', dist: 2.18, speed: -0.95, phase: 2.1, incl: -0.58, node: 2.80, rFrac: 0.125, light: [232, 214, 212], dark: [148, 128, 134], cap: [242, 206, 212], seed: 5.2, kind: 'triton' },
  { name: 'Nereid', dist: 2.74, speed: 0.44, phase: 4.9, incl: 0.68, node: 5.10, rFrac: 0.048, light: [164, 174, 188], dark: [92, 98, 112], seed: 7.7, kind: 'cratered' },
];

const PLUTO_MOONS = [
  { name: 'Charon', dist: 1.98, speed: 0.78, phase: 0.55, incl: 0.34, node: 1.15, rFrac: 0.30, light: [176, 170, 166], dark: [112, 66, 56], canyon: [92, 84, 82], seed: 3.4, kind: 'charon' },
  { name: 'Nix', dist: 2.58, speed: 0.52, phase: 2.65, incl: -0.44, node: 3.10, rFrac: 0.048, light: [212, 208, 204], dark: [122, 118, 114], seed: 6.1, kind: 'cratered' },
  { name: 'Hydra', dist: 2.95, speed: 0.36, phase: 4.85, incl: 0.54, node: 5.00, rFrac: 0.052, light: [220, 224, 228], dark: [134, 138, 144], seed: 8.4, kind: 'cratered' },
];

export function getMoonsForBody(bodyId, pal = PALETTE_BY_ID.normal) {
  if (bodyId === 'earth') {
    return [{
      name: 'Moon', dist: 1.65, speed: 1.0, phase: 0, incl: 0.18, rFrac: 0.18,
      light: pal.moonLight, dark: pal.moonDark, seed: 4.2, flatY: true, kind: 'luna',
    }];
  }
  if (bodyId === 'jupiter') return GALILEAN_MOONS;
  if (bodyId === 'saturn') return SATURN_MOONS;
  if (bodyId === 'uranus') return URANUS_MOONS;
  if (bodyId === 'neptune') return NEPTUNE_MOONS;
  if (bodyId === 'pluto') return PLUTO_MOONS;
  if (bodyId === 'k186_f') {
    return [{
      name: '186f I', dist: 1.72, speed: 0.92, phase: 0.35, incl: 0.22, node: 0.4,
      rFrac: 0.16, light: [204, 198, 194], dark: [108, 96, 94], seed: 18.6, kind: 'cratered',
    }];
  }
  if (bodyId === 'acen_machine') {
    return [{
      name: 'Relay I', dist: 1.72, speed: 1.50, phase: 0.4, incl: 0.25, node: 0.5,
      rFrac: 0.11, light: [168, 232, 224], dark: [46, 62, 78], seed: 77.2, kind: 'cratered',
    }];
  }
  if (bodyId === 'acen_persephone') {
    return [{
      name: 'Kore', dist: 1.76, speed: 0.95, phase: 0.8, incl: 0.22, node: 1.1,
      rFrac: 0.16, light: [212, 178, 246], dark: [78, 48, 114], seed: 77.4, kind: 'cratered',
    }];
  }
  if (bodyId === 'acen_perchta') {
    return [
      { name: 'Frost I', dist: 1.72, speed: 1.30, phase: 0.5, incl: 0.28, node: 0.7, rFrac: 0.125, light: [224, 244, 255], dark: [84, 128, 174], seed: 48.1, kind: 'europa' },
      { name: 'Gale', dist: 2.34, speed: 0.75, phase: 2.8, incl: -0.36, node: 2.4, rFrac: 0.095, light: [182, 206, 232], dark: [64, 92, 134], seed: 48.6, kind: 'cratered' },
    ];
  }
  if (bodyId === 'adr_nyx') {
    return [
      { name: 'Nyx I', dist: 2.52, speed: 1.25, phase: 0.6, incl: -0.32, node: 0.9, rFrac: 0.12, light: [198, 252, 246], dark: [36, 98, 108], seed: 77.6, kind: 'europa' },
      { name: 'Nyx II', dist: 2.98, speed: 0.74, phase: 3.1, incl: 0.40, node: 2.8, rFrac: 0.095, light: [178, 212, 222], dark: [44, 68, 86], seed: 77.9, kind: 'cratered' },
    ];
  }
  if (bodyId === 'garg_edmunds') {
    return [{
      name: 'Edmunds I', dist: 1.80, speed: 0.86, phase: 0.45, incl: 0.22, node: 0.8,
      rFrac: 0.17, light: [218, 204, 192], dark: [126, 98, 82], seed: 27.4, kind: 'cratered',
    }];
  }
  if (bodyId === 'ow_ember') {
    return [{
      name: 'Ash Twin', dist: 1.56, speed: 1.15, phase: 0.3, incl: 0.12, node: 0.4,
      rFrac: 0.34, light: [242, 198, 108], dark: [158, 112, 48], seed: 42.1, kind: 'titan',
    }];
  }
  if (bodyId === 'ow_hearth') {
    return [{
      name: 'Attlerock', dist: 1.78, speed: 0.96, phase: 0.5, incl: 0.18, node: 0.9,
      rFrac: 0.18, light: [194, 198, 206], dark: [92, 98, 112], seed: 42.3, kind: 'cratered',
    }];
  }
  if (bodyId === 'ow_brittle') {
    return [{
      name: "Hollow's Lantern", dist: 1.82, speed: 1.38, phase: 1.1, incl: -0.24, node: 1.4,
      rFrac: 0.21, light: [106, 84, 72], dark: [42, 34, 34], hot: [255, 138, 36], seed: 42.5, kind: 'io',
    }];
  }
  if (bodyId === 'ow_giants') {
    return [{
      name: 'Quantum Moon', dist: 2.15, speed: 0.84, phase: 2.2, incl: 0.28, node: 2.1,
      rFrac: 0.14, light: [194, 184, 214], dark: [78, 70, 104], seed: 42.7, kind: 'europa',
    }];
  }
  return null;
}

export function getMoonWorldPos(m, mAng, cosT, sinT) {
  return moonWorldPos(m, mAng, cosT, sinT);
}

function moonWorldPos(m, mAng, cosT, sinT) {
  const c = Math.cos(mAng) * m.dist;
  const s = Math.sin(mAng) * m.dist;
  if (m.flatY) {
    return [c, s * m.incl, s];
  }
  const y0 = s * Math.sin(m.incl);
  const z0 = s * Math.cos(m.incl);
  const cn = Math.cos(m.node || 0);
  const sn = Math.sin(m.node || 0);
  const mx = c * cn - z0 * sn;
  const my = y0;
  const mz = c * sn + z0 * cn;
  if (!m.followTilt) {
    return [mx, my, mz];
  }
  // Inverse of World->Local tilt (ex0 = wx*cosT - wy*sinT, ey0 = wx*sinT + wy*cosT) rotates tilted equatorial orbits into World Space
  return [mx * cosT + my * sinT, -mx * sinT + my * cosT, mz];
}

// 4x4 Ordered Bayer Dithering Matrix (0..15)
const BAYER_4X4 = new Float32Array([
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
]);

function mixRgb(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

// Prebuilt 3D value noise permutation table for seamless spherical clouds & craters
const PERM = new Uint8Array(512);
const VAL3D = new Float32Array(256);
(function initNoise() {
  let s = 133791;
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    p[i] = i;
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    VAL3D[i] = (s & 0xffff) / 65535;
  }
  for (let i = 255; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) {
    PERM[i] = p[i & 255];
  }
})();

function noise3D(x, y, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);

  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const X = xi & 255;
  const Y = yi & 255;
  const Z = zi & 255;

  const A = PERM[X] + Y;
  const AA = PERM[A & 255] + Z;
  const AB = PERM[(A + 1) & 255] + Z;
  const B = PERM[(X + 1) & 255] + Y;
  const BA = PERM[B & 255] + Z;
  const BB = PERM[(B + 1) & 255] + Z;

  const v000 = VAL3D[PERM[AA & 255]];
  const v100 = VAL3D[PERM[BA & 255]];
  const v010 = VAL3D[PERM[AB & 255]];
  const v110 = VAL3D[PERM[BB & 255]];
  const v001 = VAL3D[PERM[(AA + 1) & 255]];
  const v101 = VAL3D[PERM[(BA + 1) & 255]];
  const v011 = VAL3D[PERM[(AB + 1) & 255]];
  const v111 = VAL3D[PERM[(BB + 1) & 255]];

  const x00 = v000 + u * (v100 - v000);
  const x10 = v010 + u * (v110 - v010);
  const x01 = v001 + u * (v101 - v001);
  const x11 = v011 + u * (v111 - v011);

  const y0 = x00 + v * (x10 - x00);
  const y1 = x01 + v * (x11 - x01);

  return y0 + w * (y1 - y0);
}

function fbmCloud3D(x, y, z, detail) {
  const wx = noise3D(x * 1.35 + 14.2, y * 1.35 - 5.1, z * 1.35 + 8.7) - 0.5;
  const wz = noise3D(x * 1.35 - 9.4, y * 1.35 + 11.3, z * 1.35 - 3.2) - 0.5;
  const sx = x + wx * 0.85;
  const sy = y + (wx - wz) * 0.35;
  const sz = z + wz * 0.85;

  let sum = noise3D(sx, sy, sz) * 0.58;
  if (detail >= 2) {
    sum += noise3D(sx * 2.25 + 7.1, sy * 2.25 - 3.4, sz * 2.25 + 1.9) * 0.28;
  }
  if (detail >= 3) {
    sum += noise3D(sx * 4.6 - 11.3, sy * 4.6 + 5.7, sz * 4.6 - 6.2) * 0.16;
  }
  return sum;
}

function texHash(x, y) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ 0x5bf03635;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) & 255) / 255;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function packABGR(r, g, b) {
  return (0xff000000 | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
}

function mixGridColor(r, g, bl, latRad, lonRad, latDeg, gridColor, eqMix, lineMix) {
  const lonDeg = lonRad * 57.2957795;
  const isEq = Math.abs(latDeg) < 0.65 || Math.abs(lonDeg) < 0.65;
  const modLat = Math.abs(((latDeg + 180) % 15) - 7.5);
  const modLon = Math.abs(((lonDeg + 360) % 15) - 7.5);
  if (isEq || modLat < 0.35 || (Math.abs(latDeg) < 82 && modLon < 0.35 / Math.max(0.25, Math.cos(latRad)))) {
    const gMix = isEq ? eqMix : lineMix;
    return [
      Math.round(r + (gridColor[0] - r) * gMix),
      Math.round(g + (gridColor[1] - g) * gMix),
      Math.round(bl + (gridColor[2] - bl) * gMix),
    ];
  }
  return null;
}

export class EarthRenderer {
  constructor(canvas, earthMap, mercuryMap = null, venusMap = null, marsMap = null, jupiterMap = null, saturnMap = null, uranusMap = null, neptuneMap = null, plutoMap = null, sunMap = null) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;
    this.earthMap = earthMap;
    this.mercuryMap = mercuryMap;
    this.venusMap = venusMap;
    this.marsMap = marsMap;
    this.jupiterMap = jupiterMap;
    this.saturnMap = saturnMap;
    this.uranusMap = uranusMap;
    this.neptuneMap = neptuneMap;
    this.plutoMap = plutoMap;
    this.sunMap = sunMap;
    this.t1StarMap = null;
    this.t1bMap = null;
    this.t1cMap = null;
    this.t1dMap = null;
    this.t1eMap = null;
    this.t1fMap = null;
    this.t1gMap = null;
    this.t1hMap = null;
    this.acStarAMap = null;
    this.acStarBMap = null;
    this.acAbMap = null;
    this.proximaMap = null;
    this.proxDMap = null;
    this.proxBMap = null;
    this.extraMaps = {};
    this.exoProfile = null;

    this.bw = 0;
    this.bh = 0;
    this.imageData = null;
    this.u32 = null;
    this.bgU32 = null;
    this.zBuf = null; // Stores focused-unit depth for exact occlusion across planet, rings, and moons
    this.customPosBuf = null; // Stores Planet-Local (hx, hy, hz) per pixel for custom 3D raycasted bodies
    this.lastMoonHits = [];
    this.lastPlanetHit = null;

    // 520 deterministic 3D unit-sphere stars in World Space
    this.stars = [];
    let s = 90210;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < 520; i++) {
      const z = rand() * 2 - 1;
      const theta = rand() * Math.PI * 2;
      const r = Math.sqrt(Math.max(0, 1 - z * z));
      const hueType = rand();
      this.stars.push({
        x: Math.cos(theta) * r,
        y: Math.sin(theta) * r,
        z,
        bright: 0.35 + rand() * 0.65,
        phase: rand() * Math.PI * 2,
        speed: 1.2 + rand() * 3.5,
        big: rand() > 0.91,
        tint: hueType < 0.2 ? 'blue' : hueType > 0.85 ? 'warm' : 'white',
      });
    }
  }

  setMercuryMap(mercuryMap) {
    this.mercuryMap = mercuryMap;
  }

  setVenusMap(venusMap) {
    this.venusMap = venusMap;
  }

  setMarsMap(marsMap) {
    this.marsMap = marsMap;
  }

  setJupiterMap(jupiterMap) {
    this.jupiterMap = jupiterMap;
  }

  setSaturnMap(saturnMap) {
    this.saturnMap = saturnMap;
  }

  setUranusMap(uranusMap) {
    this.uranusMap = uranusMap;
  }

  setNeptuneMap(neptuneMap) {
    this.neptuneMap = neptuneMap;
  }

  setPlutoMap(plutoMap) {
    this.plutoMap = plutoMap;
  }

  setSunMap(sunMap) {
    this.sunMap = sunMap;
  }

  setTrappistMap(key, map) {
    this[key] = map;
  }

  setAlphaCenMap(key, map) {
    this[key] = map;
  }

  setExtraMap(key, map) {
    this.extraMaps[key] = map;
  }

  setExoProfile(profile) {
    this.exoProfile = profile || null;
  }

  ensureBuffer(viewW, viewH, pixelSize) {
    const bw = Math.max(48, Math.ceil(viewW / pixelSize));
    const bh = Math.max(48, Math.ceil(viewH / pixelSize));
    if (bw !== this.bw || bh !== this.bh || !this.imageData) {
      this.bw = bw;
      this.bh = bh;
      this.canvas.width = bw;
      this.canvas.height = bh;
      this.ctx.imageSmoothingEnabled = false;
      this.imageData = this.ctx.createImageData(bw, bh);
      this.u32 = new Uint32Array(this.imageData.data.buffer);
      this.bgU32 = new Uint32Array(bw * bh);
      this.zBuf = new Float32Array(bw * bh);
    }
  }

  getBiomeColor(b, p, elev, seaLevel) {
    if (b === BIOME_DEEP_OCEAN || b === BIOME_SHALLOW_OCEAN) {
      if (seaLevel < -0.02 && elev > seaLevel) {
        return elev - seaLevel < 0.05 ? p.beach : p.grass;
      }
      return elev > seaLevel - 0.22 ? p.shallowOcean : p.deepOcean;
    }
    if (b === BIOME_ICE) return p.ice;
    if (seaLevel > 0.02 && elev < seaLevel) {
      return elev > seaLevel - 0.08 ? p.shallowOcean : p.deepOcean;
    }
    switch (b) {
      case BIOME_BEACH:
        return p.beach;
      case BIOME_GRASS:
        return p.grass;
      case BIOME_FOREST:
        return p.forest;
      case BIOME_DESERT:
        return p.desert;
      case BIOME_MOUNTAIN:
        return p.mountain;
      case BIOME_TUNDRA:
        return p.tundra;
      default:
        return p.grass;
    }
  }

  drawStars(pal, settings, cosVY, sinVY, cosP, sinP, time) {
    const { bw, bh, u32 } = this;
    const [bgR, bgG, bgB] = pal.spaceBg;

    // Subtle dithered deep-space galactic dust band (visible behind planets & through carved holes!)
    if (settings.stars) {
      const bandNx = cosVY * 0.42 + sinVY * 0.25;
      const bandNy = cosP * 0.78 - sinP * 0.35;
      for (let py = 0; py < bh; py += 2) {
        const ny = (py / bh - 0.5) * 2;
        const rowOff = py * bw;
        for (let px = 0; px < bw; px += 2) {
          const nx = (px / bw - 0.5) * 2;
          const gDist = Math.abs(nx * bandNx + ny * bandNy);
          if (gDist > 0.65) continue;
          const neb = Math.max(0, 1 - gDist / 0.65);
          const wisp = noise3D(nx * 2.4 + cosVY * 0.6, ny * 2.4 + sinP * 0.6, 1.7);
          const glow = neb * neb * wisp * 0.22;
          if (glow > 0.03) {
            const col = packABGR(
              Math.min(255, Math.round(bgR + 28 * glow)),
              Math.min(255, Math.round(bgG + 36 * glow)),
              Math.min(255, Math.round(bgB + 62 * glow))
            );
            u32[rowOff + px] = col;
            if (px + 1 < bw) u32[rowOff + px + 1] = col;
            if (py + 1 < bh) {
              u32[rowOff + bw + px] = col;
              if (px + 1 < bw) u32[rowOff + bw + px + 1] = col;
            }
          }
        }
      }
    }

    const count = clamp(settings.starCount, 0, this.stars.length);
    if (!settings.stars || count === 0) return;

    const halfW = bw * 0.5;
    const halfH = bh * 0.5;
    const scale = Math.max(bw, bh) * 0.72;
    const isMonochrome = false;

    // Transform World -> Camera/View Space: rotate Y by -viewYaw, then X by -viewPitch
    for (let i = 0; i < count; i++) {
      const st = this.stars[i];
      const vx1 = st.x * cosVY - st.z * sinVY;
      const vz1 = st.x * sinVY + st.z * cosVY;
      const vy2 = st.y * cosP - vz1 * sinP;
      const vz2 = st.y * sinP + vz1 * cosP;

      if (vz2 <= 0.08) continue;

      const sx = Math.round(halfW + (vx1 / (vz2 + 0.55)) * scale);
      const sy = Math.round(halfH - (vy2 / (vz2 + 0.55)) * scale);

      if (sx < 0 || sx >= bw || sy < 0 || sy >= bh) continue;

      let tw = st.bright;
      if (settings.twinkle) {
        tw *= 0.65 + 0.35 * Math.sin(time * st.speed + st.phase);
      }

      let sr, sg, sb;
      if (isMonochrome) {
        const fg = st.bright > 0.7 ? pal.ice : pal.tundra;
        sr = fg[0];
        sg = fg[1];
        sb = fg[2];
      } else if (st.tint === 'blue') {
        sr = Math.round(bgR + (178 - bgR) * tw);
        sg = Math.round(bgG + (218 - bgG) * tw);
        sb = Math.round(bgB + (255 - bgB) * tw);
      } else if (st.tint === 'warm') {
        sr = Math.round(bgR + (255 - bgR) * tw);
        sg = Math.round(bgG + (222 - bgG) * tw);
        sb = Math.round(bgB + (168 - bgB) * tw);
      } else {
        sr = Math.round(bgR + (248 - bgR) * tw);
        sg = Math.round(bgG + (250 - bgG) * tw);
        sb = Math.round(bgB + (255 - bgB) * tw);
      }

      u32[sy * bw + sx] = packABGR(sr, sg, sb);

      if (st.big && tw > 0.72) {
        const dimCol = packABGR(
          Math.round((sr + bgR) * 0.5),
          Math.round((sg + bgG) * 0.5),
          Math.round((sb + bgB) * 0.5)
        );
        if (sx > 0) u32[sy * bw + (sx - 1)] = dimCol;
        if (sx + 1 < bw) u32[sy * bw + (sx + 1)] = dimCol;
        if (sy > 0) u32[(sy - 1) * bw + sx] = dimCol;
        if (sy + 1 < bh) u32[(sy + 1) * bw + sx] = dimCol;
      }
    }
  }

  drawMoon(pal, settings, sunView, moonView, moonR, style = null, camTrig = null) {
    const { bw, bh, u32, zBuf } = this;
    const mCx = Math.round(moonView.sx);
    const mCy = Math.round(moonView.sy);
    const kind = (style && style.kind) || 'cratered';
    const isHiRes = Boolean(style && style.focused);
    const hasThinHalo = isHiRes && settings.atmos && (kind === 'titan' || kind === 'io' || kind === 'triton');
    const haloPad = hasThinHalo ? Math.max(2, Math.round(moonR * (kind === 'titan' ? 0.085 : 0.045))) : 0;
    const outerMR = moonR + haloPad;

    const minX = Math.max(0, mCx - outerMR);
    const maxX = Math.min(bw - 1, mCx + outerMR);
    const minY = Math.max(0, mCy - outerMR);
    const maxY = Math.min(bh - 1, mCy + outerMR);
    if (minX > maxX || minY > maxY) return;

    const [lr, lg, lb] = (style && style.light) || pal.moonLight;
    const [dr, dg, db] = (style && style.dark) || pal.moonDark;
    const [nr, ng, nb] = pal.nightTint;
    const [sunVx, sunVy, sunVz] = sunView;
    const moonRUnit = moonView.rUnit;
    const seedOff = (style && style.seed) || 4.2;
    const eclipseDim = style && style.eclipsed ? 0.14 : 1.0;
    const cosVY = camTrig ? camTrig.cosVY : 1;
    const sinVY = camTrig ? camTrig.sinVY : 0;
    const cosP = camTrig ? camTrig.cosP : 1;
    const sinP = camTrig ? camTrig.sinP : 0;
    const cosM = camTrig ? camTrig.cosM : 1;
    const sinM = camTrig ? camTrig.sinM : 0;
    const cosT = camTrig ? camTrig.cosT : 1;
    const sinT = camTrig ? camTrig.sinT : 0;
    const outerRSq = outerMR * outerMR;
    const moonRSq = moonR * moonR;
    const haloCol = kind === 'titan' ? [248, 182, 76] : kind === 'io' ? [242, 174, 58] : [214, 224, 242];

    const mName = (style && style.name) || 'Moon';
    const moonTex = isHiRes ? getMoonTexture(mName, kind, seedOff) : null;

    for (let py = minY; py <= maxY; py++) {
      const ny = -(py + 0.5 - mCy) / moonR;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const dx = px + 0.5 - mCx;
        const dy = -(py + 0.5 - mCy);
        const distSq = dx * dx + dy * dy;
        if (distSq > outerRSq) continue;

        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;
        if (distSq > moonRSq) {
          if (!hasThinHalo) continue;
          if (moonView.zUnit <= zBuf[rowOff + px]) continue;
          const dist = Math.sqrt(distSq) - moonR;
          const rimFactor = 1 - dist / haloPad;
          const limbNdotL = settings.lighting
            ? clamp(((dx / moonR) * sunVx + (dy / moonR) * sunVy + sunVz * 0.25) * 0.72 + 0.55, 0.1, 1)
            : 0.85;
          const glow = rimFactor * limbNdotL;
          if (glow + bayer * 0.24 > 0.28) {
            const blend = clamp(glow * 0.68, 0.15, 0.84);
            const cur = u32[rowOff + px];
            const br = cur & 255;
            const bg = (cur >>> 8) & 255;
            const bb = (cur >>> 16) & 255;
            u32[rowOff + px] = packABGR(
              Math.round(br + (haloCol[0] - br) * blend),
              Math.round(bg + (haloCol[1] - bg) * blend),
              Math.round(bb + (haloCol[2] - bb) * blend)
            );
            zBuf[rowOff + px] = moonView.zUnit;
          }
          continue;
        }

        const nx = dx / moonR;
        const rSq = nx * nx + ny * ny;
        const nz = Math.sqrt(Math.max(0, 1 - rSq));
        const pixelDepth = moonView.zUnit + nz * moonRUnit;

        // Exact Z-buffer test against planet, rings, and other moons
        if (pixelDepth <= zBuf[rowOff + px]) continue;

        // Transform View Normal -> Moon-Local 3D Space (orbiting/dragging rotates around real craters!)
        const wy1 = ny * cosP + nz * sinP;
        const wz1 = -ny * sinP + nz * cosP;
        const wx = nx * cosVY + wz1 * sinVY;
        const wz = -nx * sinVY + wz1 * cosVY;
        const lx = wx * cosM + wz * sinM;
        const lz = -wx * sinM + wz * cosM;
        const ly = wy1;

        let baseColor = [lr, lg, lb];
        let toneShift = 0;
        let bumpSlope = 0;

        if (moonTex) {
          const latRad = Math.asin(clamp(ly, -1, 1));
          const lonRad = Math.atan2(lx, lz);
          const u = (lonRad / (Math.PI * 2) + 0.5) * MOON_W;
          const v = (0.5 - latRad / Math.PI) * MOON_H;
          const texX = ((Math.floor(u) % MOON_W) + MOON_W) % MOON_W;
          const texY = clamp(Math.floor(v), 0, MOON_H - 1);
          const texIdx = texY * MOON_W + texX;

          const mElev = moonTex.elev[texIdx];
          const mTone = moonTex.tone[texIdx];
          const mExtra = moonTex.extra[texIdx];

          const texXL = (texX - 2 + MOON_W) % MOON_W;
          const texXR = (texX + 2) % MOON_W;
          const texYU = Math.max(0, texY - 2);
          const texYD = Math.min(MOON_H - 1, texY + 2);
          const dEdX = moonTex.elev[texY * MOON_W + texXR] - moonTex.elev[texY * MOON_W + texXL];
          const dEdY = moonTex.elev[texYU * MOON_W + texX] - moonTex.elev[texYD * MOON_W + texX];
          const hLen = Math.hypot(lx, lz) || 1;
          const sunL = (sunVx * cosVY + sunVz * sinVY) * cosM + (-sunVx * sinVY + sunVz * cosVY) * sinM;
          bumpSlope = clamp(-(dEdX * ((sunL * lz) / hLen) * 1.4 + dEdY * sunVy * 1.2) * 3.8, -1, 1);

          if (kind === 'titan') {
            // Silky golden-saffron hazy clouds with warm orange north-polar hood & glowing amber limb
            bumpSlope = 0;
            const dMix = clamp(mTone + bayer * 0.08, 0, 1);
            const bandStep = Math.round(dMix * 3) / 3;
            baseColor = mixRgb([dr, dg, db], [lr, lg, lb], 0.38 + bandStep * 0.62);
            if (mExtra > 0.05) {
              const polarAmber = [Math.max(40, dr - 34), Math.max(24, dg - 32), Math.max(12, db - 22)];
              baseColor = mixRgb(baseColor, polarAmber, mExtra * 0.55);
            }
            const hazeLimb = Math.pow(clamp(1 - nz, 0, 1), 1.45) * 32;
            toneShift = hazeLimb;
          } else if (kind === 'io') {
            if (mExtra > 0.80) {
              baseColor = (style && style.hot) || [255, 118, 34];
              toneShift = 30;
            } else if (mExtra > 0.35) {
              baseColor = [78, 42, 26]; // Warm basaltic caldera floor inside crater
              toneShift = -4;
            } else if (mTone > 0.78) {
              baseColor = [248, 242, 206]; // Bright SO2 frost
              toneShift = 8;
            } else {
              const step = Math.round(clamp((mTone + bayer * 0.10 - 0.25) / 0.55, 0, 1) * 3) / 3;
              baseColor = mixRgb([dr, dg, db], [lr, lg, lb], step);
            }
          } else if (kind === 'europa') {
            if (mExtra > 0.85) {
              baseColor = [dr, dg, db];
              toneShift = -8;
            } else if (mExtra > 0.35) {
              baseColor = mixRgb([dr, dg, db], [lr, lg, lb], 0.52);
            } else {
              const step = Math.round(clamp(mTone + bayer * 0.08, 0.55, 1) * 3) / 3;
              baseColor = mixRgb([dr, dg, db], [lr, lg, lb], step);
            }
          } else if (kind === 'enceladus') {
            const stripe = (style && style.stripe) || [96, 198, 246];
            baseColor = mExtra > 0.5 ? stripe : mixRgb([dr, dg, db], [lr, lg, lb], clamp(mTone + bayer * 0.1, 0.55, 1));
          } else if (kind === 'triton') {
            const cap = (style && style.cap) || [242, 206, 212];
            if (mExtra > 0.4) {
              baseColor = [62, 54, 64];
            } else if (mTone > 0.78) {
              baseColor = cap;
            } else {
              const step = Math.round(clamp(mTone + bayer * 0.1, 0, 1) * 3) / 3;
              baseColor = mixRgb([dr, dg, db], [lr, lg, lb], step);
            }
          } else if (kind === 'luna') {
            // Crisp quantized pixel-art silver highlands & dark basaltic maria (no murky gradient mush)
            const hiSilver = mixRgb([lr, lg, lb], [244, 247, 255], 0.48);
            const midSilver = mixRgb([dr, dg, db], [lr, lg, lb], 0.74);
            const mariaTone = mixRgb([dr, dg, db], [lr, lg, lb], 0.16);
            if (mExtra > 0.32) {
              baseColor = [248, 250, 255];
              toneShift = 10;
            } else {
              const v = mTone + bayer * 0.11;
              if (v < 0.36) {
                baseColor = mariaTone;
              } else if (v < 0.68) {
                baseColor = midSilver;
              } else {
                baseColor = hiSilver;
              }
            }
          } else {
            const step = Math.round(clamp(mTone + bayer * 0.10, 0, 1) * 3) / 3;
            baseColor = mixRgb([dr, dg, db], [lr, lg, lb], step);
            if (mExtra > 0.35) baseColor = mixRgb(baseColor, [242, 246, 252], 0.55);
          }

          if (settings.grid && isHiRes) {
            const mLatD = latRad * 57.2957795;
            const gRgb = mixGridColor(baseColor[0], baseColor[1], baseColor[2], latRad, lonRad, mLatD, pal.gridColor, 0.52, 0.28);
            if (gRgb) baseColor = gRgb;
          }
        } else {
          // Fast crisp distant-moon sprite path
          const craterNoise = noise3D(lx * 4.1 + seedOff, ly * 4.1 - 2.1, lz * 4.1 + 9.4);
          const rimDetail = noise3D(lx * 10.2 + 1.1, ly * 10.2 + seedOff, lz * 10.2);
          baseColor = craterNoise > 0.53 ? [dr, dg, db] : [lr, lg, lb];
          toneShift = (rimDetail - 0.5) * 20;

          if (kind === 'charon') {
            const mordor = ly + (rimDetail - 0.5) * 0.22 > 0.44;
            const chasma = Math.abs(ly - (rimDetail - 0.5) * 0.14) < 0.075;
            if (mordor) {
              baseColor = [dr, dg, db];
              toneShift -= 10;
            } else if (chasma) {
              baseColor = [dr, dg, db];
              toneShift -= 16;
            } else {
              baseColor = craterNoise > 0.62 ? [dr, dg, db] : [lr, lg, lb];
            }
          } else if (kind === 'titan') {
            const hazeLimb = Math.pow(clamp(1 - nz, 0, 1), 1.6) * 24;
            baseColor = [lr, lg, lb];
            toneShift = hazeLimb + (rimDetail - 0.5) * 8;
          } else if (kind === 'europa' && Math.abs(Math.sin(lx * 6.5 + ly * 8.0 + rimDetail * 3.0)) < 0.14) {
            baseColor = [dr, dg, db];
          } else if (kind === 'io' && rimDetail > 0.68) {
            baseColor = [dr, dg, db];
          }
        }

        let shade = eclipseDim;
        if (settings.lighting) {
          const ndotl = nx * sunVx + ny * sunVy + nz * sunVz + bumpSlope * 0.11;
          const dither = settings.dither ? bayer * 0.14 : 0;
          const lit = clamp((ndotl + 0.12) * 1.15 + dither, 0, 1);
          const steps = Math.max(2, settings.shadingBands - 1);
          const minAmb = isHiRes ? 0.045 : 0;
          shade = Math.max(minAmb, Math.round(lit * steps) / steps) * eclipseDim;
        } else {
          toneShift += bumpSlope * 16;
        }

        let r = Math.round(nr + (clamp(baseColor[0] + toneShift, 0, 255) - nr) * shade);
        let g = Math.round(ng + (clamp(baseColor[1] + toneShift, 0, 255) - ng) * shade);
        let b = Math.round(nb + (clamp(baseColor[2] + toneShift, 0, 255) - nb) * shade);
        if (pixelDepth < 0 && zBuf[rowOff + px] > -15 && zBuf[rowOff + px] < -8) {
          const ac = u32[rowOff + px];
          r = Math.round(r * 0.52 + (ac & 255) * 0.48);
          g = Math.round(g * 0.52 + ((ac >>> 8) & 255) * 0.48);
          b = Math.round(b * 0.52 + ((ac >>> 16) & 255) * 0.48);
        }
        u32[rowOff + px] = packABGR(r, g, b);
        zBuf[rowOff + px] = pixelDepth;
      }
    }
  }

  drawPlanetaryRings(pal, settings, ringMode, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, sunWx, sunWy, sunWz, pfz = 0, pDepthScale = 1, ringDisrupt = 0) {
    const isUranus = ringMode === 'uranus' || ringMode === true;
    const isIgnis = ringMode === 'ignis';
    const isNyx = ringMode === 'nyx';
    if (!isUranus && !settings.saturnRings) return;
    if (isUranus && !settings.uranusRings) return;
    const { bw, bh, u32, zBuf } = this;

    // North Pole (0, 1, 0) in World Space is (sinT, cosT, 0); transform to View Space
    const rnx = sinT * cosVY;
    const rnz1 = sinT * sinVY;
    const rny = cosT * cosP - rnz1 * sinP;
    const rnz = cosT * sinP + rnz1 * cosP;

    const minRing = isUranus ? 1.46 : (isIgnis || isNyx) ? 1.36 : 1.24;
    const maxRing = isUranus ? 1.98 : (isIgnis || isNyx) ? 2.12 : 2.38;
    const outerPx = Math.ceil(R * (maxRing + 0.04));
    const minX = Math.max(0, Math.floor(cx - outerPx));
    const maxX = Math.min(bw - 1, Math.ceil(cx + outerPx));
    const minY = Math.max(0, Math.floor(cy - outerPx));
    const maxY = Math.min(bh - 1, Math.ceil(cy + outerPx));
    const nearEdgeOn = Math.abs(rnz) < 0.025;
    const bands = Math.max(2, settings.shadingBands);

    for (let py = minY; py <= maxY; py++) {
      const sy = -(py + 0.5 - cy) / R;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const sx = (px + 0.5 - cx) / R;
        const planeProj = rnx * sx + rny * sy;

        let zRing;
        if (nearEdgeOn) {
          if (Math.abs(planeProj) > 0.03) continue;
          zRing = 0;
        } else {
          zRing = -planeProj / rnz;
        }

        const rSq = sx * sx + sy * sy + zRing * zRing;
        if (rSq < minRing * minRing || rSq > maxRing * maxRing) continue;

        const zRingWorld = pfz + zRing * pDepthScale;
        // Z-buffer occlusion against planet sphere & closer moons
        if (zRingWorld <= zBuf[rowOff + px]) continue;

        let rDist = Math.sqrt(rSq);
        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;
        if (ringDisrupt > 0.02) {
          const ang = Math.atan2(sy, sx);
          const turb = noise3D(sx * 5.5, sy * 5.5, zRing * 5.5);
          if (turb < ringDisrupt * 0.52) continue;
          rDist += Math.sin(ang * 5.0 + rDist * 16.0) * 0.08 * ringDisrupt;
        }

        let ringCol, alpha;
        if (isIgnis) {
          // Glowing shattered volcanic rock & ember dust debris belt
          const chunk = Math.sin(rDist * 64 + Math.atan2(sy, sx) * 9) * 0.5 + 0.5;
          if (rDist > 1.78 && rDist < 1.85) continue;
          ringCol = chunk > 0.62 ? pal.ignisLavaHot : chunk > 0.30 ? pal.ignisRingBright : pal.ignisRingDark;
          alpha = chunk > 0.55 ? 0.85 : 0.48;
        } else if (isNyx) {
          // Sharp emerald-aqua faceted ice crystal ringlets
          const facet = Math.sin(rDist * 110 + Math.atan2(sy, sx) * 14) * 0.5 + 0.5;
          if (rDist > 1.72 && rDist < 1.80) continue;
          ringCol = facet > 0.45 ? pal.nyxRingBright : pal.nyxRingDark;
          alpha = 0.55 + facet * 0.35;
        } else if (isUranus) {
          // Thin sharp slate/cyan Uranian ringlets + bright Epsilon outer ring with fine sub-rings
          const microRing = Math.sin(rDist * 140) * 0.5 + 0.5;
          if (rDist > 1.88 && rDist < 1.97) {
            ringCol = pal.uraRingBright;
            alpha = 0.72 + microRing * 0.16;
          } else if ((rDist > 1.70 && rDist < 1.75) || (rDist > 1.56 && rDist < 1.60) || (rDist > 1.47 && rDist < 1.50) || (rDist > 1.38 && rDist < 1.41)) {
            ringCol = pal.uraRingDark;
            alpha = 0.42 + microRing * 0.12;
          } else {
            continue;
          }
        } else {
          const ripple = Math.sin(rDist * 92) * 0.5 + 0.5;
          if (rDist < 1.50) {
            ringCol = pal.satRingCrepe;
            alpha = 0.42 + ripple * 0.14;
          } else if (rDist < 1.93) {
            ringCol = ripple > 0.35 ? pal.satRingBright : pal.satRingMid;
            alpha = 0.90 + ripple * 0.08;
          } else if (rDist < 2.02) {
            continue;
          } else if (rDist < 2.32) {
            if (rDist > 2.222 && rDist < 2.246) {
              ringCol = pal.satRingCrepe;
              alpha = 0.18;
            } else {
              ringCol = ripple > 0.65 ? pal.satRingBright : pal.satRingMid;
              alpha = 0.76 + ripple * 0.1;
            }
          } else if (rDist > 2.35 && rDist < 2.38) {
            ringCol = pal.satRingBright;
            alpha = 0.58;
          } else {
            continue;
          }
        }

        if (alpha + bayer * 0.18 < 0.22) continue;

        let shadowMul = 1.0;
        if (settings.lighting) {
          const wy1 = sy * cosP + zRing * sinP;
          const wz1 = -sy * sinP + zRing * cosP;
          const wx = sx * cosVY + wz1 * sinVY;
          const wz = -sx * sinVY + wz1 * cosVY;
          const wy = wy1;

          const sunDot = wx * sunWx + wy * sunWy + wz * sunWz;
          if (sunDot < 0) {
            const perpSq = rSq - sunDot * sunDot;
            if (perpSq < 0.96) {
              shadowMul = 0.12;
            }
          }
          const tiltLight = clamp(Math.abs(sunWx * sinT + sunWy * cosT) * 0.55 + 0.68, 0.55, 1.0);
          const litQ = Math.round(clamp(tiltLight * shadowMul + bayer * 0.08, 0, 1) * bands) / bands;
          shadowMul = 0.08 + litQ * 0.92;
        }

        const rr = Math.round(pal.nightTint[0] + (ringCol[0] - pal.nightTint[0]) * shadowMul);
        const rg = Math.round(pal.nightTint[1] + (ringCol[1] - pal.nightTint[1]) * shadowMul);
        const rb = Math.round(pal.nightTint[2] + (ringCol[2] - pal.nightTint[2]) * shadowMul);

        const bg = u32[rowOff + px];
        const bgR = bg & 255;
        const bgG = (bg >>> 8) & 255;
        const bgB = (bg >>> 16) & 255;

        u32[rowOff + px] = packABGR(
          Math.round(bgR + (rr - bgR) * alpha),
          Math.round(bgG + (rg - bgG) * alpha),
          Math.round(bgB + (rb - bgB) * alpha)
        );
        if (alpha > 0.35) {
          zBuf[rowOff + px] = zRingWorld;
        }
      }
    }
  }

  drawGargantua(pal, settings, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, spinAngle, solarT, bhSurge = 0) {
    const { bw, bh, u32, zBuf } = this;
    const surge = clamp(bhSurge, 0, 1.5);
    const rBH = R * 0.36;
    const diskScale = clamp(settings.cloudWind, 0.25, 2.0);
    const rOuter = 2.40 + diskScale * 0.72 + surge * 0.22;
    const rInner = 1.24;
    const diskGain = (0.68 + diskScale * 0.26) * (1 + surge * 0.72);
    const halfH = 0.065 + surge * 0.014;
    const spinFlow = spinAngle * (2.2 + surge * 2.4) + solarT * (0.85 + surge * 1.4);

    const rnx = sinT * cosVY;
    const rnz1 = sinT * sinVY;
    const rny = cosT * cosP - rnz1 * sinP;
    const rnz = cosT * sinP + rnz1 * cosP;
    const nearEdgeOn = Math.abs(rnz) < 0.04;

    // Approaching -> receding equatorial axis on screen
    const eqLen = Math.hypot(rnx, rny);
    const ux = eqLen > 1e-4 ? rny / eqLen : 1;
    const uy = eqLen > 1e-4 ? -rnx / eqLen : 0;

    const outerPx = Math.ceil(rBH * (rOuter + 0.15));
    const minX = Math.max(0, Math.floor(cx - outerPx));
    const maxX = Math.min(bw - 1, Math.ceil(cx + outerPx));
    const minY = Math.max(0, Math.floor(cy - outerPx));
    const maxY = Math.min(bh - 1, Math.ceil(cy + outerPx));
    const [sr, sg, sb] = pal.spaceBg;

    const evalDiskColor = (e, ditherOff) => {
      const ed = clamp(e + ditherOff, 0, 1.45);
      if (ed <= 0.08) return null;
      if (ed > 0.94) return [pal.bhCore, clamp(ed, 0.25, 1.0)];
      if (ed > 0.60) return [mixRgb(pal.bhBright, pal.bhCore, (ed - 0.60) / 0.34), clamp(ed * 1.08, 0.25, 1.0)];
      if (ed > 0.28) return [mixRgb(pal.bhOrange, pal.bhBright, (ed - 0.28) / 0.32), clamp(ed * 1.22, 0.20, 0.98)];
      return [mixRgb(pal.bhRim, pal.bhOrange, ed / 0.28), clamp(ed * 2.4, 0.14, 0.94)];
    };

    for (let py = minY; py <= maxY; py++) {
      const sy = -(py + 0.5 - cy) / rBH;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const sx = (px + 0.5 - cx) / rBH;
        const rSphereSq = sx * sx + sy * sy;
        const rSphere = Math.sqrt(rSphereSq);
        if (rSphere > rOuter + 0.12) continue;

        const bayer = settings.dither ? (BAYER_4X4[py4 + (px & 3)] / 16 - 0.5) * 0.09 : 0;
        const planeProj = rnx * sx + rny * sy;
        const uProj = sx * ux + sy * uy;

        // Volumetric thin disk slab intersection along camera ray (0, 0, -1)
        let zMid = 0;
        let hasDiskHit = false;
        if (nearEdgeOn) {
          if (Math.abs(planeProj) <= halfH * 1.35 && Math.abs(uProj) <= rOuter) {
            hasDiskHit = true;
            zMid = Math.sqrt(Math.max(0, 2.3 - rSphereSq));
          }
        } else {
          zMid = -planeProj / rnz;
          hasDiskHit = true;
        }

        const dDisk = Math.sqrt(rSphereSq + zMid * zMid);
        const doppler = clamp(0.88 - (uProj / Math.max(1.15, rSphere)) * 0.46 - uProj * 0.05, 0.34, 1.36);

        // Foreground disk passing cleanly in front of event horizon shadow (zMid > 0)
        const zShadowFront = rSphere <= 1.0 ? Math.sqrt(Math.max(0, 1.0 - rSphereSq)) : -99;
        const isFrontDisk = hasDiskHit && (nearEdgeOn || (zMid > 0 && zMid > zShadowFront * 0.72)) && dDisk >= rInner && dDisk <= rOuter;

        if (isFrontDisk) {
          const wy1 = sy * cosP + zMid * sinP;
          const wz1 = -sy * sinP + zMid * cosP;
          const wx = sx * cosVY + wz1 * sinVY;
          const wz = -sx * sinVY + wz1 * cosVY;
          const az = Math.atan2(wx * cosT - wy1 * sinT, wz);

          const lane = Math.sin(dDisk * 19.0 - spinFlow * 0.9 + Math.sin(az * 2 - spinFlow * 1.4) * 0.8) * 0.5 + 0.5;
          const spiral = noise3D(dDisk * 2.8 - solarT * 1.1, Math.cos(az * 2 - spinFlow * 1.6) * 1.4, Math.sin(az * 2 - spinFlow * 1.6) * 1.4);
          const radFade = clamp(1 - (dDisk - rInner) / (rOuter - rInner), 0, 1);
          const iscoGlow = Math.exp(-Math.pow((dDisk - (rInner + 0.06)) * 4.8, 2)) * 0.52;
          const energy = (Math.pow(radFade, 0.68) * (0.64 + lane * 0.24 + (spiral - 0.5) * 0.26) + iscoGlow) * doppler * diskGain;

          if (rSphere > 1.0 || energy > 0.16) {
            const res = evalDiskColor(energy, bayer);
            if (res) {
              const [col, alpha] = res;
              const bgCol = rSphere <= 1.0 ? pal.bhShadow : [sr, sg, sb];
              let rr = Math.round(bgCol[0] + (col[0] - bgCol[0]) * alpha);
              let rg = Math.round(bgCol[1] + (col[1] - bgCol[1]) * alpha);
              let rb = Math.round(bgCol[2] + (col[2] - bgCol[2]) * alpha);
              if (settings.grid && (Math.abs(dDisk % 0.6 - 0.3) < 0.025 || Math.abs(Math.sin(az * 6)) < 0.04)) {
                rr = Math.round(rr + (pal.gridColor[0] - rr) * 0.45);
                rg = Math.round(rg + (pal.gridColor[1] - rg) * 0.45);
                rb = Math.round(rb + (pal.gridColor[2] - rb) * 0.45);
              }
              u32[rowOff + px] = packABGR(rr, rg, rb);
              zBuf[rowOff + px] = 0.5 + clamp(zMid * 0.1, -0.35, 0.35);
              continue;
            }
          }
        }

        // Pitch-black Event Horizon shadow + razor-thin blazing photon sphere ring at r = 0.96..1.01
        if (rSphere <= 1.01) {
          if (rSphere > 0.955 - surge * 0.015) {
            const ringHot = clamp(0.76 + doppler * 0.42 + surge * 0.55 + bayer, 0, 1.45);
            const col = (surge > 0.35 && ringHot > 1.08)
              ? [210, 246, 255]
              : ringHot > 0.95 ? pal.bhCore : pal.bhBright;
            u32[rowOff + px] = packABGR(col[0], col[1], col[2]);
          } else {
            u32[rowOff + px] = packABGR(pal.bhShadow[0], pal.bhShadow[1], pal.bhShadow[2]);
          }
          zBuf[rowOff + px] = 0.42;
          continue;
        }

        // Seamless Gravitationally-Lensed Einstein Halo (bending far disk smoothly above & below shadow)
        const sinTheta = clamp(Math.abs(planeProj) / Math.max(rSphere, 1e-4), 0, 1);
        const haloOuter = 1.08 + (0.58 + diskScale * 0.14) * Math.pow(sinTheta, 0.72);
        let energy = 0;

        if (rSphere > 1.01 && rSphere <= haloOuter) {
          const tHalo = (rSphere - 1.01) / (haloOuter - 1.01);
          const vR = 1.24 + tHalo * (rOuter - 1.24);
          const hLane = Math.sin(vR * 19.0 - spinFlow * 0.9) * 0.5 + 0.5;
          const hNoise = noise3D(vR * 2.8 - solarT, sx * 1.6, sy * 1.6);
          const polarBoost = 0.45 + 0.55 * sinTheta;
          const photonPeak = Math.exp(-tHalo * 4.8) * 0.52;
          const arcE = Math.pow(clamp(1 - tHalo, 0, 1), 0.65) * (0.58 + hLane * 0.24 + (hNoise - 0.5) * 0.20);
          energy = Math.max(energy, (arcE * polarBoost + photonPeak) * doppler * diskGain);
        }

        // Primary Rear Accretion Disk Wings behind black hole
        if (!nearEdgeOn && zMid <= 0 && dDisk >= rInner && dDisk <= rOuter) {
          const wy1 = sy * cosP + zMid * sinP;
          const wz1 = -sy * sinP + zMid * cosP;
          const wx = sx * cosVY + wz1 * sinVY;
          const wz = -sx * sinVY + wz1 * cosVY;
          const az = Math.atan2(wx * cosT - wy1 * sinT, wz);
          const radFade = clamp(1 - (dDisk - rInner) / (rOuter - rInner), 0, 1);
          const lane = Math.sin(dDisk * 19.0 - spinFlow * 0.9 + Math.sin(az * 2 - spinFlow * 1.4) * 0.8) * 0.5 + 0.5;
          const swirl = noise3D(dDisk * 2.8 - solarT * 1.1, sx * 1.5, zMid * 1.5);
          energy = Math.max(energy, Math.pow(radFade, 0.68) * (0.60 + lane * 0.24 + (swirl - 0.5) * 0.22) * doppler * diskGain);
        }

        const res = evalDiskColor(energy, bayer);
        if (res) {
          const [col, alpha] = res;
          u32[rowOff + px] = packABGR(
            Math.round(sr + (col[0] - sr) * alpha),
            Math.round(sg + (col[1] - sg) * alpha),
            Math.round(sb + (col[2] - sb) * alpha)
          );
          zBuf[rowOff + px] = 0.0;
        }
      }
    }
  }

  ensureCustomPosBuf() {
    const need = this.bw * this.bh * 3;
    if (!this.customPosBuf || this.customPosBuf.length !== need) {
      this.customPosBuf = new Float32Array(need);
    }
    return this.customPosBuf;
  }

  drawCooperStation(pal, settings, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, spinAngle, sunWx, sunWy, sunWz) {
    const { bw, bh, u32, zBuf } = this;
    const cp = this.ensureCustomPosBuf();
    const outerPx = Math.ceil(R * 1.25);
    const minX = Math.max(0, Math.floor(cx - outerPx));
    const maxX = Math.min(bw - 1, Math.ceil(cx + outerPx));
    const minY = Math.max(0, Math.floor(cy - outerPx));
    const maxY = Math.min(bh - 1, Math.ceil(cy + outerPx));
    const bands = Math.max(2, settings.shadingBands);

    // Helper: transform View vector (vx, vy, vz) -> Planet-Local Station coords
    const toLocal = (vx, vy, vz) => {
      const wy1 = vy * cosP + vz * sinP;
      const wz1 = -vy * sinP + vz * cosP;
      const wx = vx * cosVY + wz1 * sinVY;
      const wz = -vx * sinVY + wz1 * cosVY;
      return [wx * cosT - wy1 * sinT, wx * sinT + wy1 * cosT, wz];
    };

    const [dirX, dirY, dirZ] = toLocal(0, 0, -1);
    const [sunLx, sunLy, sunLz] = [sunWx * cosT - sunWy * sinT, sunWx * sinT + sunWy * cosT, sunWz];
    const cylR = 0.36;
    const halfLen = 0.88;
    const hubLen = 1.06;
    const barrelSpin = spinAngle * 2.2;

    for (let py = minY; py <= maxY; py++) {
      const sy = -(py + 0.5 - cy) / R;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const sx = (px + 0.5 - cx) / R;
        const [ox, oy, oz] = toLocal(sx, sy, 2.5);
        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;

        let bestT = 999;
        let hitKind = 0; // 1=barrel, 2=cap, 3=hub, 4=solar
        let hx = 0, hy = 0, hz = 0;
        let nx = 0, ny = 0, nz = 0;

        // 1. Main Habitat Cylinder Barrel (radius 0.36 along local X)
        const a = dirY * dirY + dirZ * dirZ;
        const b = 2 * (oy * dirY + oz * dirZ);
        const c = oy * oy + oz * oz - cylR * cylR;
        const disc = b * b - 4 * a * c;
        if (disc >= 0 && a > 1e-6) {
          const sq = Math.sqrt(disc);
          const t1 = (-b - sq) / (2 * a);
          if (t1 > 0.1 && t1 < bestT) {
            const x1 = ox + t1 * dirX;
            if (Math.abs(x1) <= halfLen) {
              bestT = t1;
              hitKind = 1;
              hx = x1; hy = oy + t1 * dirY; hz = oz + t1 * dirZ;
              nx = 0; ny = hy / cylR; nz = hz / cylR;
            }
          }
        }

        // 2. Endcaps (x = +/- halfLen)
        if (Math.abs(dirX) > 1e-5) {
          for (const side of [-1, 1]) {
            const tCap = (side * halfLen - ox) / dirX;
            if (tCap > 0.1 && tCap < bestT) {
              const yc = oy + tCap * dirY;
              const zc = oz + tCap * dirZ;
              if (yc * yc + zc * zc <= cylR * cylR) {
                bestT = tCap;
                hitKind = 2;
                hx = side * halfLen; hy = yc; hz = zc;
                nx = side; ny = 0; nz = 0;
              }
            }
          }
        }

        // 3. Central Docking Hub Spire (radius 0.085, x in [-hubLen, +hubLen])
        const cHub = oy * oy + oz * oz - 0.085 * 0.085;
        const dHub = b * b - 4 * a * cHub;
        if (dHub >= 0 && a > 1e-6) {
          const tH = (-b - Math.sqrt(dHub)) / (2 * a);
          if (tH > 0.1 && tH < bestT) {
            const xH = ox + tH * dirX;
            if (Math.abs(xH) <= hubLen) {
              bestT = tH;
              hitKind = 3;
              hx = xH; hy = oy + tH * dirY; hz = oz + tH * dirZ;
              nx = 0; ny = hy / 0.085; nz = hz / 0.085;
            }
          }
        }

        // 4. Exterior Solar Radiator Wings (y = 0 plane extending radially 0.36..0.72)
        if (Math.abs(dirY) > 1e-5) {
          const tSol = -oy / dirY;
          if (tSol > 0.1 && tSol < bestT) {
            const xs = ox + tSol * dirX;
            const zs = oz + tSol * dirZ;
            if (Math.abs(xs) < 0.72 && Math.abs(zs) > 0.37 && Math.abs(zs) < 0.72 && Math.abs(xs) > 0.08) {
              bestT = tSol;
              hitKind = 4;
              hx = xs; hy = 0; hz = zs;
              nx = 0; ny = oy > 0 ? 1 : -1; nz = 0;
            }
          }
        }

        if (!hitKind) continue;

        let base = pal.cooperMetal;
        let emissive = false;
        if (hitKind === 1) {
          const phi = Math.atan2(hy, hz) + barrelSpin;
          const rib = Math.abs(Math.sin(hx * 11.0)) > 0.90 || Math.abs(hx) > 0.80;
          const windowBay = Math.sin(phi * 3.0) > 0.18 && !rib;
          if (windowBay) {
            // Curved interior green countryside, winding blue river & tiny city lights visible through glass panels!
            const terrain = noise3D(hx * 4.5, Math.cos(phi) * 3.2, Math.sin(phi) * 3.2);
            const river = Math.abs(hx + Math.sin(phi * 2.0) * 0.25) < 0.12;
            const town = terrain > 0.68 && (Math.abs(Math.round(hx * 28 + phi * 12)) % 3 === 0);
            base = town ? pal.cooperCity : river ? pal.cooperSolar : pal.cooperLand;
            emissive = true;
          } else {
            base = rib ? pal.cooperLight : pal.cooperMetal;
          }
        } else if (hitKind === 2) {
          const radCap = Math.hypot(hy, hz) / cylR;
          base = radCap < 0.30 ? pal.cooperCity : radCap > 0.88 ? pal.cooperLight : pal.cooperDark;
          if (radCap < 0.24) emissive = true;
        } else if (hitKind === 3) {
          base = pal.cooperLight;
        } else if (hitKind === 4) {
          const panelGrid = (Math.abs(Math.sin(hx * 24)) < 0.15) || (Math.abs(Math.sin(hz * 24)) < 0.15);
          base = panelGrid ? pal.cooperDark : pal.cooperSolar;
        }

        let r = base[0];
        let g = base[1];
        let bl = base[2];
        if (settings.lighting && !emissive) {
          const ndotl = nx * sunLx + ny * sunLy + nz * sunLz;
          const litRaw = clamp((ndotl + 0.14) * 1.12 + (settings.dither ? bayer * 0.18 : 0), 0, 1);
          const litQ = Math.round(litRaw * bands) / bands;
          const sLit = 0.08 + litQ * 0.92;
          r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
          g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
          bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
        }

        u32[rowOff + px] = packABGR(r, g, bl);
        zBuf[rowOff + px] = 2.5 - bestT;
        const p3 = (rowOff + px) * 3;
        cp[p3] = hx; cp[p3 + 1] = hy; cp[p3 + 2] = hz;
      }
    }
  }

  drawDysonSwarm(pal, settings, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, spinAngle, solarT) {
    const { bw, bh, u32, zBuf } = this;
    const rings = [
      { inclX: 0.42, inclZ: 0.25, speed: 0.8, rad: 1.50, count: 10 },
      { inclX: -0.58, inclZ: 0.68, speed: -0.65, rad: 1.66, count: 12 },
      { inclX: 0.96, inclZ: -0.44, speed: 0.52, rad: 1.82, count: 10 },
    ];
    const plotPx = (x, y, z, col) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || ix >= bw || iy < 0 || iy >= bh) return;
      const idx = iy * bw + ix;
      if (z <= zBuf[idx]) return;
      u32[idx] = col;
      zBuf[idx] = z;
    };
    const beamPacked = packABGR(pal.dysonBeam[0], pal.dysonBeam[1], pal.dysonBeam[2]);
    const goldPacked = packABGR(pal.dysonGold[0], pal.dysonGold[1], pal.dysonGold[2]);
    const panelPacked = packABGR(pal.dysonPanel[0], pal.dysonPanel[1], pal.dysonPanel[2]);

    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const rg = rings[rIdx];
      const ci = Math.cos(rg.inclX), si = Math.sin(rg.inclX);
      const cz = Math.cos(rg.inclZ), sz = Math.sin(rg.inclZ);

      // Thin orbital guide + energy tether arc
      const steps = 110;
      for (let s = 0; s < steps; s++) {
        const a = (s / steps) * Math.PI * 2;
        const x0 = Math.cos(a) * rg.rad;
        const z0 = Math.sin(a) * rg.rad;
        const y1 = -z0 * si;
        const z1 = z0 * ci;
        const x2 = x0 * cz - y1 * sz;
        const y2 = x0 * sz + y1 * cz;
        const vx = x2 * cosVY - z1 * sinVY;
        const vz1 = x2 * sinVY + z1 * cosVY;
        const vy = y2 * cosP - vz1 * sinP;
        const vz = y2 * sinP + vz1 * cosP;
        if ((s & 1) === 0 || Math.sin(a * 6 - solarT * 4) > 0.72) {
          plotPx(cx + vx * R, cy - vy * R, vz, Math.sin(a * 6 - solarT * 4) > 0.72 ? beamPacked : panelPacked);
        }
      }

      // Collector diamond plates orbiting around star
      for (let k = 0; k < rg.count; k++) {
        const a = (k / rg.count) * Math.PI * 2 + spinAngle * rg.speed + rIdx * 0.7;
        const x0 = Math.cos(a) * rg.rad;
        const z0 = Math.sin(a) * rg.rad;
        const y1 = -z0 * si;
        const z1 = z0 * ci;
        const x2 = x0 * cz - y1 * sz;
        const y2 = x0 * sz + y1 * cz;
        const vx = x2 * cosVY - z1 * sinVY;
        const vz1 = x2 * sinVY + z1 * cosVY;
        const vy = y2 * cosP - vz1 * sinP;
        const vz = y2 * sinP + vz1 * cosP;
        const sx = cx + vx * R;
        const sy = cy - vy * R;
        const plateR = Math.max(2, Math.round(R * 0.055));
        for (let dy = -plateR; dy <= plateR; dy++) {
          for (let dx = -plateR; dx <= plateR; dx++) {
            if (Math.abs(dx) + Math.abs(dy) > plateR) continue;
            const c = (dx === 0 && dy === 0) ? beamPacked : (Math.abs(dx) + Math.abs(dy) === plateR ? goldPacked : panelPacked);
            plotPx(sx + dx, sy + dy, vz + 0.05, c);
          }
        }
      }
    }
  }

  drawRingworld(pal, settings, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, spinAngle, solarT) {
    const { bw, bh, u32, zBuf } = this;
    const cp = this.ensureCustomPosBuf();
    const cosS = Math.cos(spinAngle * 0.7), sinS = Math.sin(spinAngle * 0.7);
    const rOuter = 1.18;
    const rInner = 1.05;
    const halfW = 0.24;
    const sunR = 0.14;
    const boundPx = Math.ceil(R * 1.28);
    const minX = Math.max(0, Math.floor(cx - boundPx));
    const maxX = Math.min(bw - 1, Math.ceil(cx + boundPx));
    const minY = Math.max(0, Math.floor(cy - boundPx));
    const maxY = Math.min(bh - 1, Math.ceil(cy + boundPx));

    const toLocal = (vx, vy, vz) => {
      const wy1 = vy * cosP + vz * sinP;
      const wz1 = -vy * sinP + vz * cosP;
      const wx = vx * cosVY + wz1 * sinVY;
      const wz = -vx * sinVY + wz1 * cosVY;
      const lx0 = wx * cosT - wy1 * sinT;
      const ly0 = wx * sinT + wy1 * cosT;
      return [lx0 * cosS + wz * sinS, ly0, -lx0 * sinS + wz * cosS];
    };
    const ro = toLocal(0, 0, 4.5);
    const [ox, oy, oz] = ro;
    const bands = Math.max(2, settings.shadingBands);

    for (let py = minY; py <= maxY; py++) {
      const sy = -(py + 0.5 - cy) / R;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const sx = (px + 0.5 - cx) / R;
        const [rx, ry, rz] = toLocal(sx, sy, 0);
        const dx = rx - ox, dy = ry - oy, dz = rz - oz;
        const dLen = Math.hypot(dx, dy, dz) || 1;
        const rdx = dx / dLen, rdy = dy / dLen, rdz = dz / dLen;
        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;

        let bestT = 1e9;
        let hitType = 0; // 1=outer steel, 2=inner habitat, 3=rim cap, 4=center sun
        let hx = 0, hy = 0, hz = 0, nx = 0, ny = 0, nz = 0;

        // Mini star at origin
        const bSun = ox * rdx + oy * rdy + oz * rdz;
        const cSun = ox * ox + oy * oy + oz * oz - sunR * sunR;
        const discS = bSun * bSun - cSun;
        if (discS >= 0) {
          const ts = -bSun - Math.sqrt(discS);
          if (ts > 0 && ts < bestT) {
            bestT = ts; hitType = 4;
            hx = ox + rdx * ts; hy = oy + rdy * ts; hz = oz + rdz * ts;
          }
        }

        // Hollow Cylinder intersection: x^2 + z^2 = R^2, |y| <= halfW
        const aXZ = rdx * rdx + rdz * rdz;
        if (aXZ > 1e-6) {
          const bXZ = ox * rdx + oz * rdz;
          // Outer & inner cylinders
          for (const [rad, isInner] of [[rOuter, false], [rInner, true]]) {
            const disc = bXZ * bXZ - aXZ * (ox * ox + oz * oz - rad * rad);
            if (disc < 0) continue;
            const sq = Math.sqrt(disc);
            const t1 = (-bXZ - sq) / aXZ;
            const t2 = (-bXZ + sq) / aXZ;
            for (const tc of [t1, t2]) {
              if (tc <= 0 || tc >= bestT) continue;
              const cyHit = oy + rdy * tc;
              if (Math.abs(cyHit) > halfW) continue;
              const cxHit = ox + rdx * tc;
              const czHit = oz + rdz * tc;
              const sgn = isInner ? -1 : 1;
              const nDot = (cxHit * rdx + czHit * rdz) * sgn;
              if (nDot < 0) {
                bestT = tc;
                hitType = isInner ? 2 : 1;
                hx = cxHit; hy = cyHit; hz = czHit;
                nx = (cxHit / rad) * sgn; ny = 0; nz = (czHit / rad) * sgn;
              }
            }
          }
        }

        // Top & bottom annulus caps (|y| = halfW)
        if (Math.abs(rdy) > 1e-5) {
          for (const capY of [halfW, -halfW]) {
            const tc = (capY - oy) / rdy;
            if (tc <= 0 || tc >= bestT) continue;
            const cxHit = ox + rdx * tc;
            const czHit = oz + rdz * tc;
            const rHit = Math.hypot(cxHit, czHit);
            if (rHit >= rInner && rHit <= rOuter) {
              bestT = tc; hitType = 3;
              hx = cxHit; hy = capY; hz = czHit;
              nx = 0; ny = capY > 0 ? 1 : -1; nz = 0;
            }
          }
        }

        if (hitType === 0) continue;
        let base;
        let emissive = false;
        if (hitType === 4) {
          base = pal.sunCore;
          emissive = true;
        } else if (hitType === 1 || hitType === 3) {
          const phi = Math.atan2(hx, hz);
          const truss = Math.abs(Math.sin(phi * 18)) < 0.14 || Math.abs(hy) > halfW * 0.86;
          base = truss ? pal.ringDark : pal.ringSteel;
        } else {
          // Habitable inside band: oceans, green continents, white clouds
          const phi = Math.atan2(hx, hz);
          const nLand = fbmCloud3D(Math.cos(phi) * 2.4 + 3.2, hy * 6.0, Math.sin(phi) * 2.4 + 7.1, 2);
          const nCloud = fbmCloud3D(Math.cos(phi + solarT * 0.1) * 3.1, hy * 7.2, Math.sin(phi + solarT * 0.1) * 3.1, 1);
          const edgeWall = Math.abs(hy) > halfW * 0.82;
          if (edgeWall) base = pal.ringSteel;
          else if (settings.clouds && nCloud > 0.62) base = pal.cloudLight;
          else base = nLand > 0.50 ? pal.ringLand : pal.ringOcean;
        }

        let r = base[0], g = base[1], bl = base[2];
        if (!emissive && settings.lighting) {
          const litRaw = hitType === 2
            ? 0.88 + bayer * 0.12
            : clamp((-(nx * hx + ny * hy + nz * hz) / Math.hypot(hx, hy, hz) * 0.6 + 0.55) + (settings.dither ? bayer * 0.18 : 0), 0, 1);
          const litQ = Math.round(litRaw * bands) / bands;
          const sLit = 0.14 + litQ * 0.86;
          r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
          g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
          bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
        }
        u32[rowOff + px] = packABGR(r, g, bl);
        zBuf[rowOff + px] = 4.5 - bestT;
        const p3 = (rowOff + px) * 3;
        cp[p3] = hx; cp[p3 + 1] = hy; cp[p3 + 2] = hz;
      }
    }
  }

  drawStarworld(pal, settings, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, spinAngle, sunWx, sunWy, sunWz) {
    const { bw, bh, u32, zBuf, earthMap } = this;
    const cp = this.ensureCustomPosBuf();
    const cosS = Math.cos(spinAngle * 0.8), sinS = Math.sin(spinAngle * 0.8);
    const boundPx = Math.ceil(R * 1.18);
    const minX = Math.max(0, Math.floor(cx - boundPx));
    const maxX = Math.min(bw - 1, Math.ceil(cx + boundPx));
    const minY = Math.max(0, Math.floor(cy - boundPx));
    const maxY = Math.min(bh - 1, Math.ceil(cy + boundPx));

    const toLocal = (vx, vy, vz) => {
      const wy1 = vy * cosP + vz * sinP;
      const wz1 = -vy * sinP + vz * cosP;
      const wx = vx * cosVY + wz1 * sinVY;
      const wz = -vx * sinVY + wz1 * cosVY;
      const lx0 = wx * cosT - wy1 * sinT;
      const ly0 = wx * sinT + wy1 * cosT;
      return [lx0 * cosS + wz * sinS, ly0, -lx0 * sinS + wz * cosS];
    };
    const [ox, oy, oz] = toLocal(0, 0, 4.5);
    const [slx, sly, slz] = toLocal(sunWx, sunWy, sunWz);
    const bands = Math.max(2, settings.shadingBands);
    const starEdge = (x, y) => {
      const a = Math.atan2(y, x);
      // Razor-sharp crisp 8-pointed Solar Smash star silhouette
      const sector = ((a * 8) / Math.PI + 32) % 2;
      const tri = 1 - Math.abs(sector - 1);
      return 0.48 + 0.54 * Math.pow(tri, 1.08);
    };
    const sdfStar = (x, y, z) => {
      const rXY = Math.hypot(x, y);
      const maxR = starEdge(x, y);
      const dXY = (rXY - maxR) * 0.72;
      const dZ = Math.abs(z) - 0.18;
      return Math.min(Math.max(dXY, dZ), 0) + Math.hypot(Math.max(dXY, 0), Math.max(dZ, 0));
    };

    for (let py = minY; py <= maxY; py++) {
      const sy = -(py + 0.5 - cy) / R;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const sx = (px + 0.5 - cx) / R;
        const [rx, ry, rz] = toLocal(sx, sy, 0);
        const dx = rx - ox, dy = ry - oy, dz = rz - oz;
        const dLen = Math.hypot(dx, dy, dz) || 1;
        const rdx = dx / dLen, rdy = dy / dLen, rdz = dz / dLen;

        // Sphere bound R=1.10
        const b = ox * rdx + oy * rdy + oz * rdz;
        const c = ox * ox + oy * oy + oz * oz - 1.21;
        const disc = b * b - c;
        if (disc < 0) continue;
        const tNear = Math.max(0.1, -b - Math.sqrt(disc));
        const tFar = -b + Math.sqrt(disc);

        let t = tNear;
        let hit = false;
        for (let it = 0; it < 20; it++) {
          const d = sdfStar(ox + rdx * t, oy + rdy * t, oz + rdz * t);
          if (d < 0.008) { hit = true; break; }
          t += Math.max(0.015, d * 0.85);
          if (t > tFar) break;
        }
        if (!hit) continue;

        const hx = ox + rdx * t, hy = oy + rdy * t, hz = oz + rdz * t;
        const eps = 0.015;
        let nx = sdfStar(hx + eps, hy, hz) - sdfStar(hx - eps, hy, hz);
        let ny = sdfStar(hx, hy + eps, hz) - sdfStar(hx, hy - eps, hz);
        let nz = sdfStar(hx, hy, hz + eps) - sdfStar(hx, hy, hz - eps);
        const nl = Math.hypot(nx, ny, nz) || 1;
        nx /= nl; ny /= nl; nz /= nl;

        const rXY = Math.hypot(hx, hy);
        const maxREdge = starEdge(hx, hy);
        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;
        let base;
        let emissive = false;
        if (rXY < 0.16 && Math.abs(hz) > 0.14) {
          base = pal.machCircuit;
          emissive = true;
        } else if (rXY > maxREdge - 0.06 || Math.abs(hz) < 0.13) {
          base = pal.ringSteel;
        } else {
          // Sample terrestrial continents on front & back faces of the star
          const tx = Math.floor(((hx * 0.45 + 0.5) * MAP_W) % MAP_W);
          const ty = clamp(Math.floor((0.5 - hy * 0.45) * MAP_H), 0, MAP_H - 1);
          const ti = ty * MAP_W + ((tx + MAP_W) % MAP_W);
          base = earthMap.land[ti] ? (earthMap.elev[ti] > 0.65 ? pal.mountain : pal.grass) : pal.deepOcean;
        }

        let r = base[0], g = base[1], bl = base[2];
        if (!emissive && settings.lighting) {
          const ndotl = nx * slx + ny * sly + nz * slz;
          const litQ = Math.round(clamp((ndotl + 0.14) * 1.12 + (settings.dither ? bayer * 0.16 : 0), 0, 1) * bands) / bands;
          const sLit = 0.10 + litQ * 0.90;
          r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
          g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
          bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
        }
        u32[rowOff + px] = packABGR(r, g, bl);
        zBuf[rowOff + px] = 4.5 - t;
        const p3 = (rowOff + px) * 3;
        cp[p3] = hx; cp[p3 + 1] = hy; cp[p3 + 2] = hz;
      }
    }
  }

  drawCubeWorld(pal, settings, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, spinAngle, sunWx, sunWy, sunWz) {
    const { bw, bh, u32, zBuf, earthMap } = this;
    const cp = this.ensureCustomPosBuf();
    const { land, elev, biome, city } = earthMap;
    const cosS = Math.cos(spinAngle), sinS = Math.sin(spinAngle);
    const halfBox = 0.68;
    const boundPx = Math.ceil(R * 1.25);
    const minX = Math.max(0, Math.floor(cx - boundPx));
    const maxX = Math.min(bw - 1, Math.ceil(cx + boundPx));
    const minY = Math.max(0, Math.floor(cy - boundPx));
    const maxY = Math.min(bh - 1, Math.ceil(cy + boundPx));

    const toLocal = (vx, vy, vz) => {
      const wy1 = vy * cosP + vz * sinP;
      const wz1 = -vy * sinP + vz * cosP;
      const wx = vx * cosVY + wz1 * sinVY;
      const wz = -vx * sinVY + wz1 * cosVY;
      const lx0 = wx * cosT - wy1 * sinT;
      const ly0 = wx * sinT + wy1 * cosT;
      return [lx0 * cosS + wz * sinS, ly0, -lx0 * sinS + wz * cosS];
    };
    const [ox, oy, oz] = toLocal(0, 0, 4.5);
    const [slx, sly, slz] = toLocal(sunWx, sunWy, sunWz);
    const bands = Math.max(2, settings.shadingBands);
    const seaShift = settings.seaLevel * 0.015;
    const cloudThreshold = 0.84 - (settings.cloudCover / 100) * 0.54;

    for (let py = minY; py <= maxY; py++) {
      const sy = -(py + 0.5 - cy) / R;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const sx = (px + 0.5 - cx) / R;
        const [rx, ry, rz] = toLocal(sx, sy, 0);
        const dx = rx - ox, dy = ry - oy, dz = rz - oz;
        const invX = Math.abs(dx) > 1e-6 ? 1 / dx : 1e6;
        const invY = Math.abs(dy) > 1e-6 ? 1 / dy : 1e6;
        const invZ = Math.abs(dz) > 1e-6 ? 1 / dz : 1e6;

        const tx1 = (-halfBox - ox) * invX, tx2 = (halfBox - ox) * invX;
        const ty1 = (-halfBox - oy) * invY, ty2 = (halfBox - oy) * invY;
        const tz1 = (-halfBox - oz) * invZ, tz2 = (halfBox - oz) * invZ;
        const tNear = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2), Math.min(tz1, tz2));
        const tFar = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2), Math.max(tz1, tz2));
        if (tNear > tFar || tFar < 0) continue;

        const hx = ox + dx * tNear, hy = oy + dy * tNear, hz = oz + dz * tNear;
        const ax = Math.abs(hx), ay = Math.abs(hy), az = Math.abs(hz);
        let nx = 0, ny = 0, nz = 0;
        if (ax >= ay && ax >= az) nx = hx > 0 ? 1 : -1;
        else if (ay >= az) ny = hy > 0 ? 1 : -1;
        else nz = hz > 0 ? 1 : -1;

        const rSphere = Math.hypot(hx, hy, hz) || 1;
        const ux = hx / rSphere, uy = hy / rSphere, uz = hz / rSphere;
        const latRad = Math.asin(clamp(uy, -1, 1));
        const lonRad = Math.atan2(ux, uz);
        const texX = ((Math.floor((lonRad / (Math.PI * 2) + 0.5) * MAP_W) % MAP_W) + MAP_W) % MAP_W;
        const texY = clamp(Math.floor((0.5 - latRad / Math.PI) * MAP_H), 0, MAP_H - 1);
        const texIdx = texY * MAP_W + texX;

        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;
        let base = this.getBiomeColor(biome[texIdx], pal, elev[texIdx], seaShift);
        let [r, g, bl] = base;

        if (settings.clouds && settings.cloudCover > 0) {
          const cRaw = fbmCloud3D(ux * 3.1, uy * 3.1, uz * 3.1, 2);
          if (cRaw > cloudThreshold) {
            const cBase = cRaw > cloudThreshold + 0.16 ? pal.cloudLight : pal.cloudDark;
            r = cBase[0]; g = cBase[1]; bl = cBase[2];
          }
        }
        if (settings.grid) {
          const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latRad * 57.2958, pal.gridColor, 0.52, 0.28);
          if (gRgb) [r, g, bl] = gRgb;
        }
        if (settings.lighting) {
          const ndotl = nx * slx + ny * sly + nz * slz;
          const litQ = Math.round(clamp((ndotl + 0.14) * 1.12 + (settings.dither ? bayer * 0.14 : 0), 0, 1) * bands) / bands;
          const sLit = 0.08 + litQ * 0.92;
          r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
          g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
          bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
          if (settings.cityLights && ndotl < 0.04 && land[texIdx] && city[texIdx] > 0.18) {
            const glow = clamp((-ndotl + 0.04) * 4.5 * city[texIdx], 0, 1);
            r = Math.round(r + (pal.cityLight[0] - r) * glow);
            g = Math.round(g + (pal.cityLight[1] - g) * glow);
            bl = Math.round(bl + (pal.cityLight[2] - bl) * glow);
          }
        }
        u32[rowOff + px] = packABGR(r, g, bl);
        zBuf[rowOff + px] = 4.5 - tNear;
        const p3 = (rowOff + px) * 3;
        cp[p3] = hx; cp[p3 + 1] = hy; cp[p3 + 2] = hz;
      }
    }
  }

  drawTorusWorld(pal, settings, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, spinAngle, sunWx, sunWy, sunWz) {
    const { bw, bh, u32, zBuf, earthMap } = this;
    const cp = this.ensureCustomPosBuf();
    const { elev, biome } = earthMap;
    const cosS = Math.cos(spinAngle), sinS = Math.sin(spinAngle);
    const rMaj = 0.72, rMin = 0.34;
    const boundPx = Math.ceil(R * 1.15);
    const minX = Math.max(0, Math.floor(cx - boundPx));
    const maxX = Math.min(bw - 1, Math.ceil(cx + boundPx));
    const minY = Math.max(0, Math.floor(cy - boundPx));
    const maxY = Math.min(bh - 1, Math.ceil(cy + boundPx));

    const toLocal = (vx, vy, vz) => {
      const wy1 = vy * cosP + vz * sinP;
      const wz1 = -vy * sinP + vz * cosP;
      const wx = vx * cosVY + wz1 * sinVY;
      const wz = -vx * sinVY + wz1 * cosVY;
      const lx0 = wx * cosT - wy1 * sinT;
      const ly0 = wx * sinT + wy1 * cosT;
      return [lx0 * cosS + wz * sinS, ly0, -lx0 * sinS + wz * cosS];
    };
    const [ox, oy, oz] = toLocal(0, 0, 4.5);
    const [slx, sly, slz] = toLocal(sunWx, sunWy, sunWz);
    const bands = Math.max(2, settings.shadingBands);
    const seaShift = settings.seaLevel * 0.015;
    const cloudThreshold = 0.84 - (settings.cloudCover / 100) * 0.54;

    for (let py = minY; py <= maxY; py++) {
      const sy = -(py + 0.5 - cy) / R;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const sx = (px + 0.5 - cx) / R;
        const [rx, ry, rz] = toLocal(sx, sy, 0);
        const dx = rx - ox, dy = ry - oy, dz = rz - oz;
        const dLen = Math.hypot(dx, dy, dz) || 1;
        const rdx = dx / dLen, rdy = dy / dLen, rdz = dz / dLen;

        const b = ox * rdx + oy * rdy + oz * rdz;
        const c = ox * ox + oy * oy + oz * oz - 1.21;
        const disc = b * b - c;
        if (disc < 0) continue;
        let t = Math.max(0.1, -b - Math.sqrt(disc));
        const tFar = -b + Math.sqrt(disc);

        let hit = false;
        let hx = 0, hy = 0, hz = 0, rXZ = 0;
        for (let it = 0; it < 20; it++) {
          hx = ox + rdx * t; hy = oy + rdy * t; hz = oz + rdz * t;
          rXZ = Math.hypot(hx, hz);
          const d = Math.hypot(rXZ - rMaj, hy) - rMin;
          if (d < 0.008) { hit = true; break; }
          t += d;
          if (t > tFar) break;
        }
        if (!hit) continue;

        const qX = (rXZ > 1e-5 ? (hx * (rXZ - rMaj)) / rXZ : 0);
        const qZ = (rXZ > 1e-5 ? (hz * (rXZ - rMaj)) / rXZ : 0);
        const nLen = Math.hypot(qX, hy, qZ) || 1;
        const nx = qX / nLen, ny = hy / nLen, nz = qZ / nLen;

        const phi = Math.atan2(hx, hz);
        const theta = Math.atan2(hy, rXZ - rMaj);
        const texX = ((Math.floor((phi / (Math.PI * 2) + 0.5) * MAP_W) % MAP_W) + MAP_W) % MAP_W;
        const texY = clamp(Math.floor((0.5 - (theta / Math.PI) * 0.85) * MAP_H), 0, MAP_H - 1);
        const texIdx = texY * MAP_W + texX;

        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;
        let base = this.getBiomeColor(biome[texIdx], pal, elev[texIdx], seaShift);
        let [r, g, bl] = base;

        if (settings.clouds && settings.cloudCover > 0) {
          const cRaw = fbmCloud3D(Math.cos(phi) * 2.5, Math.sin(theta) * 2.5, Math.sin(phi) * 2.5, 2);
          if (cRaw > cloudThreshold) {
            const cBase = cRaw > cloudThreshold + 0.16 ? pal.cloudLight : pal.cloudDark;
            r = cBase[0]; g = cBase[1]; bl = cBase[2];
          }
        }
        if (settings.lighting) {
          const ndotl = nx * slx + ny * sly + nz * slz;
          const litQ = Math.round(clamp((ndotl + 0.14) * 1.12 + (settings.dither ? bayer * 0.14 : 0), 0, 1) * bands) / bands;
          const sLit = 0.08 + litQ * 0.92;
          r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
          g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
          bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
        }
        u32[rowOff + px] = packABGR(r, g, bl);
        zBuf[rowOff + px] = 4.5 - t;
        const p3 = (rowOff + px) * 3;
        cp[p3] = hx; cp[p3 + 1] = hy; cp[p3 + 2] = hz;
      }
    }
  }

  applyPlanetDamagePass(dmg, bClass, shieldFlash, pal, settings, pCx, pCy, pR, pFz, pDepthScale, cosVY, sinVY, cosP, sinP, cosT, sinT, cosS, sinS, sunEx, sunEy, sunEz, isMoon = false, isCustom = false, bodyId = '') {
    const { bw, bh, u32, bgU32, zBuf } = this;
    const { burn, heat, freeze, crack } = dmg;
    const rPx = isCustom ? Math.ceil(pR * 1.28) : Math.ceil(pR + 2);
    const minX = Math.max(0, Math.floor(pCx - rPx));
    const maxX = Math.min(bw - 1, Math.ceil(pCx + rPx));
    const minY = Math.max(0, Math.floor(pCy - rPx));
    const maxY = Math.min(bh - 1, Math.ceil(pCy + rPx));
    const pRSq = pR * pR;
    const bands = Math.max(2, settings.shadingBands);
    const isFluid = bClass === 'gas' || bClass === 'ghost';
    const hasShield = bClass === 'machine' && shieldFlash > 0.04;
    const cp = isCustom ? this.customPosBuf : null;
    const useParallax = Boolean(settings.parallaxDamage) && !isCustom && !isFluid;

    const toLocalVec = useParallax ? (vx, vy, vz) => {
      const wy1 = vy * cosP + vz * sinP;
      const wz1 = -vy * sinP + vz * cosP;
      const wx = vx * cosVY + wz1 * sinVY;
      const wz = -vx * sinVY + wz1 * cosVY;
      const wy = wy1;
      const ex0 = wx * cosT - wy * sinT;
      const ey0 = wx * sinT + wy * cosT;
      return [ex0 * cosS + wz * sinS, ey0, -ex0 * sinS + wz * cosS];
    } : null;
    const [vRx, vRy, vRz] = useParallax ? toLocalVec(1, 0, 0) : [1, 0, 0];
    const [vUx, vUy, vUz] = useParallax ? toLocalVec(0, 1, 0) : [0, 1, 0];
    const [vFx, vFy, vFz] = useParallax ? toLocalVec(0, 0, -1) : [0, 0, -1];

    const sampleBurn = useParallax ? (dx0, dy0, dz0) => {
      const latR = Math.asin(clamp(dy0, -1, 1));
      const lonR = Math.atan2(dx0, dz0);
      const fx = (((lonR / (Math.PI * 2) + 0.5) * DMG_W - 0.5) % DMG_W + DMG_W) % DMG_W;
      const fy = clamp((0.5 - latR / Math.PI) * DMG_H - 0.5, 0, DMG_H - 1.001);
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const x1 = (x0 + 1) % DMG_W, y1 = Math.min(DMG_H - 1, y0 + 1);
      const tx = fx - x0, ty = fy - y0;
      const r0 = y0 * DMG_W, r1 = y1 * DMG_W;
      const b0 = burn[r0 + x0] * (1 - tx) + burn[r0 + x1] * tx;
      const b1 = burn[r1 + x0] * (1 - tx) + burn[r1 + x1] * tx;
      return b0 * (1 - ty) + b1 * ty;
    } : null;

    for (let py = minY; py <= maxY; py++) {
      const dy = -(py + 0.5 - pCy);
      const dySq = dy * dy;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const dx = px + 0.5 - pCx;
        const rSq = dx * dx + dySq;
        const zVal = zBuf[rowOff + px];
        if (isCustom) {
          if (zVal <= -10) continue;
        } else {
          if (rSq > pRSq) continue;
          // Skip foreground moons or rings sitting clearly in front of the surface
          if (zVal > pFz + pDepthScale + 0.08) continue;
          if (zVal < pFz - 0.1) continue;
        }

        const rNormSq = rSq / pRSq;
        const nz = isCustom ? clamp(zVal / Math.max(0.1, pDepthScale), 0, 1) : Math.sqrt(Math.max(0, 1 - rNormSq));
        let ex, ey, ez, texX, texY;
        const nx = dx / pR;
        const ny = dy / pR;
        if (cp) {
          const p3 = (rowOff + px) * 3;
          const hx = cp[p3];
          const hy = cp[p3 + 1];
          const hz = cp[p3 + 2];
          const hLen = Math.hypot(hx, hy, hz) || 1;
          ex = hx / hLen;
          ey = hy / hLen;
          ez = hz / hLen;
          [texX, texY] = localPosToDmgUV(bodyId, hx, hy, hz);
        } else {
          const wy1 = ny * cosP + nz * sinP;
          const wz1 = -ny * sinP + nz * cosP;
          const wx = nx * cosVY + wz1 * sinVY;
          const wz = -nx * sinVY + wz1 * cosVY;
          const wy = wy1;
          const ex0 = wx * cosT - wy * sinT;
          const eyRaw = wx * sinT + wy * cosT;
          ex = ex0 * cosS + wz * sinS;
          ey = eyRaw;
          ez = -ex0 * sinS + wz * cosS;

          const latRad = Math.asin(clamp(ey, -1, 1));
          const lonRad = Math.atan2(ex, ez);
          texX = ((Math.floor((lonRad / (Math.PI * 2) + 0.5) * DMG_W) % DMG_W) + DMG_W) % DMG_W;
          texY = clamp(Math.floor((0.5 - latRad / Math.PI) * DMG_H), 0, DMG_H - 1);
        }
        let dIdx = texY * DMG_W + texX;

        let bVal = burn[dIdx];
        let hVal = heat[dIdx];
        let fVal = freeze[dIdx];
        let cVal = crack[dIdx];
        if (bVal < 0.025 && hVal < 0.03 && fVal < 0.04 && cVal < 0.06) {
          if (!isMoon && !isCustom && settings.atmos && !isFluid && rNormSq > 0.68) {
            const gB = dmg.burnRatio || 0;
            const gF = dmg.freezeRatio || 0;
            const gH = dmg.heatLevel || 0;
            const atmStr = Math.max(gB, gF, gH);
            if (atmStr > 0.07) {
              const limb = Math.pow(clamp(1 - nz, 0, 1), 1.8) * clamp(atmStr * 1.4, 0, 0.58);
              const cur = u32[rowOff + px];
              const br = cur & 255, bg = (cur >>> 8) & 255, bb = (cur >>> 16) & 255;
              const skyCol = gF > gB
                ? [188, 240, 255]
                : bClass === 'machine' ? [98, 232, 255] : bClass === 'persephone' ? [232, 92, 255] : [244, 102, 38];
              const lit = settings.lighting ? clamp(ex * sunEx + ey * sunEy + ez * sunEz + 0.35, 0.22, 1.0) : 1.0;
              u32[rowOff + px] = packABGR(
                Math.round(br + (skyCol[0] * lit - br) * limb),
                Math.round(bg + (skyCol[1] * lit - bg) * limb),
                Math.round(bb + (skyCol[2] * lit - bb) * limb)
              );
            }
          }
          continue;
        }

        // Continuous 3D chord-depth excavation & multi-strata planetary interior breakthrough
        const chord = isCustom
          ? Math.max(0.45, (bodyId === 'ex_torus' ? 1.15 : bodyId === 'ex_cube' ? 1.55 : 0.72) * (0.45 + 0.55 * nz))
          : Math.max(0.06, 2.0 * nz);
        let excavDepth = bVal * 0.34;
        let pitShadow = 1.0;

        if (useParallax && bVal >= 0.08 && fVal <= bVal * 0.82) {
          let rdx = vRx * (nx * 0.32) + vUx * (ny * 0.32) + vFx;
          let rdy = vRy * (nx * 0.32) + vUy * (ny * 0.32) + vFy;
          let rdz = vRz * (nx * 0.32) + vUz * (ny * 0.32) + vFz;
          const rdl = Math.hypot(rdx, rdy, rdz) || 1;
          rdx /= rdl; rdy /= rdl; rdz /= rdl;

          const halfChord = chord * 0.5;
          const maxMarch = excavDepth >= chord
            ? chord
            : Math.min(halfChord, Math.max(0.24, bVal * 0.34));
          const steps = 10;
          const dt = maxMarch / steps;
          let hitT = -1;
          let hitEx = ex, hitEy = ey, hitEz = ez;
          let curSx = ex, curSy = ey, curSz = ez;

          for (let s = 1; s <= steps; s++) {
            const t = s * dt;
            const px3 = ex + rdx * t;
            const py3 = ey + rdy * t;
            const pz3 = ez + rdz * t;
            const pr = Math.hypot(px3, py3, pz3);
            if (pr >= 0.04) {
              curSx = px3 / pr; curSy = py3 / pr; curSz = pz3 / pr;
            }
            const wallCut = sampleBurn(curSx, curSy, curSz) * 0.34;
            const isSolid = t <= halfChord ? (t >= wallCut) : (excavDepth < chord && (chord - t) >= wallCut);
            if (isSolid) {
              const tMid = t - dt * 0.5;
              const mx3 = ex + rdx * tMid, my3 = ey + rdy * tMid, mz3 = ez + rdz * tMid;
              const mr = Math.hypot(mx3, my3, mz3);
              const msx = mr >= 0.04 ? mx3 / mr : curSx;
              const msy = mr >= 0.04 ? my3 / mr : curSy;
              const msz = mr >= 0.04 ? mz3 / mr : curSz;
              const midCut = sampleBurn(msx, msy, msz) * 0.34;
              const midSolid = tMid <= halfChord ? (tMid >= midCut) : (excavDepth < chord && (chord - tMid) >= midCut);
              if (midSolid) {
                hitT = tMid; hitEx = msx; hitEy = msy; hitEz = msz;
              } else {
                hitT = t; hitEx = curSx; hitEy = curSy; hitEz = curSz;
              }
              break;
            }
          }

          if (hitT >= 0) {
            excavDepth = hitT;
            ex = hitEx; ey = hitEy; ez = hitEz;
            const hLat = Math.asin(clamp(ey, -1, 1));
            const hLon = Math.atan2(ex, ez);
            texX = ((Math.floor((hLon / (Math.PI * 2) + 0.5) * DMG_W) % DMG_W) + DMG_W) % DMG_W;
            texY = clamp(Math.floor((0.5 - hLat / Math.PI) * DMG_H), 0, DMG_H - 1);
            dIdx = texY * DMG_W + texX;
            bVal = Math.max(bVal * 0.45, sampleBurn(ex, ey, ez));
            hVal = heat[dIdx];
            fVal = freeze[dIdx];
            cVal = crack[dIdx];
            if (settings.lighting && hitT > 0.06) {
              const hx = ex * Math.max(0.08, 1.0 - Math.min(0.92, hitT));
              const hy = ey * Math.max(0.08, 1.0 - Math.min(0.92, hitT));
              const hz = ez * Math.max(0.08, 1.0 - Math.min(0.92, hitT));
              for (let ss = 1; ss <= 3; ss++) {
                const sd = ss * 0.11;
                const qx = hx + sunEx * sd, qy = hy + sunEy * sd, qz = hz + sunEz * sd;
                const qr = Math.hypot(qx, qy, qz);
                if (qr < 0.995 && (1.0 - qr) > sampleBurn(qx / qr, qy / qr, qz / qr) * 0.34 + 0.014) {
                  pitShadow = 0.28;
                  break;
                }
              }
            }
          } else if (excavDepth >= chord) {
            u32[rowOff + px] = bgU32 ? bgU32[rowOff + px] : packABGR(pal.spaceBg[0], pal.spaceBg[1], pal.spaceBg[2]);
            zBuf[rowOff + px] = -99;
            continue;
          }
        }

        const holeCarve = !isFluid && excavDepth >= chord;
        if (holeCarve) {
          u32[rowOff + px] = bgU32 ? bgU32[rowOff + px] : packABGR(pal.spaceBg[0], pal.spaceBg[1], pal.spaceBg[2]);
          zBuf[rowOff + px] = -99;
          continue;
        }
        const chordMargin = chord - excavDepth;
        const coreZone = !isFluid && (excavDepth >= 0.96 || chordMargin < 0.24);
        const deepMantle = !isFluid && excavDepth >= 0.48;
        const limbLip = coreZone || (!isFluid && chordMargin < 0.40 && bVal > 0.36);

        const bayer = settings.dither ? BAYER_4X4[py4 + (px & 3)] / 16 - 0.5 : 0;
        const cur = u32[rowOff + px];
        let r = cur & 255;
        let g = (cur >>> 8) & 255;
        let bl = (cur >>> 16) & 255;
        const ndotl = ex * sunEx + ey * sunEy + ez * sunEz;

        // 1. Cryo / Freeze Ray Pass (planet-specific freezing reaction)
        if (fVal >= 0.10 && fVal > bVal * 0.82) {
          const frostMix = clamp((fVal + bayer * 0.14) * 1.15, 0.22, 1.0);
          const facet = texHash(texX, texY) > 0.70 || fVal > 0.74;
          let iceCol;
          if (bClass === 'lava') {
            // Cooling molten lava crust solidifies into dark basalt plates with frosty blue seams
            iceCol = facet ? [126, 206, 246] : [36, 40, 50];
          } else if (bClass === 'gas') {
            const swirlCryo = noise3D(ex * 8.5, ey * 15.0, ez * 8.5);
            iceCol = (swirlCryo > 0.54 || fVal > 0.72) ? [220, 248, 255] : [88, 176, 236];
          } else if (bClass === 'ghost') {
            iceCol = facet ? [210, 255, 246] : [98, 214, 218];
          } else {
            iceCol = facet ? [228, 248, 255] : [86, 178, 238];
          }
          if (settings.lighting) {
            const litQ = clamp(Math.round((clamp((ndotl + 0.14) * 1.12 + bayer * 0.18, 0, 1)) * bands) / bands, 0, 1);
            const lit = 0.08 + litQ * 0.92;
            const ir = Math.round(pal.nightTint[0] + (iceCol[0] - pal.nightTint[0]) * lit);
            const ig = Math.round(pal.nightTint[1] + (iceCol[1] - pal.nightTint[1]) * lit);
            const ib = Math.round(pal.nightTint[2] + (iceCol[2] - pal.nightTint[2]) * lit);
            r = Math.round(r + (ir - r) * frostMix);
            g = Math.round(g + (ig - g) * frostMix);
            bl = Math.round(bl + (ib - bl) * frostMix);
          } else {
            r = Math.round(r + (iceCol[0] - r) * frostMix);
            g = Math.round(g + (iceCol[1] - g) * frostMix);
            bl = Math.round(bl + (iceCol[2] - bl) * frostMix);
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        // 2. Fluid / Non-Solid Worlds (Gas Giants & Spectral Ghost Planet)
        if (bClass === 'ghost') {
          const wisp = Math.abs(noise3D(ex * 12.0, ey * 12.0, ez * 12.0) - 0.5) * 2;
          const ripple = clamp((hVal * 0.85 + bVal * 0.65 + (1 - wisp) * 0.35 + bayer * 0.15), 0, 1);
          const col = ripple > 0.62 ? [150, 255, 232] : [42, 172, 152];
          const mix = clamp(ripple * 0.68, 0.15, 0.84);
          r = Math.round(r + (col[0] - r) * mix);
          g = Math.round(g + (col[1] - g) * mix);
          bl = Math.round(bl + (col[2] - bl) * mix);
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (bClass === 'gas') {
          const eddy = Math.abs(noise3D(ex * 10.5, ey * 10.5, ez * 10.5) - 0.5) * 2;
          const swirl = noise3D(ex * 6.5 + ey * 1.4, ey * 14.0, ez * 6.5 - ex * 1.4);
          if (bVal >= 2.15 || (bVal >= 1.55 && nz < 0.48) || (bVal >= 1.35 && eddy > 0.62)) {
            u32[rowOff + px] = bgU32 ? bgU32[rowOff + px] : packABGR(pal.spaceBg[0], pal.spaceBg[1], pal.spaceBg[2]);
            zBuf[rowOff + px] = -99;
            continue;
          }
          // Mess up gas flow by swirling/displacing nearby cloud pixels & adding turbulent storm eddies
          const flowPush = clamp(bVal * 1.8 + cVal * 1.4 + hVal * 1.2, 0, 3.2);
          const sx = clamp(Math.round(px + (swirl - 0.5) * 3.5 * flowPush), 0, bw - 1);
          const sy = clamp(Math.round(py + (eddy - 0.5) * 2.5 * flowPush), 0, bh - 1);
          if (zBuf[sy * bw + sx] > -10) {
            const sc = u32[sy * bw + sx];
            r = Math.round(r * 0.35 + (sc & 255) * 0.65);
            g = Math.round(g * 0.35 + ((sc >>> 8) & 255) * 0.65);
            bl = Math.round(bl * 0.35 + ((sc >>> 16) & 255) * 0.65);
          }
          const lightning = (cVal > 0.20 || hVal > 0.36) && eddy < (0.24 + Math.min(0.18, cVal * 0.20));
          if (lightning) {
            const lr = Math.min(255, r + 95);
            const lg = Math.min(255, g + 95);
            const lb = Math.min(255, bl + 100);
            r = Math.round(r + (lr - r) * 0.78);
            g = Math.round(g + (lg - g) * 0.78);
            bl = Math.round(bl + (lb - bl) * 0.78);
          } else if (bVal > 0.95) {
            // Stripped deep atmospheric trough matching the planet's own gas palette
            const voidMix = clamp((bVal - 0.95) * 0.55 + bayer * 0.10, 0.12, 0.72);
            r = Math.round(r * (1 - voidMix * 0.62));
            g = Math.round(g * (1 - voidMix * 0.62));
            bl = Math.round(bl * (1 - voidMix * 0.62));
          } else if (hVal > 0.42) {
            const shockMix = clamp((hVal - 0.42) * 0.70, 0.10, 0.50);
            r = Math.round(r + (255 - r) * shockMix);
            g = Math.round(g + (212 - g) * shockMix);
            bl = Math.round(bl + (148 - bl) * shockMix);
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        // 3. 3D Sculpted Craters, Directional Rim Lighting & Tectonic Fissures
        const bL = burn[texY * DMG_W + ((texX - 1 + DMG_W) % DMG_W)];
        const bR = burn[texY * DMG_W + ((texX + 1) % DMG_W)];
        const bU = burn[Math.max(0, texY - 1) * DMG_W + texX];
        const bD = burn[Math.min(DMG_H - 1, texY + 1) * DMG_W + texX];
        const gradE = bR - bL;
        const gradN = bU - bD;
        const eLen = Math.hypot(ez, ex) || 1;
        const sunEast = (ez * sunEx - ex * sunEz) / eLen;
        const slopeDot = gradE * sunEast + gradN * sunEy;
        const wallSlope = Math.hypot(gradE, gradN);

        const crackRidge = Math.abs(noise3D(ex * 15.5, ey * 15.5, ez * 15.5) - 0.5) * 2;
        const crackThresh = clamp(cVal * 0.36 + bVal * 0.22 + hVal * 0.18, 0.05, 0.36);
        const onVein = (cVal > 0.20 || bVal > 0.42 || hVal > 0.25) && crackRidge < crackThresh;
        const inCorePit = bVal > 0.88 && texHash(texX, texY) > 0.32;
        const isHotFlash = hVal > 0.58 + bayer * 0.14;

        let cr = r, cg = g, cb = bl;
        let isEmissive = false;
        let dmgMix = clamp(bVal * 1.45 + cVal * 0.65 + hVal * 0.5, 0.2, 0.98);
        const pitSlope = clamp(slopeDot, -0.65, 0.65);

        if (bClass === 'machine') {
          const gridLine = ((texX + texY) % 4 === 0 || Math.abs(texX - texY) % 5 === 0);
          if (isHotFlash || coreZone || (inCorePit && gridLine)) {
            cr = 216; cg = 252; cb = 255; isEmissive = true; dmgMix = 0.98;
          } else if (deepMantle || ((onVein || bVal > 0.48) && gridLine)) {
            cr = 62; cg = 224; cb = 255; isEmissive = true; dmgMix = 0.94;
          } else {
            const plateTone = clamp(48 + pitSlope * 125 + (gridLine ? -12 : 8) + (texHash(texX, texY) - 0.5) * 14, 16, 128);
            cr = Math.round(plateTone * 0.84);
            cg = Math.round(plateTone * 0.94);
            cb = Math.round(plateTone * 1.12);
          }
          if (hasShield && Math.abs(((px * 3 + py * 5) % 11) - 5) <= 1) {
            cr = Math.min(255, cr + Math.round(80 * shieldFlash));
            cg = Math.min(255, cg + Math.round(215 * shieldFlash));
            cb = Math.min(255, cb + Math.round(255 * shieldFlash));
            dmgMix = Math.max(dmgMix, 0.72);
            isEmissive = true;
          }
        } else if (bClass === 'crystal') {
          if (isHotFlash || coreZone || inCorePit) {
            cr = 236; cg = 198; cb = 255; isEmissive = true; dmgMix = 0.97;
          } else if (deepMantle || onVein || limbLip) {
            cr = 104; cg = 246; cb = 255; isEmissive = true; dmgMix = 0.92;
          } else {
            const shade = clamp(66 + pitSlope * 115 + (texHash(texX, texY) - 0.5) * 26, 22, 168);
            cr = Math.round(shade * 0.48);
            cg = Math.round(shade * 0.88);
            cb = Math.min(255, Math.round(shade * 1.24));
          }
        } else if (bClass === 'persephone') {
          if (isHotFlash || coreZone || inCorePit) {
            cr = 180; cg = 255; cb = 246; isEmissive = true; dmgMix = 0.97;
          } else if (deepMantle || onVein || limbLip) {
            cr = 246; cg = 84; cb = 255; isEmissive = true; dmgMix = 0.93;
          } else {
            const shade = clamp(42 + pitSlope * 105 + (texHash(texX, texY) - 0.5) * 16, 14, 118);
            cr = Math.round(shade * 1.12);
            cg = Math.round(shade * 0.62);
            cb = Math.round(shade * 1.18);
          }
        } else {
          // Continuous 3D multi-strata interior: stepped surface crust -> fractured upper mantle -> convecting magma mantle -> incandescent core
          const convect = noise3D(ex * 12.5, ey * 12.5, ez * 12.5);
          if (isHotFlash || coreZone || (inCorePit && hVal > 0.25)) {
            const bright = convect > 0.44 || coreZone;
            cr = 255;
            cg = bright ? 246 : 216;
            cb = bright ? 178 : 112;
            isEmissive = true;
            dmgMix = 0.99;
          } else if (deepMantle) {
            const hotCell = convect > 0.48 + bayer * 0.14;
            cr = hotCell ? 255 : 196;
            cg = hotCell ? 132 : 48;
            cb = hotCell ? 30 : 18;
            isEmissive = true;
            dmgMix = 0.96;
          } else if (onVein || limbLip || (excavDepth >= 0.20 && crackRidge < 0.40)) {
            const veinHot = clamp(hVal * 0.9 + Math.min(1.4, bVal) * 0.45 + (limbLip ? 0.35 : 0) + bayer * 0.14, 0, 1);
            cr = veinHot > 0.62 ? 255 : 204;
            cg = veinHot > 0.62 ? 124 : 50;
            cb = veinHot > 0.62 ? 28 : 18;
            isEmissive = true;
            dmgMix = 0.94;
          } else if (bVal > 0.12 || cVal > 0.18) {
            // Stepped 3D surface crater & fractured upper mantle basalt terraces
            const terrace = Math.floor(Math.min(3.2, bVal) * 4) / 4;
            const depthDarken = terrace * 14;
            const ejectaBoost = bVal < 0.28 && wallSlope > 0.04 ? 14 : 0;
            const strata = (useParallax && wallSlope > 0.14 && ((Math.floor(excavDepth * 18) & 1) === 1)) ? 0.84 : 1.0;
            const tone = clamp((56 - depthDarken + ejectaBoost + pitSlope * 145 + (texHash(texX, texY) - 0.5) * 16) * strata, 8, 156);
            cr = tone;
            cg = Math.round(tone * (excavDepth >= 0.20 ? 0.72 : 0.84));
            cb = Math.round(tone * (excavDepth >= 0.20 ? 0.66 : 0.80));
          } else if (bVal > 0.025 || hVal > 0.03) {
            // Outer atmospheric scorch, ash dust & thermal blast haze over clouds/oceans
            const ashHot = clamp(hVal * 1.4, 0, 1);
            cr = Math.round(44 + ashHot * 184);
            cg = Math.round(40 + ashHot * 58);
            cb = Math.round(42 - ashHot * 18);
            dmgMix = clamp(bVal * 2.4 + hVal * 1.25, 0.08, 0.54);
            isEmissive = ashHot > 0.35;
          } else {
            continue;
          }
        }

        if (!isEmissive && settings.lighting) {
          const effNdotL = clamp(ndotl + slopeDot * 2.4 + bayer * (0.9 / bands), -0.35, 1.15);
          const litQ = Math.round(clamp(effNdotL + 0.14, 0, 1) * bands) / bands;
          const depthAO = useParallax && bVal > 0.12 ? clamp(1.0 - excavDepth * 0.45, 0.34, 1.0) : 1.0;
          const lit = clamp((0.08 + litQ * 0.92) * pitShadow * depthAO, 0.06, 1.0);
          cr = Math.round(pal.nightTint[0] + (cr - pal.nightTint[0]) * lit);
          cg = Math.round(pal.nightTint[1] + (cg - pal.nightTint[1]) * lit);
          cb = Math.round(pal.nightTint[2] + (cb - pal.nightTint[2]) * lit);
        }

        r = Math.round(r + (cr - r) * dmgMix);
        g = Math.round(g + (cg - g) * dmgMix);
        bl = Math.round(bl + (cb - bl) * dmgMix);
        u32[rowOff + px] = packABGR(r, g, bl);
      }
    }
  }

  render(state, settings, viewW, viewH, weapons = null) {
    this.ensureBuffer(viewW, viewH, settings.pixelSize);
    const {
      bw, bh, u32, zBuf, earthMap, mercuryMap, venusMap, marsMap, jupiterMap, saturnMap,
      uranusMap, neptuneMap, plutoMap, sunMap, t1StarMap, t1bMap, t1cMap, t1dMap, t1eMap, t1fMap, t1gMap, t1hMap,
      acStarAMap, acStarBMap, acAbMap, proximaMap, proxDMap, proxBMap, extraMaps
    } = this;
    const pal = PALETTE_BY_ID[settings.palette] || PALETTE_BY_ID.normal || PALETTES[0];
    const activeBody = this.exoProfile ? this.exoProfile.base : state.body;
    const isMercury = activeBody === 'mercury' && Boolean(mercuryMap);
    const isVenus = activeBody === 'venus' && Boolean(venusMap);
    const isMars = activeBody === 'mars' && Boolean(marsMap);
    const isJupiter = activeBody === 'jupiter' && Boolean(jupiterMap);
    const isSaturn = activeBody === 'saturn' && Boolean(saturnMap);
    const isUranus = activeBody === 'uranus' && Boolean(uranusMap);
    const isNeptune = activeBody === 'neptune' && Boolean(neptuneMap);
    const isPluto = activeBody === 'pluto' && Boolean(plutoMap);
    const isSun = activeBody === 'sun' && Boolean(sunMap);
    const isT1Star = activeBody === 't1_star' && Boolean(t1StarMap);
    const isT1b = activeBody === 't1_b' && Boolean(t1bMap);
    const isT1c = activeBody === 't1_c' && Boolean(t1cMap);
    const isT1d = activeBody === 't1_d' && Boolean(t1dMap);
    const isT1e = activeBody === 't1_e' && Boolean(t1eMap);
    const isT1f = activeBody === 't1_f' && Boolean(t1fMap);
    const isT1g = activeBody === 't1_g' && Boolean(t1gMap);
    const isT1h = activeBody === 't1_h' && Boolean(t1hMap);
    const exMap = extraMaps[activeBody] || null;
    const isBlackHole = activeBody === 'bh_gargantua';
    const isCooper = activeBody === 'garg_cooper';
    const isDyson = activeBody === 'acen_dyson' && Boolean(exMap);
    const isAdranos = activeBody === 'acen_adranos' && Boolean(exMap);
    const isPersephone = activeBody === 'acen_persephone' && Boolean(exMap);
    const isMachine = activeBody === 'acen_machine' && Boolean(exMap);
    const isPerchta = activeBody === 'acen_perchta' && Boolean(exMap);
    const isRingworld = activeBody === 'acen_ringworld';
    const isStarworld = activeBody === 'acen_starworld';
    const isRigel = activeBody === 'ex_rigel' && Boolean(exMap);
    const isCube = activeBody === 'ex_cube';
    const isTorus = activeBody === 'ex_torus';
    const isNyx = activeBody === 'adr_nyx' && Boolean(exMap);
    const isGhost = activeBody === 'ex_ghost' && Boolean(exMap);
    const isMiller = activeBody === 'garg_miller' && Boolean(exMap);
    const isMann = activeBody === 'garg_mann' && Boolean(exMap);
    const isOwSun = activeBody === 'ow_sun' && Boolean(exMap);
    const isOwEmber = activeBody === 'ow_ember' && Boolean(exMap);
    const isOwHearth = activeBody === 'ow_hearth' && Boolean(exMap);
    const isOwBrittle = activeBody === 'ow_brittle' && Boolean(exMap);
    const isOwGiants = activeBody === 'ow_giants' && Boolean(exMap);
    const isOwBramble = activeBody === 'ow_bramble' && Boolean(exMap);

    let starCfg = isSun ? {
      map: sunMap, W: SUN_W, H: SUN_H, atmosFrac: 0.56, loopH: 0.07, promGain: 0.95,
      freq1: 7.2, freq2: 15.5, spotCut: 0.66, penCut: 0.28, limbPow: 0.52,
      core: pal.sunCore, bright: pal.sunBright, mid: pal.sunOrange, rim: pal.sunRim, spot: pal.sunSpot, corona: pal.sunCorona,
    } : isT1Star ? {
      map: t1StarMap, W: T1_W, H: T1_H, atmosFrac: 0.62, loopH: 0.11, promGain: 1.05,
      freq1: 4.4, freq2: 10.5, spotCut: 0.64, penCut: 0.26, limbPow: 0.56,
      core: pal.t1StarCore, bright: pal.t1StarBright, mid: pal.t1StarRed, rim: pal.t1StarRim, spot: pal.t1StarSpot, corona: pal.t1StarCorona,
    } : isDyson ? {
      map: exMap, W: EX_W, H: EX_H, atmosFrac: 0.62, loopH: 0.11, promGain: 1.08,
      freq1: 6.4, freq2: 14.0, spotCut: 0.64, penCut: 0.26, limbPow: 0.52,
      core: pal.acStarBCore, bright: pal.acStarBBright, mid: pal.acStarBOrange, rim: pal.acStarBRim, spot: pal.sunSpot, corona: pal.acStarBCorona,
    } : (activeBody === 'k186_star' && exMap) ? {
      map: exMap, W: EX_W, H: EX_H, atmosFrac: 0.62, loopH: 0.10, promGain: 1.08,
      freq1: 5.0, freq2: 11.8, spotCut: 0.63, penCut: 0.25, limbPow: 0.55,
      core: pal.k186StarCore, bright: pal.k186StarBright, mid: pal.k186StarOrange, rim: pal.k186StarRim, spot: pal.t1StarSpot, corona: pal.k186StarCorona,
    } : isRigel ? {
      map: exMap, W: EX_W, H: EX_H, atmosFrac: 0.64, loopH: 0.11, promGain: 1.12,
      freq1: 7.4, freq2: 16.0, spotCut: 0.66, penCut: 0.28, limbPow: 0.48,
      core: pal.adrStarCore, bright: pal.adrStarBright, mid: pal.adrStarBlue, rim: pal.adrStarRim, spot: pal.adrStarSpot, corona: pal.adrStarCorona,
    } : isOwSun ? {
      map: exMap, W: EX_W, H: EX_H, atmosFrac: 0.62, loopH: 0.09, promGain: 1.06,
      freq1: 6.2, freq2: 13.8, spotCut: 0.64, penCut: 0.26, limbPow: 0.54,
      core: pal.owStarCore, bright: pal.owStarBright, mid: pal.owStarOrange, rim: pal.owStarRim, spot: pal.sunSpot, corona: pal.owStarCorona,
    } : null;

    const starSt = (weapons && starCfg) ? weapons.getStarState(state.body, false) : null;
    const starRemnantBH = Boolean(starCfg && starSt && starSt.novaState === 'remnant' && starSt.remnantType === 'blackhole');
    let starScale = 1.0;
    if (starCfg && starSt) {
      if (starRemnantBH) {
        starScale = 0.85;
      } else if (starSt.novaState === 'remnant') {
        starScale = 0.24;
        starCfg = {
          ...starCfg,
          atmosFrac: 0.78,
          promGain: 1.45,
          core: [255, 255, 255],
          bright: [195, 246, 255],
          mid: [110, 210, 255],
          rim: [68, 136, 255],
          spot: [36, 78, 195],
          corona: [135, 228, 255],
        };
      } else {
        starScale = starSt.novaState === 'collapse'
          ? Math.max(0.22, starSt.massScale)
          : starSt.massScale;
        if (starSt.tempShift < -0.02) {
          const cool = clamp(-starSt.tempShift, 0, 1);
          starCfg = {
            ...starCfg,
            coolAmt: cool,
            promGain: starCfg.promGain * (1 - cool * 0.55),
            spotCut: Math.max(0.16, starCfg.spotCut - cool * 0.44),
            penCut: Math.max(0.04, starCfg.penCut - cool * 0.22),
            core: mixRgb(starCfg.core, [255, 132, 64], cool),
            bright: mixRgb(starCfg.bright, [202, 56, 24], cool),
            mid: mixRgb(starCfg.mid, [126, 24, 16], cool),
            rim: mixRgb(starCfg.rim, [72, 14, 14], cool),
            spot: mixRgb(starCfg.spot, [34, 8, 12], cool),
            corona: mixRgb(starCfg.corona, [132, 34, 22], cool),
          };
        } else if (starSt.tempShift > 0.02) {
          const hot = clamp(starSt.tempShift, 0, 1);
          starCfg = {
            ...starCfg,
            atmosFrac: starCfg.atmosFrac + hot * 0.22,
            promGain: starCfg.promGain + hot * 0.45,
            core: mixRgb(starCfg.core, [255, 255, 255], hot * 0.9),
            bright: mixRgb(starCfg.bright, [214, 244, 255], hot * 0.9),
            mid: mixRgb(starCfg.mid, [130, 206, 255], hot * 0.85),
            rim: mixRgb(starCfg.rim, [82, 152, 255], hot * 0.85),
            corona: mixRgb(starCfg.corona, [148, 220, 255], hot * 0.9),
          };
        }
      }
    }

    const craterExCfg = !exMap ? null : activeBody === 'k186_b' ? {
      map: exMap, hasRays: true, high: pal.k186bHigh, mid: pal.k186bMid, low: pal.k186bLow, dark: pal.k186bDark, ray: pal.k186bRay,
    } : activeBody === 'k186_d' ? {
      map: exMap, hasRays: false, high: pal.k186dHigh, mid: pal.k186dMid, low: pal.k186dLow, dark: pal.k186dDark, ray: pal.k186dHigh,
    } : activeBody === 'k186_e' ? {
      map: exMap, hasRays: true, high: pal.k186eHigh, mid: pal.k186eMid, low: pal.k186eLow, dark: pal.k186eDark, ray: pal.k186eHigh,
    } : null;

    const bandExCfg = !exMap ? null : activeBody === 'k186_c' ? {
      map: exMap, mode: 'chevron', cream: pal.k186cCream, gold: pal.k186cGold, band: pal.k186cBand, dark: pal.k186cDark, spot: pal.k186cCream, atmos: pal.k186cAtmos, hotNight: true,
    } : isPerchta ? {
      map: exMap, mode: 'cyclone', cream: pal.perchWhite, gold: pal.perchSky, band: pal.perchAzure, dark: pal.perchDeep, spot: pal.perchWhite, atmos: pal.perchAtmos, hotNight: false, polarAurora: [112, 246, 255],
    } : null;

    const terraExCfg = !exMap ? null : activeBody === 'k186_f' ? {
      map: exMap, ocean: pal.k186fOcean, shallow: pal.k186fShallow, coast: pal.k186fCoast, flora: pal.k186fFlora, ice: pal.k186fIce, atmos: pal.k186fAtmos,
    } : activeBody === 'garg_edmunds' ? {
      map: exMap, ocean: pal.edmundsOcean, shallow: pal.edmundsShallow, coast: pal.edmundsMesa, flora: pal.edmundsOchre, ice: pal.edmundsIce, atmos: pal.edmundsAtmos,
    } : null;

    // 1. Clear space background & Z-buffer (-99 = far background)
    const bgPacked = packABGR(pal.spaceBg[0], pal.spaceBg[1], pal.spaceBg[2]);
    u32.fill(bgPacked);
    zBuf.fill(-99);

    const shake = weapons ? weapons.getShakeOffset() : { x: 0, y: 0 };
    const cx = bw * 0.5 + shake.x * bw;
    const cy = bh * 0.5 + shake.y * bh;
    const R = Math.max(12, Math.min(bw, bh) * 0.36 * settings.zoom);

    // Camera orbit angles (world-space camera!)
    const cosVY = Math.cos(state.viewYaw);
    const sinVY = Math.sin(state.viewYaw);
    const cosP = Math.cos(state.viewPitch);
    const sinP = Math.sin(state.viewPitch);

    // Sun direction in World Space (rotates around world via Sun slider)
    const sunRad = (settings.sunAngle * Math.PI) / 180;
    const swx0 = Math.sin(sunRad) * 0.92;
    const swy0 = 0.28;
    const swz0 = Math.cos(sunRad) * 0.92;
    const sLen = Math.hypot(swx0, swy0, swz0) || 1;
    const sunWx = swx0 / sLen;
    const sunWy = swy0 / sLen;
    const sunWz = swz0 / sLen;

    // Sun in View Space (for atmosphere rim & Moon lighting)
    const svx1 = sunWx * cosVY - sunWz * sinVY;
    const svz1 = sunWx * sinVY + sunWz * cosVY;
    const sunVy = sunWy * cosP - svz1 * sinP;
    const sunVz = sunWy * sinP + svz1 * cosP;
    const sunVx = svx1;

    // Planetary axial tilt & independent planetary spin
    const tiltRad = (settings.tilt * Math.PI) / 180;
    const cosT = Math.cos(tiltRad);
    const sinT = Math.sin(tiltRad);
    const cosS = Math.cos(state.earthSpin);
    const sinS = Math.sin(state.earthSpin);

    // Sun transformed into Planet-Local Space (for crater relief slope lighting & cloud shadows)
    const sx0 = sunWx * cosT - sunWy * sinT;
    const sy0 = sunWx * sinT + sunWy * cosT;
    const sunEx = sx0 * cosS + sunWz * sinS;
    const sunEz = -sx0 * sinS + sunWz * cosS;
    const sunEy = sy0;

    // 2. Render 3D Parallax Starfield in World Space & snapshot pure starry background for carved through-holes
    this.drawStars(pal, settings, cosVY, sinVY, cosP, sinP, state.time);
    if (this.bgU32) this.bgU32.set(u32);

    // 2b. Unified 3D Camera Target & Magnification (Host Planet OR Clicked Moon Focus!)
    const camDist = 4.6;
    const moonsList = settings.moon ? getMoonsForBody(activeBody, pal) : null;
    const rawFocusIdx = (moonsList && state.focusedMoon !== null && state.focusedMoon >= 0 && state.focusedMoon < moonsList.length)
      ? state.focusedMoon
      : -1;
    const focusAlpha = rawFocusIdx >= 0 ? clamp(state.moonFocus || 0, 0, 1) : 0;

    let targetWx = 0;
    let targetWy = 0;
    let targetWz = 0;
    let mag = 1.0;
    if (focusAlpha > 0.0005 && rawFocusIdx >= 0) {
      const fMoon = moonsList[rawFocusIdx];
      const fAng = state.moonAngle * fMoon.speed + fMoon.phase;
      const [fxW, fyW, fzW] = moonWorldPos(fMoon, fAng, cosT, sinT);
      targetWx = fxW * focusAlpha;
      targetWy = fyW * focusAlpha;
      targetWz = fzW * focusAlpha;
      mag = 1 + (0.76 / fMoon.rFrac - 1) * focusAlpha;
    }

    // Project Host Planet (world origin [0, 0, 0]) relative to focused target
    const dPx = -targetWx;
    const dPy = -targetWy;
    const dPz = -targetWz;
    const pvx = dPx * cosVY - dPz * sinVY;
    const pvz1 = dPx * sinVY + dPz * cosVY;
    const pvy = dPy * cosP - pvz1 * sinP;
    const pvz = dPy * sinP + pvz1 * cosP;
    const pFx = pvx * mag;
    const pFy = pvy * mag;
    const pFz = pvz * mag;
    const pVisible = pFz < camDist - mag * 0.88;
    const pPersp = camDist / Math.max(0.28, camDist - pFz);
    const pCx = cx + pFx * R * pPersp;
    const pCy = cy - pFy * R * pPersp;
    const activeDmg = weapons ? weapons.getDamageMap(state.body, false) : null;
    const activeBodyClass = getBodyClass(state.body);
    const gasScale = (activeBodyClass === 'gas' && activeDmg && activeDmg.gasMass !== undefined)
      ? activeDmg.gasMass
      : 1.0;

    const pR = R * mag * pPersp * (starCfg ? starScale : gasScale);
    const pDepthScale = pR / R;
    this.lastPlanetHit = pVisible ? { cx: pCx, cy: pCy, r: pR, z: pFz + pDepthScale } : null;
    this.lastMoonHits = [];

    // Cloud drift trig around planet Y axis
    const cloudCos = Math.cos(state.cloudDrift);
    const cloudSin = Math.sin(state.cloudDrift);
    const vCloudPhase = state.cloudDrift * 1.45;
    const vCloudCos = Math.cos(vCloudPhase);
    const vCloudSin = Math.sin(vCloudPhase);
    const cloudThreshold = 0.84 - (settings.cloudCover / 100) * 0.54;
    const cloudScale = 3.2;

    const dmgFrac = activeDmg ? clamp(1 - activeDmg.intactPct / 100, 0, 1) : 0;
    const globalBurn = activeDmg ? (activeDmg.burnRatio || 0) : 0;
    const globalFreeze = activeDmg ? (activeDmg.freezeRatio || 0) : 0;
    const globalHeat = activeDmg ? (activeDmg.heatLevel || 0) : 0;

    const isCustomShape = isBlackHole || starRemnantBH || isCooper || isRingworld || isStarworld || isCube || isTorus;
    // Sphere bounding circle (Mercury/T1h/k186b/k186e airless; stars wide corona; planets atmosphere limb)
    const hasAtmos = !isMercury && !isT1h && !isCustomShape && activeBody !== 'k186_b' && activeBody !== 'k186_e' && settings.atmos;
    const baseAtmosFrac = starCfg ? starCfg.atmosFrac : isVenus ? (settings.venusClouds ? 0.075 : 0.04) : isT1b ? 0.055 : isT1c ? 0.048 : isT1d ? 0.052 : isT1e ? 0.064 : isT1f ? 0.055 : isT1g ? 0.045 : bandExCfg ? 0.058 : isAdranos ? 0.055 : isMachine ? 0.062 : isPersephone ? 0.068 : isNyx ? 0.052 : isGhost ? 0.095 : isMiller ? 0.064 : isMann ? 0.062 : isOwEmber ? 0.048 : isOwHearth ? 0.064 : isOwBrittle ? 0.058 : isOwGiants ? 0.072 : isOwBramble ? 0.054 : terraExCfg ? 0.062 : craterExCfg ? 0.036 : isMars ? 0.042 : isJupiter ? 0.052 : isSaturn ? 0.05 : isUranus ? 0.055 : isNeptune ? 0.06 : isPluto ? 0.045 : 0.06;
    const atmosDmgScale = (starCfg || !activeDmg || !activeDmg.hasAny)
      ? 1.0
      : (globalFreeze > globalBurn
        ? 1.0 + globalFreeze * 0.34
        : clamp(1.0 - Math.max(0, dmgFrac - 0.25) * 0.62 + globalHeat * 0.55, 0.34, 1.48));
    const atmosPad = hasAtmos ? Math.max(2, Math.round(pR * baseAtmosFrac * atmosDmgScale)) : 0;
    let atmosColor = starCfg ? starCfg.corona : isT1b ? pal.t1AtmosHot : isT1c ? pal.t1cAtmos : isT1d ? pal.t1dAtmos : isT1e ? pal.t1eAtmos : isT1f ? pal.t1fAtmos : isT1g ? pal.t1fAtmos : bandExCfg ? bandExCfg.atmos : isAdranos ? pal.ignisAtmos : isMachine ? pal.machAtmos : isPersephone ? pal.persAtmos : isNyx ? pal.nyxAtmos : isGhost ? pal.ghostAtmos : isMiller ? pal.millerAtmos : isMann ? pal.mannAtmos : isOwEmber ? pal.emberAtmos : isOwHearth ? pal.hearthAtmos : isOwBrittle ? pal.brittleAtmos : isOwGiants ? pal.giantsAtmos : isOwBramble ? pal.brambleAtmos : terraExCfg ? terraExCfg.atmos : craterExCfg ? pal.k186dAtmos : isVenus ? pal.venusAtmos : isMars ? pal.marsAtmos : isJupiter ? pal.jupAtmos : isSaturn ? pal.satAtmos : isUranus ? pal.uraAtmos : isNeptune ? pal.nepAtmos : isPluto ? pal.pluAtmos : pal.atmos;
    if (!starCfg && activeDmg && activeDmg.hasAny) {
      if (globalFreeze > globalBurn && globalFreeze > 0.03) {
        atmosColor = mixRgb(atmosColor, [196, 244, 255], clamp(globalFreeze * 2.4, 0, 0.88));
      } else if (globalBurn > 0.02 || globalHeat > 0.03) {
        const scorchMix = clamp(globalBurn * 2.3 + globalHeat * 0.85, 0, 0.90);
        const scorchCol = activeBodyClass === 'machine'
          ? [98, 232, 255]
          : activeBodyClass === 'persephone'
            ? [244, 96, 255]
            : activeBodyClass === 'ghost'
              ? [106, 255, 222]
              : globalHeat > 0.22 ? [255, 118, 42] : [178, 62, 34];
        atmosColor = mixRgb(atmosColor, scorchCol, scorchMix);
      }
    }
    const solarT = state.time * (0.24 + settings.cloudWind * 0.65);

    if (isBlackHole || starRemnantBH) {
      this.drawGargantua(pal, settings, pR, pCx, pCy, cosVY, sinVY, cosP, sinP, cosT, sinT, state.earthSpin * (starRemnantBH ? 2.4 : 1), solarT, weapons ? Math.max(starRemnantBH ? 0.45 : 0, weapons.bhSurge) : 0);
    } else if (isCooper) {
      this.drawCooperStation(pal, settings, pR, pCx, pCy, cosVY, sinVY, cosP, sinP, cosT, sinT, state.earthSpin, sunWx, sunWy, sunWz);
    } else if (isRingworld) {
      this.drawRingworld(pal, settings, pR, pCx, pCy, cosVY, sinVY, cosP, sinP, cosT, sinT, state.earthSpin, solarT);
    } else if (isStarworld) {
      this.drawStarworld(pal, settings, pR, pCx, pCy, cosVY, sinVY, cosP, sinP, cosT, sinT, state.earthSpin, sunWx, sunWy, sunWz);
    } else if (isCube) {
      this.drawCubeWorld(pal, settings, pR, pCx, pCy, cosVY, sinVY, cosP, sinP, cosT, sinT, state.earthSpin, sunWx, sunWy, sunWz);
    } else if (isTorus) {
      this.drawTorusWorld(pal, settings, pR, pCx, pCy, cosVY, sinVY, cosP, sinP, cosT, sinT, state.earthSpin, sunWx, sunWy, sunWz);
    }

    const outerR = pR + atmosPad;
    const outerRSq = outerR * outerR;
    const pRSq = pR * pR;

    const useSphereLoop = pVisible && !isCustomShape;
    const minX = useSphereLoop ? Math.max(0, Math.floor(pCx - outerR)) : 1;
    const maxX = useSphereLoop ? Math.min(bw - 1, Math.ceil(pCx + outerR)) : 0;
    const minY = useSphereLoop ? Math.max(0, Math.floor(pCy - outerR)) : 1;
    const maxY = useSphereLoop ? Math.min(bh - 1, Math.ceil(pCy + outerR)) : 0;

    const { land, elev, biome, city } = earthMap;
    const seaShift = settings.seaLevel * 0.015;
    const bands = Math.max(2, settings.shadingBands);

    // 3. Per-pixel 3D Raycasted Planet Sphere
    for (let py = minY; py <= maxY; py++) {
      const dy = -(py + 0.5 - pCy);
      const dySq = dy * dy;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const dx = px + 0.5 - pCx;
        const rSq = dx * dx + dySq;
        if (rSq > outerRSq) continue;

        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;

        // Outer Limb: Animated Corona & Prominence Loops (Stars) or Atmospheric Halo (Planets)
        if (rSq > pRSq) {
          if (!hasAtmos) continue;
          if (starCfg) {
            const rLimb = Math.sqrt(rSq);
            const distNorm = (rLimb - pR) / atmosPad;
            const lx = dx / rLimb;
            const ly = dy / rLimb;
            const lwy = ly * cosP;
            const lwz1 = -ly * sinP;
            const lwx = lx * cosVY + lwz1 * sinVY;
            const lwz = -lx * sinVY + lwz1 * cosVY;
            const lex0 = lwx * cosT - lwy * sinT;
            const ley0 = lwx * sinT + lwy * cosT;
            const lex = lex0 * cosS + lwz * sinS;
            const lez = -lex0 * sinS + lwz * cosS;
            const ley = ley0;

            const loopWave = noise3D(lex * 5.2 + solarT * 0.35, ley * 5.2 - solarT * 0.2, lez * 5.2);
            const loopHeight = starCfg.loopH + Math.max(0, loopWave - 0.40) * 0.75;
            const loopBand = Math.exp(-Math.pow((distNorm - loopHeight) / 0.074, 2));
            const flareMask = clamp((loopWave - 0.54) * 5.5, 0, 1);
            const prom = loopBand * flareMask;

            const plume = fbmCloud3D(lex * 2.8 - distNorm * 0.85 - solarT * 0.22, ley * 2.8 + solarT * 0.14, lez * 2.8, 2);
            const innerHalo = Math.pow(clamp(1 - distNorm, 0, 1), 1.72);
            const streamer = Math.pow(clamp(1 - distNorm, 0, 1), 1.1) * clamp((plume - 0.29) * 2.2, 0, 1);
            const totalGlow = clamp(innerHalo * 0.70 + streamer * 0.60 + prom * starCfg.promGain, 0, 1.2);

            if (totalGlow + bayer * 0.22 > 0.13) {
              const targetCol = (prom > 0.36 || totalGlow > 0.80)
                ? starCfg.bright
                : totalGlow > 0.42
                  ? starCfg.corona
                  : starCfg.rim;
              const mix = clamp(totalGlow * 0.9, 0.12, 0.96);
              const [sr, sg, sb] = pal.spaceBg;
              u32[rowOff + px] = packABGR(
                Math.round(sr + (targetCol[0] - sr) * mix),
                Math.round(sg + (targetCol[1] - sg) * mix),
                Math.round(sb + (targetCol[2] - sb) * mix)
              );
              zBuf[rowOff + px] = pFz;
            }
            continue;
          }

          const dist = Math.sqrt(rSq) - pR;
          let effRim = 1 - dist / atmosPad;
          const limbx = dx / pR;
          const limby = dy / pR;
          let limbNdotL = settings.lighting
            ? clamp((limbx * sunVx + limby * sunVy + sunVz * 0.25) * 0.75 + 0.52, 0.08, 1)
            : 0.85;

          let pxAtmosCol = atmosColor;
          let plumeBoost = 0;

          if (activeDmg && activeDmg.hasAny) {
            const rLimb = Math.sqrt(rSq);
            const lx = dx / rLimb;
            const ly = dy / rLimb;
            const sampleLimbDmg = (nxS, nyS, nzS) => {
              const swy = nyS * cosP + nzS * sinP;
              const swz1 = -nyS * sinP + nzS * cosP;
              const swx = nxS * cosVY + swz1 * sinVY;
              const swz = -nxS * sinVY + swz1 * cosVY;
              const sex0 = swx * cosT - swy * sinT;
              const sey = swx * sinT + swy * cosT;
              const sex = sex0 * cosS + swz * sinS;
              const sez = -sex0 * sinS + swz * cosS;
              const sLat = Math.asin(clamp(sey, -1, 1));
              const sLon = Math.atan2(sex, sez);
              const sdX = ((Math.floor((sLon / (Math.PI * 2) + 0.5) * DMG_W) % DMG_W) + DMG_W) % DMG_W;
              const sdY = clamp(Math.floor((0.5 - sLat / Math.PI) * DMG_H), 0, DMG_H - 1);
              return [sdY * DMG_W + sdX, sex, sey, sez];
            };

            const [dI0, lex, ley, lez] = sampleLimbDmg(lx, ly, 0);
            const [dIFwd] = sampleLimbDmg(lx * 0.92, ly * 0.92, 0.39);
            const bLoc = Math.max(activeDmg.burn[dI0], activeDmg.burn[dIFwd]);
            const hLoc = Math.max(activeDmg.heat[dI0], activeDmg.heat[dIFwd]);
            const fLoc = Math.max(activeDmg.freeze[dI0], activeDmg.freeze[dIFwd]);
            const cLoc = Math.max(activeDmg.crack[dI0], activeDmg.crack[dIFwd]);

            if (activeBodyClass !== 'gas' && activeBodyClass !== 'ghost' && (bLoc > 0.22 || cLoc > 0.28)) {
              // Stripped vacuum gap: no floating atmosphere arc over blasted/carved solid horizon!
              continue;
            }
            if (bLoc > 0.08 && activeBodyClass !== 'gas' && activeBodyClass !== 'ghost') {
              effRim *= clamp(1 - (bLoc - 0.08) / 0.14, 0, 1);
            }

            if (fLoc > 0.14 && fLoc > bLoc * 0.8) {
              pxAtmosCol = mixRgb(pxAtmosCol, [202, 246, 255], clamp(fLoc * 1.1, 0, 0.92));
              plumeBoost = fLoc * 0.25;
            } else if (hLoc > 0.12 || bLoc > 0.12) {
              const hotCol = activeBodyClass === 'machine'
                ? [116, 244, 255]
                : activeBodyClass === 'crystal'
                  ? [164, 248, 255]
                  : activeBodyClass === 'persephone'
                    ? [248, 96, 255]
                    : activeBodyClass === 'ghost'
                      ? [112, 255, 224]
                      : hLoc > 0.34 ? [255, 198, 92] : [238, 86, 36];
              const plumeWave = noise3D(lex * 7.2 - solarT * 0.5, ley * 7.2, lez * 7.2);
              const plumeIntensity = clamp(hLoc * 0.95 + bLoc * 0.55 + (plumeWave - 0.4) * 0.35, 0, 1);
              pxAtmosCol = mixRgb(pxAtmosCol, hotCol, plumeIntensity);
              plumeBoost = hLoc * 0.78 + Math.min(1.0, bLoc) * 0.24;
            }
          }

          limbNdotL = clamp(limbNdotL + plumeBoost, 0.08, 1.25);
          const dmgAtten = (activeDmg && activeDmg.hasAny && globalFreeze <= globalBurn)
            ? clamp(1 - dmgFrac * 1.15 + globalHeat * 0.30, 0.05, 1.0)
            : 1.0;
          const glow = effRim * limbNdotL * dmgAtten;
          if (glow + bayer * 0.25 > 0.28) {
            const blend = clamp(glow * 0.72, 0.18, 0.90);
            const [ar, ag, ab] = pxAtmosCol;
            const [sr, sg, sb] = pal.spaceBg;
            u32[rowOff + px] = packABGR(
              Math.round(sr + (ar - sr) * blend),
              Math.round(sg + (ag - sg) * blend),
              Math.round(sb + (ab - sb) * blend)
            );
            zBuf[rowOff + px] = -9.5; // Keep outer sky translucent so moons behind rim remain visible
          }
          continue;
        }

        // View-space surface normal
        const nx = dx / pR;
        const ny = dy / pR;
        const nz = Math.sqrt(Math.max(0, 1 - (dx * dx + dySq) / pRSq));
        zBuf[rowOff + px] = pFz + nz * pDepthScale;

        // View -> World Space (rotate X by +viewPitch, then Y by +viewYaw)
        const wy1 = ny * cosP + nz * sinP;
        const wz1 = -ny * sinP + nz * cosP;
        const wx = nx * cosVY + wz1 * sinVY;
        const wz = -nx * sinVY + wz1 * cosVY;
        const wy = wy1;

        // World -> Planet-Local Space (apply axial tilt & planetary spin)
        const ex0 = wx * cosT - wy * sinT;
        const ey0 = wx * sinT + wy * cosT;
        const ez0 = wz;

        const ex = ex0 * cosS + ez0 * sinS;
        const ez = -ex0 * sinS + ez0 * cosS;
        const ey = ey0;

        // Equirectangular lat/lon lookup (1024x512 crisp detail)
        const latRad = Math.asin(clamp(ey, -1, 1));
        const lonRad = Math.atan2(ex, ez);
        const latDeg = latRad * 57.2957795;

        // Sunlight in World Space (so orbiting reveals Day & Night sides!)
        const ndotl = wx * sunWx + wy * sunWy + wz * sunWz;

        if (isMercury) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * MERCURY_W;
          const v = (0.5 - latRad / Math.PI) * MERCURY_H;
          const texX = ((Math.floor(u) % MERCURY_W) + MERCURY_W) % MERCURY_W;
          const texY = clamp(Math.floor(v), 0, MERCURY_H - 1);
          const texIdx = texY * MERCURY_W + texX;

          const mElev = mercuryMap.elev[texIdx];
          const mTone = mercuryMap.tone[texIdx];
          const mRay = mercuryMap.rays[texIdx];

          let base;
          if (settings.mercuryRays && mRay > 0.34) {
            base = pal.mercRay;
          } else if (mTone > 0.68 || mElev > 0.62) {
            base = pal.mercHigh;
          } else if (mTone > 0.44) {
            base = pal.mercMid;
          } else if (mTone > 0.28) {
            base = pal.mercLow;
          } else {
            base = pal.mercDark;
          }

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          // Crater slope relief illuminated by Sun in local east/north frame
          const texXL = (texX + MERCURY_W - 1) % MERCURY_W;
          const texXR = (texX + 1) % MERCURY_W;
          const texYU = Math.max(0, texY - 1);
          const texYD = Math.min(MERCURY_H - 1, texY + 1);
          const dEdX = mercuryMap.elev[texY * MERCURY_W + texXR] - mercuryMap.elev[texY * MERCURY_W + texXL];
          const dEdY = mercuryMap.elev[texYU * MERCURY_W + texX] - mercuryMap.elev[texYD * MERCURY_W + texX];

          const hLen = Math.hypot(ex, ez) || 1;
          const sunEast = (sunEx * ez - sunEz * ex) / hLen;
          const sunNorth = sunEy;
          const craterRelief = -(dEdX * sunEast * 0.9 + dEdY * sunNorth * 0.75);
          const grain = (texHash(texX, texY) - 0.5) * 18;
          const reliefShift = settings.lighting ? clamp(craterRelief * 205 + grain, -44, 46) : clamp(grain * 0.7, -12, 12);

          r = clamp(r + reliefShift, 0, 255);
          g = clamp(g + reliefShift, 0, 255);
          bl = clamp(bl + reliefShift, 0, 255);

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.04) * 1.12, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.02 + litQ * 0.98;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isVenus) {
          let r, g, bl;
          if (settings.venusClouds) {
            // Super-rotating sulfuric chevron bands & thick haze
            const vx = ex * vCloudCos + ez * vCloudSin;
            const vz = -ex * vCloudSin + ez * vCloudCos;
            // Chevron shear pulls equatorial cloud bands ahead of poles
            const chevr = Math.cos(latRad * 2.1) * 0.65;
            const cShift = Math.cos(chevr);
            const sShift = Math.sin(chevr);
            const sx = vx * cShift + vz * sShift;
            const sz = -vx * sShift + vz * cShift;

            const swirl = fbmCloud3D(sx * 2.3, ey * 4.8, sz * 2.3, 3);
            const bandSignal = Math.sin(latRad * 9.0 + swirl * 4.5 + Math.atan2(sx, sz) * 1.0) * 0.24 + swirl * 0.82;
            const dSignal = bandSignal + bayer * 0.11;

            let cCol;
            if (dSignal > 0.66) cCol = pal.venusCloudLight;
            else if (dSignal > 0.42) cCol = pal.venusCloudMid;
            else cCol = pal.venusCloudDark;

            r = cCol[0];
            g = cCol[1];
            bl = cCol[2];

            // Atmospheric Rayleigh-like creamy limb veil across thick disk
            if (settings.atmos) {
              const limb = Math.pow(clamp(1 - nz, 0, 1), 1.6) * 0.42;
              r = Math.round(r + (pal.venusAtmos[0] - r) * limb);
              g = Math.round(g + (pal.venusAtmos[1] - g) * limb);
              bl = Math.round(bl + (pal.venusAtmos[2] - bl) * limb);
            }
          } else {
            // Magellan SAR radar mosaic: glowing golden-amber fracture filigree, bright highlands & dark plains
            const u = (lonRad / (Math.PI * 2) + 0.5) * VENUS_W;
            const v = (0.5 - latRad / Math.PI) * VENUS_H;
            const texX = ((Math.floor(u) % VENUS_W) + VENUS_W) % VENUS_W;
            const texY = clamp(Math.floor(v), 0, VENUS_H - 1);
            const texIdx = texY * VENUS_W + texX;

            const vElev = venusMap.elev[texIdx];
            const vLava = venusMap.lava[texIdx];

            let base;
            const eDither = vElev + (settings.dither ? bayer * 0.08 : 0);
            if (vLava > 0.52) base = pal.venusLava;
            else if (vLava > 0.32 || eDither > 0.68) base = pal.venusCrustHigh;
            else if (eDither > 0.45) base = pal.venusCrustMid;
            else if (eDither > 0.26) base = pal.venusCrustLow;
            else base = pal.venusCrustDark;

            r = base[0];
            g = base[1];
            bl = base[2];

            // Blend luminous radar filament veins continuously for Magellan mosaic filigree
            if (vLava > 0.16) {
              const fil = clamp((vLava - 0.16) * 1.15, 0, 0.85);
              r = Math.round(r + (pal.venusLava[0] - r) * fil);
              g = Math.round(g + (pal.venusLava[1] - g) * fil);
              bl = Math.round(bl + (pal.venusLava[2] - bl) * fil);
            }

            const texXL = (texX + VENUS_W - 1) % VENUS_W;
            const texXR = (texX + 1) % VENUS_W;
            const texYU = Math.max(0, texY - 1);
            const texYD = Math.min(VENUS_H - 1, texY + 1);
            const dEdX = venusMap.elev[texY * VENUS_W + texXR] - venusMap.elev[texY * VENUS_W + texXL];
            const dEdY = venusMap.elev[texYU * VENUS_W + texX] - venusMap.elev[texYD * VENUS_W + texX];

            const hLen = Math.hypot(ex, ez) || 1;
            const sunEast = (sunEx * ez - sunEz * ex) / hLen;
            const sunNorth = sunEy;
            const slope = -(dEdX * sunEast * 0.55 + dEdY * sunNorth * 0.45);
            const grain = (texHash(texX, texY) - 0.5) * 16;
            const shift = settings.lighting ? clamp(slope * 95 + grain, -22, 26) : clamp(grain * 0.7, -12, 12);

            r = clamp(r + shift, 0, 255);
            g = clamp(g + shift, 0, 255);
            bl = clamp(bl + shift, 0, 255);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            if (settings.venusClouds) {
              const litRaw = clamp((ndotl + 0.14) * 1.06, 0, 1);
              const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
              const surfLit = 0.06 + litQ * 0.94;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
            } else {
              // SAR radar view keeps warm amber-brown limb shading without pitch-black sky shadow cut
              const limbShade = clamp(nz * 0.65 + clamp(ndotl + 0.5, 0, 1) * 0.35 + ditherOffset * 0.4, 0.42, 1);
              const amb = pal.venusCrustDark;
              r = Math.round(amb[0] * 0.45 + (r - amb[0] * 0.45) * limbShade);
              g = Math.round(amb[1] * 0.45 + (g - amb[1] * 0.45) * limbShade);
              bl = Math.round(amb[2] * 0.45 + (bl - amb[2] * 0.45) * limbShade);
            }
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isMars) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * MARS_W;
          const v = (0.5 - latRad / Math.PI) * MARS_H;
          const texX = ((Math.floor(u) % MARS_W) + MARS_W) % MARS_W;
          const texY = clamp(Math.floor(v), 0, MARS_H - 1);
          const texIdx = texY * MARS_W + texX;

          const mElev = marsMap.elev[texIdx];
          const mDark = marsMap.dark[texIdx];
          const mIce = marsMap.ice[texIdx];

          let base;
          const mElevDither = mElev + (settings.dither ? bayer * 0.05 : 0);
          const mDarkDither = mDark + (settings.dither ? bayer * 0.10 : 0);
          if (settings.iceCaps && mIce === 1) {
            base = pal.marsIce;
          } else if (mDarkDither > 0.68) {
            base = pal.marsBasalt;
          } else if (mDarkDither > 0.42) {
            base = pal.marsRust;
          } else if (mElevDither > 0.72) {
            base = pal.marsHigh;
          } else {
            base = pal.marsOchre;
          }

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          // Steep slope shading for Valles Marineris canyon walls, Olympus Mons & southern craters
          const texXL = (texX + MARS_W - 1) % MARS_W;
          const texXR = (texX + 1) % MARS_W;
          const texYU = Math.max(0, texY - 1);
          const texYD = Math.min(MARS_H - 1, texY + 1);
          const dEdX = marsMap.elev[texY * MARS_W + texXR] - marsMap.elev[texY * MARS_W + texXL];
          const dEdY = marsMap.elev[texYU * MARS_W + texX] - marsMap.elev[texYD * MARS_W + texX];

          const hLen = Math.hypot(ex, ez) || 1;
          const sunEast = (sunEx * ez - sunEz * ex) / hLen;
          const sunNorth = sunEy;
          const slope = -(dEdX * sunEast * 0.9 + dEdY * sunNorth * 0.75);
          const grain = (texHash(texX, texY) - 0.5) * 18;
          const shift = settings.lighting ? clamp(slope * 200 + grain, -44, 44) : clamp(grain * 0.7, -12, 12);

          r = clamp(r + shift, 0, 255);
          g = clamp(g + shift, 0, 255);
          bl = clamp(bl + shift, 0, 255);

          // Martian atmospheric dust storm veil (softens dark albedo & boosts limb haze)
          const dustAmt = clamp((settings.marsDust || 0) / 100, 0, 1);
          if (dustAmt > 0.02 && !(settings.iceCaps && mIce === 1)) {
            const limbDust = settings.atmos ? Math.pow(clamp(1 - nz, 0, 1), 1.9) * 0.35 : 0;
            const dMix = clamp(dustAmt * 0.36 + limbDust * (0.4 + dustAmt), 0, 0.75);
            r = Math.round(r + (pal.marsAtmos[0] - r) * dMix);
            g = Math.round(g + (pal.marsAtmos[1] - g) * dMix);
            bl = Math.round(bl + (pal.marsAtmos[2] - bl) * dMix);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.07) * 1.1, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.03 + litQ * 0.97;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isJupiter) {
          // Slight zonal differential jet stream shear on equatorial/temperate bands via cloudDrift
          const shearLon = state.cloudDrift * 0.14 * Math.cos(latRad * 2.2);
          const u = ((lonRad + shearLon) / (Math.PI * 2) + 0.5) * JUPITER_W;
          const v = (0.5 - latRad / Math.PI) * JUPITER_H;
          const texX = ((Math.floor(u) % JUPITER_W) + JUPITER_W) % JUPITER_W;
          const texY = clamp(Math.floor(v), 0, JUPITER_H - 1);
          const texIdx = texY * JUPITER_W + texX;

          const jBand = jupiterMap.band[texIdx] + (settings.dither ? bayer * 0.14 : 0);
          const jStorm = jupiterMap.storm[texIdx];
          const jFest = jupiterMap.festoon[texIdx];

          let base;
          if (settings.jupiterStorms && jStorm > 0.36) {
            base = jStorm > 0.82 ? pal.jupSpot : jStorm > 0.62 ? pal.jupDark : pal.jupBelt;
          } else if (Math.abs(latDeg) > 61) {
            base = pal.jupPolar;
          } else if (jFest > 0.42) {
            base = pal.jupFestoon;
          } else if (jBand < -0.34) {
            base = pal.jupCream;
          } else if (jBand < 0.08) {
            base = pal.jupTan;
          } else if (jBand < 0.54) {
            base = pal.jupBelt;
          } else {
            base = pal.jupDark;
          }

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const filament = Math.sin(texY * 0.62 + bayer * 2.2) * 5.0;
          const grain = (texHash(texX, texY) - 0.5) * 14 + filament;
          r = clamp(r + grain, 0, 255);
          g = clamp(g + grain, 0, 255);
          bl = clamp(bl + grain, 0, 255);

          // Soft golden-cream Jovian limb scatter
          if (settings.atmos) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.9) * 0.34;
            r = Math.round(r + (pal.jupAtmos[0] - r) * limb);
            g = Math.round(g + (pal.jupAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.jupAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.12) * 1.06, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.05 + litQ * 0.95;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isSaturn) {
          const shearLon = state.cloudDrift * 0.10 * Math.cos(latRad * 2.0);
          const u = ((lonRad + shearLon) / (Math.PI * 2) + 0.5) * SATURN_W;
          const v = (0.5 - latRad / Math.PI) * SATURN_H;
          const texX = ((Math.floor(u) % SATURN_W) + SATURN_W) % SATURN_W;
          const texY = clamp(Math.floor(v), 0, SATURN_H - 1);
          const texIdx = texY * SATURN_W + texX;

          const sBand = saturnMap.band[texIdx] + (settings.dither ? bayer * 0.13 : 0);
          const sPolar = saturnMap.polar[texIdx];

          let base;
          if (sPolar > 0.35) base = pal.satPolar;
          else if (sBand < -0.34) base = pal.satCream;
          else if (sBand < 0.08) base = pal.satGold;
          else if (sBand < 0.48) base = pal.satBand;
          else base = pal.satDark;

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const nFilament = Math.sin(texY * 0.65 + bayer * 2.0) * 4.5;
          const grain = (texHash(texX, texY) - 0.5) * 12 + nFilament;
          r = clamp(r + grain, 0, 255);
          g = clamp(g + grain, 0, 255);
          bl = clamp(bl + grain, 0, 255);

          if (settings.atmos) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.8) * 0.36;
            r = Math.round(r + (pal.satAtmos[0] - r) * limb);
            g = Math.round(g + (pal.satAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.satAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            // Check ring shadow cast onto Saturn globe
            let ringShadow = 1.0;
            if (settings.saturnRings && Math.abs(sunEy) > 0.015) {
              const tHit = -ey / sunEy;
              if (tHit > 0) {
                const hx = ex + sunEx * tHit;
                const hz = ez + sunEz * tHit;
                const hDist = Math.hypot(hx, hz);
                if ((hDist >= 1.50 && hDist <= 1.93) || (hDist >= 2.02 && hDist <= 2.32)) {
                  ringShadow = 0.42;
                }
              }
            }

            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.12) * 1.06 * ringShadow, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.05 + litQ * 0.95;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isUranus) {
          const shearLon = state.cloudDrift * 0.14;
          const u = ((lonRad + shearLon) / (Math.PI * 2) + 0.5) * URANUS_W;
          const v = (0.5 - latRad / Math.PI) * URANUS_H;
          const texX = ((Math.floor(u) % URANUS_W) + URANUS_W) % URANUS_W;
          const texY = clamp(Math.floor(v), 0, URANUS_H - 1);
          const texIdx = texY * URANUS_W + texX;

          const uBand = uranusMap.band[texIdx] + (settings.dither ? bayer * 0.12 : 0);
          const uCloud = uranusMap.cloud[texIdx];

          let base;
          if (uCloud > 0.35) base = pal.uraCloud;
          else if (uBand < -0.45) base = pal.uraPolar;
          else if (uBand < -0.10) base = pal.uraBright;
          else if (uBand < 0.25) base = pal.uraMid;
          else base = pal.uraDeep;

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const grain = (texHash(texX, texY) - 0.5) * 10 + Math.sin(texY * 0.5) * 3.5;
          r = clamp(r + grain, 0, 255);
          g = clamp(g + grain, 0, 255);
          bl = clamp(bl + grain, 0, 255);

          if (settings.atmos) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.8) * 0.38;
            r = Math.round(r + (pal.uraAtmos[0] - r) * limb);
            g = Math.round(g + (pal.uraAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.uraAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.14) * 1.06, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.05 + litQ * 0.95;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isNeptune) {
          const shearLon = state.cloudDrift * 0.20;
          const u = ((lonRad + shearLon) / (Math.PI * 2) + 0.5) * NEPTUNE_W;
          const v = (0.5 - latRad / Math.PI) * NEPTUNE_H;
          const texX = ((Math.floor(u) % NEPTUNE_W) + NEPTUNE_W) % NEPTUNE_W;
          const texY = clamp(Math.floor(v), 0, NEPTUNE_H - 1);
          const texIdx = texY * NEPTUNE_W + texX;

          const nBand = neptuneMap.band[texIdx] + (settings.dither ? bayer * 0.14 : 0);
          const nSpot = neptuneMap.spot[texIdx];
          const nCirrus = neptuneMap.cirrus[texIdx];

          let base;
          if (settings.neptuneStorms && nCirrus > 0.34) {
            base = pal.nepCloud;
          } else if (settings.neptuneStorms && nSpot > 0.42) {
            base = pal.nepDarkSpot;
          } else if (nBand < -0.22) {
            base = pal.nepBright;
          } else if (nBand < 0.28) {
            base = pal.nepMid;
          } else {
            base = pal.nepDeep;
          }

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const nFilament = Math.sin(texY * 0.65 + bayer * 2.0) * 4.5;
          const grain = (texHash(texX, texY) - 0.5) * 12 + nFilament;
          r = clamp(r + grain, 0, 255);
          g = clamp(g + grain, 0, 255);
          bl = clamp(bl + grain, 0, 255);

          if (settings.atmos) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.8) * 0.42;
            r = Math.round(r + (pal.nepAtmos[0] - r) * limb);
            g = Math.round(g + (pal.nepAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.nepAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.14) * 1.06, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.05 + litQ * 0.95;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isPluto) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * PLUTO_W;
          const v = (0.5 - latRad / Math.PI) * PLUTO_H;
          const texX = ((Math.floor(u) % PLUTO_W) + PLUTO_W) % PLUTO_W;
          const texY = clamp(Math.floor(v), 0, PLUTO_H - 1);
          const texIdx = texY * PLUTO_W + texX;

          const pElev = plutoMap.elev[texIdx];
          const pFrost = plutoMap.frost[texIdx] + (settings.dither ? bayer * 0.14 : 0);
          const pHeart = plutoMap.heart[texIdx];

          let base;
          if (settings.plutoFrost && pHeart === 2) {
            base = pFrost > 0.74 ? pal.pluHeart : pal.pluFrost;
          } else if (settings.plutoFrost && pHeart === 1) {
            base = pFrost > 0.58 ? pal.pluFrost : pFrost > 0.18 ? pal.pluTan : pal.pluTholin;
          } else if (pFrost < -0.42) {
            base = pal.pluDark;
          } else if (pFrost < -0.06) {
            base = pal.pluTholin;
          } else if (pFrost < 0.28 || !settings.plutoFrost) {
            base = pal.pluTan;
          } else {
            base = pal.pluFrost;
          }

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const texXL = (texX + PLUTO_W - 1) % PLUTO_W;
          const texXR = (texX + 1) % PLUTO_W;
          const texYU = Math.max(0, texY - 1);
          const texYD = Math.min(PLUTO_H - 1, texY + 1);
          const dEdX = plutoMap.elev[texY * PLUTO_W + texXR] - plutoMap.elev[texY * PLUTO_W + texXL];
          const dEdY = plutoMap.elev[texYU * PLUTO_W + texX] - plutoMap.elev[texYD * PLUTO_W + texX];

          const hLen = Math.hypot(ex, ez) || 1;
          const sunEast = (sunEx * ez - sunEz * ex) / hLen;
          const sunNorth = sunEy;
          const slope = -(dEdX * sunEast * 0.9 + dEdY * sunNorth * 0.75);
          const grain = (texHash(texX, texY) - 0.5) * 18;
          const shift = settings.lighting ? clamp(slope * 188 + grain, -42, 42) : clamp(grain * 0.7, -12, 12);

          r = clamp(r + shift, 0, 255);
          g = clamp(g + shift, 0, 255);
          bl = clamp(bl + shift, 0, 255);

          // Thin icy nitrogen limb haze glow (just like New Horizons silhouette!)
          if (settings.atmos && ndotl > -0.25) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 2.1) * 0.45;
            r = Math.round(r + (pal.pluAtmos[0] - r) * limb);
            g = Math.round(g + (pal.pluAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.pluAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.06) * 1.1, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.03 + litQ * 0.97;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (starCfg) {
          // Animated 3D stellar photosphere convection + active magnetic spot groups & limb darkening
          const sw = starCfg.W;
          const sh = starCfg.H;
          const u = (lonRad / (Math.PI * 2) + 0.5) * sw;
          const v = (0.5 - latRad / Math.PI) * sh;
          const texX = ((Math.floor(u) % sw) + sw) % sw;
          const texY = clamp(Math.floor(v), 0, sh - 1);
          const texIdx = texY * sw + texX;

          const f1 = starCfg.freq1;
          const f2 = starCfg.freq2;
          const cell1 = noise3D(ex * f1 + solarT * 0.52, ey * f1 - solarT * 0.30, ez * f1 + solarT * 0.40);
          const cell2 = noise3D(ex * f2 - solarT * 0.82, ey * f2 + solarT * 0.62, ez * f2);
          const granule = cell1 * 0.64 + cell2 * 0.36;

          const coolAmt = starCfg.coolAmt || 0;
          let fSpot = 0;
          if (activeDmg && activeDmg.hasAny) {
            const dxD = ((Math.floor((lonRad / (Math.PI * 2) + 0.5) * DMG_W) % DMG_W) + DMG_W) % DMG_W;
            const dyD = clamp(Math.floor((0.5 - latRad / Math.PI) * DMG_H), 0, DMG_H - 1);
            fSpot = activeDmg.freeze[dyD * DMG_W + dxD] * 0.92;
          }
          const coolCellSpot = coolAmt > 0.04
            ? clamp(coolAmt * (noise3D(ex * 5.6 + solarT * 0.08, ey * 5.6, ez * 5.6) * 1.15 - 0.14), 0, 0.92)
            : 0;
          const spotVal = Math.max(settings.sunSpots ? starCfg.map.spot[texIdx] : 0, fSpot, coolCellSpot);
          const facVal = settings.sunSpots ? starCfg.map.facula[texIdx] : 0;

          let r, g, bl;
          if (spotVal > starCfg.spotCut) {
            [r, g, bl] = starCfg.spot;
          } else if (spotVal > starCfg.penCut) {
            const pMix = clamp((spotVal - starCfg.penCut) / Math.max(0.05, starCfg.spotCut - starCfg.penCut), 0, 1);
            r = Math.round(starCfg.rim[0] + (starCfg.spot[0] - starCfg.rim[0]) * pMix);
            g = Math.round(starCfg.rim[1] + (starCfg.spot[1] - starCfg.rim[1]) * pMix);
            bl = Math.round(starCfg.rim[2] + (starCfg.spot[2] - starCfg.rim[2]) * pMix);
          } else {
            const limbDark = Math.pow(nz, starCfg.limbPow);
            const flareBoost = facVal > 0.36 && granule > 0.47 ? facVal * 0.58 : facVal * 0.28;
            const ditherShift = settings.dither ? bayer * 0.16 : 0;
            const heat = clamp(limbDark * 0.72 + (granule - 0.45) * 0.60 + flareBoost + ditherShift, 0, 1.18);

            let base;
            if (heat > 0.83) base = starCfg.core;
            else if (heat > 0.55) base = starCfg.bright;
            else if (heat > 0.27) base = starCfg.mid;
            else base = starCfg.rim;

            r = base[0];
            g = base[1];
            bl = base[2];
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.45, 0.22);
            if (gRgb) [r, g, bl] = gRgb;
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isT1b) {
          // TRAPPIST-1b: Tidally locked magma ocean & fractured dark obsidian crust + glowing nightside lava fissures
          const u = (lonRad / (Math.PI * 2) + 0.5) * T1_W;
          const v = (0.5 - latRad / Math.PI) * T1_H;
          const texX = ((Math.floor(u) % T1_W) + T1_W) % T1_W;
          const texY = clamp(Math.floor(v), 0, T1_H - 1);
          const texIdx = texY * T1_W + texX;

          const bElev = t1bMap.elev[texIdx];
          const bLava = settings.t1Magma ? t1bMap.lava[texIdx] : 0;
          const lDither = bLava + (settings.dither ? bayer * 0.10 : 0);

          let base;
          if (lDither > 0.68) base = pal.t1LavaHot;
          else if (lDither > 0.34) base = pal.t1LavaOrange;
          else if (bElev > 0.52) base = pal.t1CrustRock;
          else base = pal.t1CrustDark;

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          if (bLava <= 0.34) {
            const texXL = (texX + T1_W - 1) % T1_W;
            const texXR = (texX + 1) % T1_W;
            const texYU = Math.max(0, texY - 1);
            const texYD = Math.min(T1_H - 1, texY + 1);
            const dEdX = t1bMap.elev[texY * T1_W + texXR] - t1bMap.elev[texY * T1_W + texXL];
            const dEdY = t1bMap.elev[texYU * T1_W + texX] - t1bMap.elev[texYD * T1_W + texX];
            const hLen = Math.hypot(ex, ez) || 1;
            const slope = -(dEdX * ((sunEx * ez - sunEz * ex) / hLen) * 0.85 + dEdY * sunEy * 0.72);
            const grain = (texHash(texX, texY) - 0.5) * 16;
            const shift = settings.lighting ? clamp(slope * 185 + grain, -36, 36) : clamp(grain * 0.6, -12, 12);
            r = clamp(r + shift, 0, 255);
            g = clamp(g + shift, 0, 255);
            bl = clamp(bl + shift, 0, 255);
          }

          if (settings.atmos && ndotl > -0.25) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.9) * 0.42;
            r = Math.round(r + (pal.t1AtmosHot[0] - r) * limb);
            g = Math.round(g + (pal.t1AtmosHot[1] - g) * limb);
            bl = Math.round(bl + (pal.t1AtmosHot[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.08) * 1.1, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const glowFloor = lDither > 0.68 ? 0.96 : lDither > 0.34 ? 0.78 : lDither > 0.16 ? 0.42 : 0.03;
            const surfLit = Math.max(glowFloor, 0.03 + litQ * 0.97);
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isT1c) {
          // TRAPPIST-1c: Scorched iron-oxide basalt basins, jagged scarps & yellow sulfur vents
          const u = (lonRad / (Math.PI * 2) + 0.5) * T1_W;
          const v = (0.5 - latRad / Math.PI) * T1_H;
          const texX = ((Math.floor(u) % T1_W) + T1_W) % T1_W;
          const texY = clamp(Math.floor(v), 0, T1_H - 1);
          const texIdx = texY * T1_W + texX;

          const cDark = t1cMap.dark[texIdx] + (settings.dither ? bayer * 0.09 : 0);
          const cRay = settings.mercuryRays ? t1cMap.rays[texIdx] : 0;

          let base;
          if (cRay > 0.36) base = pal.t1cSulfur;
          else if (cDark > 0.66) base = pal.t1cDark;
          else if (cDark > 0.46) base = pal.t1cLow;
          else if (cDark > 0.25) base = pal.t1cMid;
          else base = pal.t1cHigh;

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const texXL = (texX + T1_W - 1) % T1_W;
          const texXR = (texX + 1) % T1_W;
          const texYU = Math.max(0, texY - 1);
          const texYD = Math.min(T1_H - 1, texY + 1);
          const dEdX = t1cMap.elev[texY * T1_W + texXR] - t1cMap.elev[texY * T1_W + texXL];
          const dEdY = t1cMap.elev[texYU * T1_W + texX] - t1cMap.elev[texYD * T1_W + texX];
          const hLen = Math.hypot(ex, ez) || 1;
          const slope = -(dEdX * ((sunEx * ez - sunEz * ex) / hLen) * 0.9 + dEdY * sunEy * 0.75);
          const grain = (texHash(texX, texY) - 0.5) * 18;
          const shift = settings.lighting ? clamp(slope * 195 + grain, -42, 42) : clamp(grain * 0.6, -12, 12);

          r = clamp(r + shift, 0, 255);
          g = clamp(g + shift, 0, 255);
          bl = clamp(bl + shift, 0, 255);

          const dustAmt = clamp((settings.marsDust || 0) / 100, 0, 1);
          if (dustAmt > 0.02) {
            const limb = settings.atmos ? Math.pow(clamp(1 - nz, 0, 1), 1.8) * 0.36 : 0;
            const dMix = clamp(dustAmt * 0.32 + limb, 0, 0.72);
            r = Math.round(r + (pal.t1cAtmos[0] - r) * dMix);
            g = Math.round(g + (pal.t1cAtmos[1] - g) * dMix);
            bl = Math.round(bl + (pal.t1cAtmos[2] - bl) * dMix);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.08) * 1.1, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.03 + litQ * 0.97;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isT1d) {
          // TRAPPIST-1d: Scorched desert dayside, twilight meltwater canyons & frozen glacier night hemisphere
          const u = (lonRad / (Math.PI * 2) + 0.5) * T1_W;
          const v = (0.5 - latRad / Math.PI) * T1_H;
          const texX = ((Math.floor(u) % T1_W) + T1_W) % T1_W;
          const texY = clamp(Math.floor(v), 0, T1_H - 1);
          const texIdx = texY * T1_W + texX;

          const dZone = t1dMap.zone[texIdx] + (settings.dither ? bayer * 0.12 : 0);
          let base;
          if (settings.iceCaps && dZone < -0.34) base = pal.t1dIceFrost;
          else if (settings.iceCaps && dZone < -0.14) base = pal.t1dIceDeep;
          else if (dZone < 0.06) base = pal.t1dMelt;
          else if (dZone < 0.38) base = pal.t1dRock;
          else base = pal.t1dDesert;

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const texXL = (texX + T1_W - 1) % T1_W;
          const texXR = (texX + 1) % T1_W;
          const texYU = Math.max(0, texY - 1);
          const texYD = Math.min(T1_H - 1, texY + 1);
          const dEdX = t1dMap.elev[texY * T1_W + texXR] - t1dMap.elev[texY * T1_W + texXL];
          const dEdY = t1dMap.elev[texYU * T1_W + texX] - t1dMap.elev[texYD * T1_W + texX];
          const hLen = Math.hypot(ex, ez) || 1;
          const slope = -(dEdX * ((sunEx * ez - sunEz * ex) / hLen) * 0.85 + dEdY * sunEy * 0.72);
          const grain = (texHash(texX, texY) - 0.5) * 16;
          const shift = settings.lighting ? clamp(slope * 175 + grain, -36, 36) : clamp(grain * 0.6, -10, 10);
          r = clamp(r + shift, 0, 255);
          g = clamp(g + shift, 0, 255);
          bl = clamp(bl + shift, 0, 255);

          if (settings.clouds) {
            const cxRotated = ex * cloudCos + ez * cloudSin;
            const czRotated = -ex * cloudSin + ez * cloudCos;
            const rawC = fbmCloud3D(cxRotated * 3.4, ey * 3.4, czRotated * 3.4, 2);
            const termBand = Math.exp(-Math.pow((dZone - 0.04) / 0.36, 2));
            if (rawC * termBand + bayer * 0.09 > 0.36) {
              const cBase = rawC > 0.62 ? pal.cloudLight : pal.cloudDark;
              [r, g, bl] = cBase;
            }
          }

          if (settings.atmos && ndotl > -0.15) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.9) * 0.40;
            r = Math.round(r + (pal.t1dAtmos[0] - r) * limb);
            g = Math.round(g + (pal.t1dAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.t1dAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.08) * 1.1, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.04 + litQ * 0.96;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isT1e) {
          // TRAPPIST-1e: Sunlit ocean eyeball, red-dwarf flora islands & thick glacial night hemisphere
          const u = (lonRad / (Math.PI * 2) + 0.5) * T1_W;
          const v = (0.5 - latRad / Math.PI) * T1_H;
          const texX = ((Math.floor(u) % T1_W) + T1_W) % T1_W;
          const texY = clamp(Math.floor(v), 0, T1_H - 1);
          const texIdx = texY * T1_W + texX;

          const eVal = t1eMap.elev[texIdx];
          const isIce = settings.iceCaps && t1eMap.ice[texIdx] === 1;
          const isLand = t1eMap.land[texIdx] === 1;
          const isWater = !isIce && (isLand ? (seaShift > 0.04 && eVal < 0.42 + seaShift) : !(seaShift < -0.04 && eVal > 0.22 + seaShift));

          let base;
          if (isIce) {
            base = eVal > 0.64 ? pal.t1eFrost : pal.t1eIce;
          } else if (isWater) {
            base = eVal > 0.24 ? pal.t1eShallow : pal.t1eOcean;
          } else {
            base = eVal < 0.48 ? pal.t1eCoast : pal.t1eFlora;
          }

          let r = base[0];
          let g = base[1];
          let bl = base[2];
          const grain = (texHash(texX, texY) - 0.5) * 14;

          if (!isWater) {
            const texXR = (texX + 1) % T1_W;
            const texYD = Math.min(T1_H - 1, texY + 1);
            const slope = (eVal - t1eMap.elev[texY * T1_W + texXR]) * 2.5 + (eVal - t1eMap.elev[texYD * T1_W + texX]) * 1.5;
            const shift = settings.lighting ? clamp(slope * 55 + grain, -28, 28) : clamp(grain * 0.6, -10, 10);
            r = clamp(r + shift, 0, 255);
            g = clamp(g + shift, 0, 255);
            bl = clamp(bl + shift, 0, 255);
          } else if (settings.lighting && ndotl > 0.68 && (ndotl - 0.68) * 2.8 + bayer * 0.45 > 0.58) {
            r = Math.min(255, r + 52);
            g = Math.min(255, g + 44);
            bl = Math.min(255, bl + 56);
          }

          if (settings.clouds) {
            const cxRotated = ex * cloudCos + ez * cloudSin;
            const czRotated = -ex * cloudSin + ez * cloudCos;
            const rawC = fbmCloud3D(cxRotated * 3.1, ey * 3.1, czRotated * 3.1, settings.cloudDetail);
            if (rawC + bayer * 0.09 > 0.60) {
              const cBase = rawC > 0.74 ? pal.cloudLight : pal.cloudDark;
              [r, g, bl] = cBase;
            }
          }

          if (settings.atmos && ndotl > -0.15) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.8) * 0.44;
            r = Math.round(r + (pal.t1eAtmos[0] - r) * limb);
            g = Math.round(g + (pal.t1eAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.t1eAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.08) * 1.08, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.04 + litQ * 0.96;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isT1f) {
          // TRAPPIST-1f: Frozen Sea-Ice Eyeball with cracked sub-stellar turquoise leads & thick white glacier night
          const u = (lonRad / (Math.PI * 2) + 0.5) * T1_W;
          const v = (0.5 - latRad / Math.PI) * T1_H;
          const texX = ((Math.floor(u) % T1_W) + T1_W) % T1_W;
          const texY = clamp(Math.floor(v), 0, T1_H - 1);
          const texIdx = texY * T1_W + texX;

          const sVal = t1fMap.iceState[texIdx] + (settings.dither ? bayer * 0.12 : 0);
          let base;
          if (sVal < -0.22) base = pal.t1fSea;
          else if (sVal < 0.14) base = pal.t1fLead;
          else if (!settings.iceCaps || sVal < 0.48) base = pal.t1fSlate;
          else base = pal.t1fIce;

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          if (sVal >= 0.14) {
            const texXL = (texX + T1_W - 1) % T1_W;
            const texXR = (texX + 1) % T1_W;
            const texYU = Math.max(0, texY - 1);
            const texYD = Math.min(T1_H - 1, texY + 1);
            const dEdX = t1fMap.elev[texY * T1_W + texXR] - t1fMap.elev[texY * T1_W + texXL];
            const dEdY = t1fMap.elev[texYU * T1_W + texX] - t1fMap.elev[texYD * T1_W + texX];
            const hLen = Math.hypot(ex, ez) || 1;
            const slope = -(dEdX * ((sunEx * ez - sunEz * ex) / hLen) * 0.85 + dEdY * sunEy * 0.72);
            const grain = (texHash(texX, texY) - 0.5) * 14;
            const shift = settings.lighting ? clamp(slope * 165 + grain, -34, 34) : clamp(grain * 0.6, -10, 10);
            r = clamp(r + shift, 0, 255);
            g = clamp(g + shift, 0, 255);
            bl = clamp(bl + shift, 0, 255);
          }

          if (settings.clouds) {
            const cxRotated = ex * cloudCos + ez * cloudSin;
            const czRotated = -ex * cloudSin + ez * cloudCos;
            const rawC = fbmCloud3D(cxRotated * 3.0, ey * 3.0, czRotated * 3.0, 2);
            if (rawC + bayer * 0.09 > 0.63) {
              const cBase = rawC > 0.76 ? pal.cloudLight : pal.cloudDark;
              [r, g, bl] = cBase;
            }
          }

          if (settings.atmos && ndotl > -0.15) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.8) * 0.42;
            r = Math.round(r + (pal.t1fAtmos[0] - r) * limb);
            g = Math.round(g + (pal.t1fAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.t1fAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.08) * 1.1, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.04 + litQ * 0.96;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isT1g) {
          // TRAPPIST-1g: Europa-style Cryo-Shell criss-crossed by cryo-tectonic lineae & deep impact basins
          const u = (lonRad / (Math.PI * 2) + 0.5) * T1_W;
          const v = (0.5 - latRad / Math.PI) * T1_H;
          const texX = ((Math.floor(u) % T1_W) + T1_W) % T1_W;
          const texY = clamp(Math.floor(v), 0, T1_H - 1);
          const texIdx = texY * T1_W + texX;

          const lVal = settings.plutoFrost ? t1gMap.lineae[texIdx] : 0;
          const cVal = t1gMap.chaos[texIdx] + (settings.dither ? bayer * 0.12 : 0);

          let base;
          if (lVal > 0.34) base = pal.t1gLine;
          else if (cVal < -0.35) base = pal.t1gDeep;
          else if (cVal < 0.12) base = pal.t1gChaos;
          else base = pal.t1gIce;

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const texXL = (texX + T1_W - 1) % T1_W;
          const texXR = (texX + 1) % T1_W;
          const texYU = Math.max(0, texY - 1);
          const texYD = Math.min(T1_H - 1, texY + 1);
          const dEdX = t1gMap.elev[texY * T1_W + texXR] - t1gMap.elev[texY * T1_W + texXL];
          const dEdY = t1gMap.elev[texYU * T1_W + texX] - t1gMap.elev[texYD * T1_W + texX];
          const hLen = Math.hypot(ex, ez) || 1;
          const slope = -(dEdX * ((sunEx * ez - sunEz * ex) / hLen) * 0.85 + dEdY * sunEy * 0.72);
          const grain = (texHash(texX, texY) - 0.5) * 16;
          const shift = settings.lighting ? clamp(slope * 180 + grain, -36, 36) : clamp(grain * 0.6, -10, 10);
          r = clamp(r + shift, 0, 255);
          g = clamp(g + shift, 0, 255);
          bl = clamp(bl + shift, 0, 255);

          if (settings.atmos && ndotl > -0.15) {
            const limb = Math.pow(clamp(1 - nz, 0, 1), 1.9) * 0.38;
            r = Math.round(r + (pal.t1fAtmos[0] - r) * limb);
            g = Math.round(g + (pal.t1fAtmos[1] - g) * limb);
            bl = Math.round(bl + (pal.t1fAtmos[2] - bl) * limb);
          }

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.08) * 1.1, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.04 + litQ * 0.96;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isT1h) {
          // TRAPPIST-1h: Outer icy dwarf snowball world with frost highlands & dense cratered regolith
          const u = (lonRad / (Math.PI * 2) + 0.5) * T1_W;
          const v = (0.5 - latRad / Math.PI) * T1_H;
          const texX = ((Math.floor(u) % T1_W) + T1_W) % T1_W;
          const texY = clamp(Math.floor(v), 0, T1_H - 1);
          const texIdx = texY * T1_W + texX;

          const hTone = t1hMap.tone[texIdx] + (settings.dither ? bayer * 0.12 : 0);
          let base;
          if (settings.iceCaps && hTone > 0.68) base = pal.t1hFrost;
          else if (hTone > 0.46) base = pal.t1hMid;
          else if (hTone > 0.28) base = pal.t1hLow;
          else base = pal.t1hDark;

          let r = base[0];
          let g = base[1];
          let bl = base[2];

          const texXL = (texX + T1_W - 1) % T1_W;
          const texXR = (texX + 1) % T1_W;
          const texYU = Math.max(0, texY - 1);
          const texYD = Math.min(T1_H - 1, texY + 1);
          const dEdX = t1hMap.elev[texY * T1_W + texXR] - t1hMap.elev[texY * T1_W + texXL];
          const dEdY = t1hMap.elev[texYU * T1_W + texX] - t1hMap.elev[texYD * T1_W + texX];
          const hLen = Math.hypot(ex, ez) || 1;
          const slope = -(dEdX * ((sunEx * ez - sunEz * ex) / hLen) * 0.9 + dEdY * sunEy * 0.75);
          const grain = (texHash(texX, texY) - 0.5) * 18;
          const shift = settings.lighting ? clamp(slope * 200 + grain, -42, 42) : clamp(grain * 0.7, -12, 12);
          r = clamp(r + shift, 0, 255);
          g = clamp(g + shift, 0, 255);
          bl = clamp(bl + shift, 0, 255);

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }

          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litRaw = clamp((ndotl + 0.06) * 1.12, 0, 1);
            const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.03 + litQ * 0.97;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }

          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (craterExCfg) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;

          const cMap = craterExCfg.map;
          const eV = cMap.elev[texIdx];
          const dV = cMap.dark[texIdx];
          const rV = (craterExCfg.hasRays && settings.mercuryRays) ? cMap.rays[texIdx] : 0;
          const tone = clamp(eV - dV * 0.30 + (settings.dither ? bayer * 0.12 : 0), 0, 1);

          const base = rV > 0.30 ? craterExCfg.ray : tone > 0.62 ? craterExCfg.high : tone > 0.42 ? craterExCfg.mid : tone > 0.24 ? craterExCfg.low : craterExCfg.dark;
          let r = base[0], g = base[1], bl = base[2];

          const dEdX = cMap.elev[texY * EX_W + ((texX + 2) % EX_W)] - cMap.elev[texY * EX_W + ((texX - 2 + EX_W) % EX_W)];
          const dEdY = cMap.elev[Math.max(0, texY - 2) * EX_W + texX] - cMap.elev[Math.min(EX_H - 1, texY + 2) * EX_W + texX];
          const hLen = Math.hypot(ex, ez) || 1;
          const slope = -(dEdX * ((sunEx * ez - sunEz * ex) / hLen) * 0.9 + dEdY * sunEy * 0.75);
          const grain = (texHash(texX, texY) - 0.5) * 16;
          const shift = settings.lighting ? clamp(slope * 185 + grain, -38, 38) : clamp(grain * 0.7, -12, 12);
          r = clamp(r + shift, 0, 255);
          g = clamp(g + shift, 0, 255);
          bl = clamp(bl + shift, 0, 255);

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          if (settings.lighting) {
            const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;
            const litQ = clamp(Math.round((clamp((ndotl + 0.05) * 1.12, 0, 1) + ditherOffset) * bands) / bands, 0, 1);
            const surfLit = 0.03 + litQ * 0.97;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (bandExCfg) {
          const shearMag = ((settings.jupShear ?? 50) / 100) * 0.60;
          const jetCurve = bandExCfg.mode === 'chevron' ? Math.abs(latRad) * 3.8 : Math.cos(latRad * 8.5);
          const uShift = lonRad + (state.cloudDrift - state.earthSpin * 0.08) * (0.32 + shearMag * jetCurve * 0.35);
          const u = ((uShift / (Math.PI * 2) + 0.5) % 1 + 1) % 1 * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;

          const bVal = clamp(bandExCfg.map.band[texIdx] + (settings.dither ? bayer * 0.14 : 0), -1, 1);
          const sVal = settings.jupiterStorms ? bandExCfg.map.storm[texIdx] : 0;
          const polarAurora = bandExCfg.polarAurora && Math.abs(latDeg) > 64 && Math.sin(lonRad * 5.0 + state.cloudDrift * 2.0 + bVal * 3.0) > 0.18;
          const base = polarAurora
            ? bandExCfg.polarAurora
            : sVal > 0.28
              ? bandExCfg.spot
              : Math.abs(latDeg) > 66
                ? (bVal > 0.25 ? bandExCfg.dark : bandExCfg.band)
                : bVal < -0.14 ? bandExCfg.cream : bVal < 0.14 ? bandExCfg.gold : bVal < 0.44 ? bandExCfg.band : bandExCfg.dark;
          let r = base[0], g = base[1], bl = base[2];
          const grain = (texHash(texX, texY) - 0.5) * 14;
          r = clamp(r + grain, 0, 255); g = clamp(g + grain, 0, 255); bl = clamp(bl + grain, 0, 255);

          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          if (settings.lighting && !polarAurora) {
            const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
            const surfLit = 0.04 + litQ * 0.96;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
            if (bandExCfg.hotNight && bVal > 0.16 && ndotl < 0.12) {
              const ember = clamp((-ndotl + 0.12) * 0.55 * bVal, 0, 0.45);
              r = Math.min(255, Math.round(r + 255 * ember));
              g = Math.min(255, Math.round(g + 128 * ember));
            }
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isAdranos) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const mElev = exMap.elev[texIdx];
          const mLava = settings.t1Magma ? exMap.lava[texIdx] : 0;

          let r, g, bl;
          if (mLava > 0.28) {
            const pulse = 0.80 + 0.20 * Math.sin(solarT * 2.5 + texX * 0.14);
            const base = mLava * pulse > 0.65 ? pal.ignisLavaHot : pal.ignisLava;
            [r, g, bl] = base;
          } else {
            const base = mElev > 0.52 ? pal.ignisRock : pal.ignisDark;
            [r, g, bl] = base;
            if (settings.lighting) {
              const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
              const surfLit = 0.06 + litQ * 0.94;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
            }
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isMachine) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const pVal = exMap.plate[texIdx];
          const cVal = exMap.circuit[texIdx];
          const kVal = exMap.core[texIdx];
          const pulse = 0.75 + 0.25 * Math.sin(solarT * 3.0 + lonRad * 4);

          let r, g, bl;
          if (kVal > 0.24) {
            [r, g, bl] = pal.machCore;
          } else if (cVal * pulse > 0.42) {
            [r, g, bl] = pal.machCircuit;
          } else {
            const base = pVal > 0.62 ? pal.machPlate : pVal > 0.30 ? pal.machArmor : pal.machDark;
            [r, g, bl] = base;
            if (settings.lighting) {
              const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
              const surfLit = 0.06 + litQ * 0.94;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
            }
          }
          // Cyan Hexagonal Energy Forcefield Rim (Solar Smash Machine World shield)
          if (settings.atmos && nz < 0.46) {
            const hex = Math.abs(Math.sin(ex * 18 + ey * 10)) * Math.abs(Math.cos(ez * 18 - ey * 10));
            const shield = clamp((0.46 - nz) * 1.6 * (0.45 + hex * 0.8), 0, 0.75);
            r = Math.round(r + (pal.machCircuit[0] - r) * shield);
            g = Math.round(g + (pal.machCircuit[1] - g) * shield);
            bl = Math.round(bl + (pal.machCircuit[2] - bl) * shield);
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isPersephone) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const pElev = exMap.elev[texIdx];
          const pLand = exMap.land[texIdx];
          const pGlow = exMap.glow[texIdx];

          let r, g, bl;
          if (pGlow > 0.85 && (!settings.lighting || ndotl < 0.14)) {
            [r, g, bl] = pal.persAtmos; // Luminous alien nightside megacities
          } else if (pGlow > 0.55) {
            [r, g, bl] = pal.persGlow; // Glowing teal flora/coastal reefs
          } else {
            const base = pLand
              ? (pElev > 0.62 ? pal.persFlora : pal.persRock)
              : ((pElev - seaShift) > 0.24 ? pal.persShallow : pal.persOcean);
            [r, g, bl] = base;
            let cloudDensity = 0;
            if (settings.clouds && settings.cloudCover > 0) {
              const cxp = ex * cloudCos + ez * cloudSin;
              const czp = -ex * cloudSin + ez * cloudCos;
              const raw = fbmCloud3D(cxp * cloudScale, ey * cloudScale, czp * cloudScale, 2);
              cloudDensity = clamp((raw - cloudThreshold) / 0.34, 0, 1);
            }
            if (settings.lighting) {
              const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
              if (cloudDensity > 0.32) {
                const cBase = cloudDensity > 0.60 ? pal.cloudLight : pal.cloudDark;
                const cLit = 0.08 + litQ * 0.92;
                r = Math.round(pal.nightTint[0] + (cBase[0] - pal.nightTint[0]) * cLit);
                g = Math.round(pal.nightTint[1] + (cBase[1] - pal.nightTint[1]) * cLit);
                bl = Math.round(pal.nightTint[2] + (cBase[2] - pal.nightTint[2]) * cLit);
              } else {
                const sLit = 0.06 + litQ * 0.94;
                r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
                g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
                bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
              }
            } else if (cloudDensity > 0.32) {
              const cBase = cloudDensity > 0.60 ? pal.cloudLight : pal.cloudDark;
              [r, g, bl] = cBase;
            }
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isGhost) {
          const uShift = lonRad + state.cloudDrift * 0.45;
          const u = ((uShift / (Math.PI * 2) + 0.5) % 1 + 1) % 1 * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = Math.floor(u) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const wVal = exMap.wisp[texIdx];
          const cVal = exMap.core[texIdx];
          const rim = clamp(1 - nz, 0, 1);
          const ecto = clamp(wVal * 0.72 + rim * 0.45 + (settings.dither ? bayer * 0.14 : 0), 0, 1);
          const base = cVal > 0.45 || ecto > 0.78 ? pal.ghostGlow : ecto > 0.52 ? pal.ghostWisp : ecto > 0.30 ? pal.ghostDeep : pal.ghostVoid;
          let [r, g, bl] = base;
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isNyx) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const fVal = exMap.facet[texIdx];
          const rVal = exMap.ridge[texIdx];
          const tone = clamp(fVal + (settings.dither ? bayer * 0.12 : 0), 0, 1);
          const base = rVal > 0.42 ? pal.nyxFacet : tone > 0.62 ? pal.nyxFacet : tone > 0.38 ? pal.nyxTeal : tone > 0.20 ? pal.nyxDeep : pal.nyxDark;
          let r = base[0], g = base[1], bl = base[2];
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          if (settings.lighting) {
            const litQ = clamp(Math.round((clamp((ndotl + 0.08) * 1.15, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
            const surfLit = 0.05 + litQ * 0.95;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (terraExCfg) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const tMap = terraExCfg.map;
          const tElev = tMap.elev[texIdx];
          const tLand = tMap.land[texIdx];
          const tIce = tMap.ice[texIdx];

          let base;
          if (settings.iceCaps && tIce) base = terraExCfg.ice;
          else if (tLand) base = tElev > 0.62 ? terraExCfg.flora : terraExCfg.coast;
          else base = (tElev - seaShift) > 0.24 ? terraExCfg.shallow : terraExCfg.ocean;

          let r = base[0], g = base[1], bl = base[2];
          const grain = (texHash(texX, texY) - 0.5) * 12;
          r = clamp(r + grain, 0, 255); g = clamp(g + grain, 0, 255); bl = clamp(bl + grain, 0, 255);

          let cloudDensity = 0;
          if (settings.clouds && settings.cloudCover > 0) {
            const cxp = ex * cloudCos + ez * cloudSin;
            const czp = -ex * cloudSin + ez * cloudCos;
            const raw = fbmCloud3D(cxp * cloudScale, ey * cloudScale, czp * cloudScale, 2);
            cloudDensity = clamp((raw - cloudThreshold) / 0.34, 0, 1);
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          if (settings.lighting) {
            const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
            if (cloudDensity > 0.32) {
              const cBase = cloudDensity > 0.60 ? pal.cloudLight : pal.cloudDark;
              const cLit = 0.08 + litQ * 0.92;
              r = Math.round(pal.nightTint[0] + (cBase[0] - pal.nightTint[0]) * cLit);
              g = Math.round(pal.nightTint[1] + (cBase[1] - pal.nightTint[1]) * cLit);
              bl = Math.round(pal.nightTint[2] + (cBase[2] - pal.nightTint[2]) * cLit);
            } else {
              const sLit = 0.04 + litQ * 0.96;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
            }
          } else if (cloudDensity > 0.32) {
            const cBase = cloudDensity > 0.60 ? pal.cloudLight : pal.cloudDark;
            r = cBase[0]; g = cBase[1]; bl = cBase[2];
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isMiller) {
          // Sweeping animated planet-wide tidal megawave wall + bright foam crests
          const uShift = lonRad + state.cloudDrift * 0.85;
          const u = ((uShift / (Math.PI * 2) + 0.5) % 1 + 1) % 1 * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = Math.floor(u) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const wVal = clamp(exMap.wave[texY * EX_W + texX] + (settings.dither ? bayer * 0.14 : 0), 0, 1);
          const base = wVal > 0.72 ? pal.millerSpray : wVal > 0.44 ? pal.millerCrest : wVal > 0.20 ? pal.millerSea : pal.millerDeep;
          let r = base[0], g = base[1], bl = base[2];
          if (settings.lighting && ndotl > 0.70 && (texX + texY) % 3 === 0) {
            r = Math.min(255, r + 42); g = Math.min(255, g + 56); bl = Math.min(255, bl + 64);
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          if (settings.lighting) {
            const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
            const sLit = 0.05 + litQ * 0.95;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isOwEmber) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const eV = exMap.elev[texIdx];
          const cV = exMap.canyon[texIdx];
          const gV = exMap.glow[texIdx];
          const base = cV > 0.42
            ? pal.emberSand
            : eV > 0.65
              ? pal.emberHigh
              : eV > 0.36
                ? pal.emberRock
                : pal.emberShade;
          let r = base[0], g = base[1], bl = base[2];
          if (gV > 0.25 && (!settings.lighting || ndotl < 0.28)) {
            r = Math.round(r + (pal.emberGlow[0] - r) * gV * 0.78);
            g = Math.round(g + (pal.emberGlow[1] - g) * gV * 0.78);
            bl = Math.round(bl + (pal.emberGlow[2] - bl) * gV * 0.78);
          } else {
            const dEdX = exMap.elev[texY * EX_W + ((texX + 2) % EX_W)] - exMap.elev[texY * EX_W + ((texX - 2 + EX_W) % EX_W)];
            const dEdY = exMap.elev[Math.max(0, texY - 2) * EX_W + texX] - exMap.elev[Math.min(EX_H - 1, texY + 2) * EX_W + texX];
            const hLen = Math.hypot(ex, ez) || 1;
            const slope = -(dEdX * ((sunEx * ez - sunEz * ex) / hLen) * 0.85 + dEdY * sunEy * 0.75);
            const shift = settings.lighting ? clamp(slope * 155, -32, 32) : 0;
            r = clamp(r + shift, 0, 255); g = clamp(g + shift, 0, 255); bl = clamp(bl + shift, 0, 255);
            if (settings.lighting) {
              const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
              const sLit = 0.04 + litQ * 0.96;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
            }
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isOwHearth) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const hElev = exMap.elev[texIdx];
          const hLand = exMap.land[texIdx];
          const hIce = exMap.ice[texIdx];
          const hGey = exMap.geyser[texIdx];
          const hGlow = exMap.glow[texIdx];

          let base;
          if (settings.iceCaps && hIce) base = pal.hearthIce;
          else if (hGey > 0.35) base = pal.hearthShallow;
          else if (hLand) base = hElev > 0.68 ? pal.hearthSoil : pal.hearthPine;
          else base = (hElev - seaShift) > 0.23 ? pal.hearthShallow : pal.hearthOcean;

          let r = base[0], g = base[1], bl = base[2];
          let cloudDensity = 0;
          if (settings.clouds && settings.cloudCover > 0) {
            const cxp = ex * cloudCos + ez * cloudSin;
            const czp = -ex * cloudSin + ez * cloudCos;
            const raw = fbmCloud3D(cxp * cloudScale, ey * cloudScale, czp * cloudScale, 2);
            cloudDensity = clamp((raw - cloudThreshold) / 0.34, 0, 1);
          }
          if (settings.lighting) {
            const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
            if (cloudDensity > 0.32) {
              const cBase = cloudDensity > 0.60 ? pal.cloudLight : pal.cloudDark;
              const cLit = 0.08 + litQ * 0.92;
              r = Math.round(pal.nightTint[0] + (cBase[0] - pal.nightTint[0]) * cLit);
              g = Math.round(pal.nightTint[1] + (cBase[1] - pal.nightTint[1]) * cLit);
              bl = Math.round(pal.nightTint[2] + (cBase[2] - pal.nightTint[2]) * cLit);
            } else {
              const sLit = 0.04 + litQ * 0.96;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
              if (settings.cityLights && hGlow > 0.32 && ndotl < 0.14) {
                const flick = 0.72 + 0.28 * Math.sin(solarT * 5.0 + texX * 0.7 + texY * 0.5);
                const cf = clamp((-ndotl + 0.14) * 3.0 * hGlow * flick, 0, 1);
                r = Math.round(r + (pal.hearthFire[0] - r) * cf);
                g = Math.round(g + (pal.hearthFire[1] - g) * cf);
                bl = Math.round(bl + (pal.hearthFire[2] - bl) * cf);
              }
            }
          } else if (cloudDensity > 0.32) {
            const cBase = cloudDensity > 0.60 ? pal.cloudLight : pal.cloudDark;
            r = cBase[0]; g = cBase[1]; bl = cBase[2];
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isOwBrittle) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const bElev = exMap.elev[texIdx];
          const bCrack = exMap.crack[texIdx];
          const bIce = exMap.ice[texIdx];
          let r, g, bl;
          if (bCrack > 0.32) {
            const pulse = 0.76 + 0.24 * Math.sin(solarT * 2.8 + lonRad * 3.0);
            [r, g, bl] = (bCrack * pulse > 0.62) ? pal.brittleRift : pal.brittleCore;
          } else {
            const base = (settings.iceCaps && bIce > 0.45)
              ? pal.brittleFrost
              : bElev > 0.55
                ? pal.brittleSlab
                : pal.brittleBasalt;
            [r, g, bl] = base;
            if (settings.lighting) {
              const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
              const sLit = 0.05 + litQ * 0.95;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
            }
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isOwGiants) {
          const shearMag = ((settings.jupShear ?? 50) / 100) * 0.65;
          const jetCurve = Math.cos(latRad * 7.0);
          const uShift = lonRad + (state.cloudDrift - state.earthSpin * 0.12) * (0.38 + shearMag * jetCurve * 0.35);
          const u = ((uShift / (Math.PI * 2) + 0.5) % 1 + 1) % 1 * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = Math.floor(u) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const bVal = clamp(exMap.band[texIdx] + (settings.dither ? bayer * 0.14 : 0), -1, 1);
          const sVal = settings.jupiterStorms ? exMap.storm[texIdx] : 0;
          const isl = exMap.island[texIdx];
          const islIdx = texY * EX_W + (((Math.floor((lonRad / (Math.PI * 2) + 0.5) * EX_W) % EX_W) + EX_W) % EX_W);
          const onIsland = exMap.island[islIdx] > 0.35 || isl > 0.72;
          const base = onIsland
            ? pal.giantsIsland
            : sVal > 0.26
              ? pal.giantsFoam
              : bVal < -0.10
                ? pal.giantsFoam
                : bVal < 0.22
                  ? pal.giantsStorm
                  : bVal < 0.50
                    ? pal.giantsSea
                    : pal.giantsDeep;
          let r = base[0], g = base[1], bl = base[2];
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          if (settings.lighting) {
            const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
            const sLit = 0.05 + litQ * 0.95;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isOwBramble) {
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const sh = exMap.shell[texIdx];
          const mi = exMap.mist[texIdx];
          const lu = exMap.lure[texIdx];
          let r, g, bl;
          if (lu > 0.28) {
            const pulse = 0.72 + 0.28 * Math.sin(solarT * 3.6 + texX * 0.4);
            r = Math.round(pal.brambleMist[0] + (pal.brambleLure[0] - pal.brambleMist[0]) * pulse);
            g = Math.round(pal.brambleMist[1] + (pal.brambleLure[1] - pal.brambleMist[1]) * pulse);
            bl = Math.round(pal.brambleMist[2] + (pal.brambleLure[2] - pal.brambleMist[2]) * pulse);
          } else if (sh <= 0.05) {
            const mMix = clamp(mi, 0, 1);
            r = Math.round(pal.brambleVoid[0] + (pal.brambleMist[0] - pal.brambleVoid[0]) * mMix);
            g = Math.round(pal.brambleVoid[1] + (pal.brambleMist[1] - pal.brambleVoid[1]) * mMix);
            bl = Math.round(pal.brambleVoid[2] + (pal.brambleMist[2] - pal.brambleVoid[2]) * mMix);
          } else {
            const base = sh > 0.54 ? pal.brambleBark : pal.brambleDark;
            [r, g, bl] = base;
            if (settings.lighting) {
              const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
              const sLit = 0.04 + litQ * 0.96;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
            }
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        if (isMann) {
          // Fractured glacier world with suspended frozen cloud shelves
          const u = (lonRad / (Math.PI * 2) + 0.5) * EX_W;
          const v = (0.5 - latRad / Math.PI) * EX_H;
          const texX = ((Math.floor(u) % EX_W) + EX_W) % EX_W;
          const texY = clamp(Math.floor(v), 0, EX_H - 1);
          const texIdx = texY * EX_W + texX;
          const mElev = exMap.elev[texIdx];
          const mRidge = exMap.ridge[texIdx];
          const base = mRidge > 0.45 ? pal.mannCrevice : mElev > 0.62 ? pal.mannSnow : mElev > 0.36 ? pal.mannIce : pal.mannGlacier;
          let r = base[0], g = base[1], bl = base[2];

          let cloudDensity = 0;
          if (settings.clouds && settings.cloudCover > 0) {
            const cxp = ex * cloudCos + ez * cloudSin;
            const czp = -ex * cloudSin + ez * cloudCos;
            const raw = fbmCloud3D(cxp * cloudScale, ey * cloudScale, czp * cloudScale, 2);
            cloudDensity = clamp((raw - cloudThreshold) / 0.34, 0, 1);
          }
          if (settings.grid) {
            const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.52, 0.28);
            if (gRgb) [r, g, bl] = gRgb;
          }
          if (settings.lighting) {
            const litQ = clamp(Math.round((clamp((ndotl + 0.06) * 1.12, 0, 1) + (settings.dither ? bayer * (1.1 / bands) : 0)) * bands) / bands, 0, 1);
            if (cloudDensity > 0.34) {
              const cBase = cloudDensity > 0.6 ? pal.mannSnow : pal.mannIce;
              const cLit = 0.1 + litQ * 0.9;
              r = Math.round(pal.nightTint[0] + (cBase[0] - pal.nightTint[0]) * cLit);
              g = Math.round(pal.nightTint[1] + (cBase[1] - pal.nightTint[1]) * cLit);
              bl = Math.round(pal.nightTint[2] + (cBase[2] - pal.nightTint[2]) * cLit);
            } else {
              const sLit = 0.04 + litQ * 0.96;
              r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * sLit);
              g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * sLit);
              bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * sLit);
            }
          }
          u32[rowOff + px] = packABGR(r, g, bl);
          continue;
        }

        const u = (lonRad / (Math.PI * 2) + 0.5) * MAP_W;
        const v = (0.5 - latRad / Math.PI) * MAP_H;

        const texX = ((Math.floor(u) % MAP_W) + MAP_W) % MAP_W;
        const texY = clamp(Math.floor(v), 0, MAP_H - 1);
        const texIdx = texY * MAP_W + texX;

        const b = biome[texIdx];
        const eVal = elev[texIdx];
        const isWater = (b === BIOME_DEEP_OCEAN || b === BIOME_SHALLOW_OCEAN)
          ? !(seaShift < -0.02 && eVal > seaShift)
          : (seaShift > 0.02 && eVal < seaShift);

        let surfColor;
        if (!settings.iceCaps && b === BIOME_ICE && Math.abs(latDeg) > 66) {
          surfColor = land[texIdx] ? pal.tundra : pal.deepOcean;
        } else {
          surfColor = this.getBiomeColor(b, pal, eVal, seaShift);
        }

        let r = surfColor[0];
        let g = surfColor[1];
        let bl = surfColor[2];

        // Subtle pixel surface micro-texture & mountain ridge shading
        const grain = (texHash(texX, texY) - 0.5) * 14;
        if (!isWater) {
          const texXR = (texX + 1) % MAP_W;
          const texYD = Math.min(MAP_H - 1, texY + 1);
          const slope = (eVal - elev[texY * MAP_W + texXR]) * 2.5 + (eVal - elev[texYD * MAP_W + texX]) * 1.5;
          const shift = settings.lighting ? clamp(slope * 48 + grain, -28, 28) : clamp(grain * 0.6, -10, 10);
          r = clamp(r + shift, 0, 255);
          g = clamp(g + shift, 0, 255);
          bl = clamp(bl + shift, 0, 255);
        } else {
          r = clamp(r + grain * 0.45, 0, 255);
          g = clamp(g + grain * 0.45, 0, 255);
          bl = clamp(bl + grain * 0.45, 0, 255);
        }

        // Lat/Lon Pixel Grid Lines
        if (settings.grid) {
          const gRgb = mixGridColor(r, g, bl, latRad, lonRad, latDeg, pal.gridColor, 0.55, 0.32);
          if (gRgb) [r, g, bl] = gRgb;
        }

        // Ocean sunlit specular glint
        if (isWater && settings.lighting && ndotl > 0.65) {
          const spec = clamp((ndotl - 0.65) * 2.8, 0, 1);
          if (spec + bayer * 0.45 > 0.58) {
            r = Math.min(255, r + 48);
            g = Math.min(255, g + 68);
            bl = Math.min(255, bl + 78);
          }
        }

        // Cloud shell (drifting longitudinally around Earth's axis)
        let cloudDensity = 0;
        let cloudShadowed = false;
        if (settings.clouds && settings.cloudCover > 0) {
          const cxRotated = ex * cloudCos + ez * cloudSin;
          const czRotated = -ex * cloudSin + ez * cloudCos;
          const rawC = fbmCloud3D(cxRotated * cloudScale, ey * cloudScale, czRotated * cloudScale, settings.cloudDetail);
          const ditheredC = rawC + bayer * 0.09;
          if (ditheredC > cloudThreshold) {
            cloudDensity = clamp((rawC - cloudThreshold + 0.08) * 3.4, 0, 1);
          } else if (settings.cloudShadows && settings.lighting && ndotl > 0.05) {
            const sxEx = ex + sunEx * 0.04;
            const syEy = ey + sunEy * 0.04;
            const szEz = ez + sunEz * 0.04;
            const scx = sxEx * cloudCos + szEz * cloudSin;
            const scz = -sxEx * cloudSin + szEz * cloudCos;
            const shC = fbmCloud3D(scx * cloudScale, syEy * cloudScale, scz * cloudScale, 1);
            if (shC > cloudThreshold + 0.02) {
              cloudShadowed = true;
            }
          }
        }

        if (cloudShadowed) {
          r = Math.round(r * 0.7);
          g = Math.round(g * 0.72);
          bl = Math.round(bl * 0.78);
        }

        const ditherOffset = settings.dither ? bayer * (1.1 / bands) : 0;

        if (settings.lighting) {
          const rim = 1 - nz;
          if (settings.atmos && rim > 0.62 && ndotl > -0.1) {
            const fres = clamp((rim - 0.62) * 1.45 * clamp(ndotl + 0.35, 0, 1), 0, 0.55);
            r = Math.round(r + (pal.atmos[0] - r) * fres);
            g = Math.round(g + (pal.atmos[1] - g) * fres);
            bl = Math.round(bl + (pal.atmos[2] - bl) * fres);
          }

          const litRaw = clamp((ndotl + 0.08) * 1.08, 0, 1);
          const litQ = clamp(Math.round((litRaw + ditherOffset) * bands) / bands, 0, 1);
          const inTerminator = ndotl > -0.14 && ndotl < 0.16;

          if (cloudDensity > 0.25) {
            const cBase = cloudDensity > 0.55 ? pal.cloudLight : pal.cloudDark;
            let cr = cBase[0];
            let cg = cBase[1];
            let cb = cBase[2];

            if (inTerminator) {
              const tStrength = (1 - Math.abs(ndotl - 0.01) / 0.15) * 0.55;
              cr = Math.round(cr + (pal.sunset[0] - cr) * tStrength);
              cg = Math.round(cg + (pal.sunset[1] - cg) * tStrength);
              cb = Math.round(cb + (pal.sunset[2] - cb) * tStrength);
            }

            const cLit = 0.06 + litQ * 0.94;
            r = Math.round(pal.nightTint[0] + (cr - pal.nightTint[0]) * cLit);
            g = Math.round(pal.nightTint[1] + (cg - pal.nightTint[1]) * cLit);
            bl = Math.round(pal.nightTint[2] + (cb - pal.nightTint[2]) * cLit);
          } else {
            const surfLit = 0.04 + litQ * 0.96;
            r = Math.round(pal.nightTint[0] + (r - pal.nightTint[0]) * surfLit);
            g = Math.round(pal.nightTint[1] + (g - pal.nightTint[1]) * surfLit);
            bl = Math.round(pal.nightTint[2] + (bl - pal.nightTint[2]) * surfLit);

            // Glowing Night-Side City Lights
            if (settings.cityLights && ndotl < 0.06) {
              const cLight = city[texIdx];
              if (cLight > 0.12) {
                const nightFade = clamp((-ndotl + 0.06) * 5.0, 0, 1);
                const glow = clamp(cLight * nightFade * 1.15, 0, 1);
                if (glow + bayer * 0.18 > 0.2) {
                  r = Math.round(r + (pal.cityLight[0] - r) * glow);
                  g = Math.round(g + (pal.cityLight[1] - g) * glow);
                  bl = Math.round(bl + (pal.cityLight[2] - bl) * glow);
                }
              }
            }
          }
        } else if (cloudDensity > 0.3) {
          const cBase = cloudDensity > 0.58 ? pal.cloudLight : pal.cloudDark;
          r = cBase[0];
          g = cBase[1];
          bl = cBase[2];
        }

        u32[rowOff + px] = packABGR(r, g, bl);
      }
    }

    // 3b. Orbiting 3D Moons (rendered before translucent rings so front rings overlay moons behind them!)
    if (moonsList) {
      const useTrueColors = pal.id === 'normal' || pal.id === 'vivid';
      const projectedMoons = [];
      for (let i = 0; i < moonsList.length; i++) {
        const m = moonsList[i];
        const mAng = state.moonAngle * m.speed + m.phase;
        const [mxW, myW, mzW] = moonWorldPos(m, mAng, cosT, sinT);

        // Check planet eclipse shadow umbra behind planet
        let eclipsed = false;
        if (isJupiter || isSaturn || isUranus || isNeptune || isPluto) {
          const awayDot = -(mxW * sunWx + myW * sunWy + mzW * sunWz);
          if (awayDot > 0) {
            const perpSq = (mxW * mxW + myW * myW + mzW * mzW) - awayDot * awayDot;
            if (perpSq < 0.92) eclipsed = true;
          }
        }

        // Relative to focused camera target -> Camera Space -> Focused units
        const dMx = mxW - targetWx;
        const dMy = myW - targetWy;
        const dMz = mzW - targetWz;
        const mvx = dMx * cosVY - dMz * sinVY;
        const mvz1 = dMx * sinVY + dMz * cosVY;
        const mvy = dMy * cosP - mvz1 * sinP;
        const mvz = dMy * sinP + mvz1 * cosP;
        const mfx = mvx * mag;
        const mfy = mvy * mag;
        const mfz = mvz * mag;
        if (mfz >= camDist - m.rFrac * mag * 0.85) continue;

        const persp = camDist / Math.max(0.28, camDist - mfz);
        const mRUnit = m.rFrac * mag * persp;
        const mSx = cx + mfx * R * persp;
        const mSy = cy - mfy * R * persp;
        const mPxR = Math.max(3, Math.round(R * mRUnit));

        projectedMoons.push({
          index: i,
          m,
          mAng,
          eclipsed,
          mSx,
          mSy,
          mfz,
          mRUnit,
          mPxR,
        });
      }

      // Draw back-to-front so thin lunar atmospheres never mask foreground moons
      projectedMoons.sort((a, b) => a.mfz - b.mfz);
      for (const pm of projectedMoons) {
        const { index, m, mAng, eclipsed, mSx, mSy, mfz, mRUnit, mPxR } = pm;
        const moonView = {
          sx: mSx,
          sy: mSy,
          zUnit: mfz,
          rUnit: mRUnit,
        };
        const style = {
          name: m.name,
          light: useTrueColors ? m.light : pal.moonLight,
          dark: useTrueColors ? m.dark : pal.moonDark,
          hot: useTrueColors ? m.hot : pal.lavaBright,
          stripe: useTrueColors ? m.stripe : pal.atmos,
          lake: useTrueColors ? m.lake : pal.deepOcean,
          cap: useTrueColors ? m.cap : pal.snow,
          seed: m.seed,
          kind: m.kind,
          eclipsed,
          focused: state.focusedMoon === index && state.moonFocus > 0.25,
        };
        const cosM = Math.cos(mAng);
        const sinM = Math.sin(mAng);
        const camTrig = {
          cosVY,
          sinVY,
          cosP,
          sinP,
          cosM,
          sinM,
          cosT,
          sinT,
        };
        this.drawMoon(pal, settings, [sunVx, sunVy, sunVz], moonView, mPxR, style, camTrig);

        const moonDmg = weapons ? weapons.getDamageMap(`${state.body}::moon_${index}`, false) : null;
        if (moonDmg && moonDmg.hasAny) {
          const moonClass = m.kind === 'io' ? 'lava' : m.kind === 'titan' ? 'gas' : 'terra';
          const sunMx = sunWx * cosM + sunWz * sinM;
          const sunMz = -sunWx * sinM + sunWz * cosM;
          this.applyPlanetDamagePass(
            moonDmg, moonClass, 0, pal, settings, mSx, mSy, mPxR, mfz, mRUnit,
            cosVY, sinVY, cosP, sinP, 1, 0, cosM, sinM, sunMx, sunWy, sunMz, true
          );
        }

        if (mSx + mPxR >= 0 && mSx - mPxR < bw && mSy + mPxR >= 0 && mSy - mPxR < bh) {
          this.lastMoonHits.push({
            index,
            name: m.name,
            kind: m.kind || 'cratered',
            sx: mSx,
            sy: mSy,
            r: mPxR,
            z: mfz + mRUnit,
            zCenter: mfz,
            rUnit: mRUnit,
            cosM,
            sinM,
          });
        }
      }
      // Front-to-back order for hit-testing
      this.lastMoonHits.sort((a, b) => b.z - a.z);
    }

    // 3c. 3D Dyson Swarm & Raycasted Planetary Rings (Saturn, Uranus & Nyx Crystal)
    if (pVisible && isDyson) {
      this.drawDysonSwarm(pal, settings, pR, pCx, pCy, cosVY, sinVY, cosP, sinP, cosT, sinT, state.earthSpin, solarT);
    }
    if (pVisible && (isSaturn || isUranus || isNyx)) {
      const ringMode = isUranus ? 'uranus' : isNyx ? 'nyx' : 'saturn';
      const ringDisrupt = activeDmg && activeDmg.hasAny
        ? clamp((activeDmg.burnRatio || 0) * 4.2 + (activeDmg.heatLevel || 0) * 1.4, 0, 1)
        : 0;
      this.drawPlanetaryRings(pal, settings, ringMode, pR, pCx, pCy, cosVY, sinVY, cosP, sinP, cosT, sinT, sunWx, sunWy, sunWz, pFz, pDepthScale, ringDisrupt);
    }

    // 3d. Persistent 3D Planet Destruction Cratering / Magma / Cryo Glaze + Live Weapon Effects
    if (pVisible && activeDmg && activeDmg.hasAny && !isBlackHole && !starCfg) {
      const customSpin = getCustomSpinMul(state.body);
      const isCustomDmg = customSpin !== null;
      const effSpin = isCustomDmg ? state.earthSpin * customSpin : state.earthSpin;
      const cSD = Math.cos(effSpin), sSD = Math.sin(effSpin);
      const sEx = sx0 * cSD + sunWz * sSD;
      const sEz = -sx0 * sSD + sunWz * cSD;
      this.applyPlanetDamagePass(
        activeDmg, activeBodyClass, weapons ? weapons.shieldFlash : 0,
        pal, settings, pCx, pCy, pR, pFz, pDepthScale,
        cosVY, sinVY, cosP, sinP, cosT, sinT, cSD, sSD, sEx, sy0, sEz, false, isCustomDmg, state.body
      );
    }
    if (weapons) {
      weapons.overlayEffects(this, state, settings);
    }

    if (this.exoProfile && this.exoProfile.tint) {
      const [tr, tg, tb] = this.exoProfile.tint;
      const mix = isSun ? 0.56 : 0.34;
      for (let i = 0; i < u32.length; i++) {
        if (zBuf[i] <= -10) continue;
        const c = u32[i];
        const r = c & 255;
        const g = (c >>> 8) & 255;
        const b = (c >>> 16) & 255;
        u32[i] = packABGR(
          Math.round(r * (1 - mix) + (r * tr / 255) * mix * 1.45),
          Math.round(g * (1 - mix) + (g * tg / 255) * mix * 1.45),
          Math.round(b * (1 - mix) + (b * tb / 255) * mix * 1.45)
        );
      }
    }

    this.ctx.putImageData(this.imageData, 0, 0);
  }
}
