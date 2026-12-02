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
import { JUPITER_H, JUPITER_W } from './jupiterData.js';
import { MARS_H, MARS_W } from './marsData.js';
import { MERCURY_H, MERCURY_W } from './mercuryData.js';
import { NEPTUNE_H, NEPTUNE_W } from './neptuneData.js';
import { PALETTE_BY_ID } from './palettes.js';
import { PLUTO_H, PLUTO_W } from './plutoData.js';
import { SATURN_H, SATURN_W } from './saturnData.js';
import { SUN_H, SUN_W } from './sunData.js';
import { T1_H, T1_W } from './trappistData.js';
import { URANUS_H, URANUS_W } from './uranusData.js';
import { VENUS_H, VENUS_W } from './venusData.js';

// Randomized 3D orbital planes (inclination + ascending node longitude) for Jupiter & Saturn moons
const GALILEAN_MOONS = [
  { dist: 1.52, speed: 1.65, phase: 0.4, incl: 0.34, node: 0.45, rFrac: 0.085, light: [242, 206, 86], dark: [186, 88, 34], seed: 1.4, kind: 'io' },
  { dist: 1.82, speed: 1.15, phase: 2.3, incl: -0.46, node: 1.95, rFrac: 0.075, light: [238, 240, 246], dark: [176, 152, 134], seed: 2.8, kind: 'europa' },
  { dist: 2.16, speed: 0.72, phase: 4.1, incl: 0.56, node: 3.70, rFrac: 0.115, light: [186, 178, 168], dark: [110, 102, 94], seed: 4.1 },
  { dist: 2.50, speed: 0.44, phase: 5.7, incl: -0.66, node: 5.15, rFrac: 0.102, light: [148, 140, 132], dark: [78, 72, 68], seed: 6.3 },
];

const SATURN_MOONS = [
  { dist: 2.48, speed: 1.72, phase: 0.9, incl: 0.24, node: 0.55, rFrac: 0.058, light: [246, 250, 255], dark: [182, 198, 216], seed: 1.9 },
  { dist: 2.66, speed: 1.24, phase: 2.8, incl: -0.32, node: 1.85, rFrac: 0.068, light: [228, 228, 224], dark: [148, 146, 142], seed: 3.1 },
  { dist: 2.88, speed: 0.92, phase: 4.6, incl: 0.40, node: 3.25, rFrac: 0.074, light: [220, 216, 210], dark: [132, 128, 122], seed: 4.5 },
  { dist: 3.10, speed: 0.68, phase: 1.5, incl: -0.48, node: 4.75, rFrac: 0.088, light: [204, 198, 190], dark: [122, 116, 110], seed: 5.8 },
  { dist: 3.40, speed: 0.42, phase: 0.3, incl: 0.30, node: 2.45, rFrac: 0.135, light: [238, 174, 78], dark: [168, 102, 34], seed: 7.2, kind: 'titan' },
  { dist: 3.74, speed: 0.26, phase: 3.9, incl: 0.68, node: 5.45, rFrac: 0.084, light: [216, 212, 204], dark: [82, 74, 68], seed: 8.9 },
];

const URANUS_MOONS = [
  { dist: 2.02, speed: 1.85, phase: 0.4, incl: 0.18, node: 0.50, rFrac: 0.050, light: [204, 214, 224], dark: [122, 134, 148], seed: 1.2, followTilt: true },
  { dist: 2.26, speed: 1.35, phase: 1.9, incl: -0.24, node: 1.80, rFrac: 0.070, light: [228, 240, 246], dark: [148, 166, 178], seed: 2.4, followTilt: true },
  { dist: 2.52, speed: 0.96, phase: 3.4, incl: 0.30, node: 3.10, rFrac: 0.070, light: [142, 152, 164], dark: [78, 86, 98], seed: 3.9, followTilt: true },
  { dist: 2.84, speed: 0.64, phase: 5.0, incl: -0.36, node: 4.50, rFrac: 0.092, light: [212, 222, 230], dark: [126, 136, 148], seed: 5.3, followTilt: true },
  { dist: 3.14, speed: 0.44, phase: 0.9, incl: 0.44, node: 5.70, rFrac: 0.088, light: [192, 198, 206], dark: [108, 114, 124], seed: 6.8, followTilt: true },
];

const NEPTUNE_MOONS = [
  { dist: 1.56, speed: 1.58, phase: 0.7, incl: -0.24, node: 0.90, rFrac: 0.052, light: [122, 128, 138], dark: [72, 76, 86], seed: 2.1 },
  { dist: 2.18, speed: -0.95, phase: 2.1, incl: -0.58, node: 2.80, rFrac: 0.125, light: [232, 214, 212], dark: [148, 128, 134], seed: 5.2 },
  { dist: 2.74, speed: 0.44, phase: 4.9, incl: 0.68, node: 5.10, rFrac: 0.048, light: [164, 174, 188], dark: [92, 98, 112], seed: 7.7 },
];

const PLUTO_MOONS = [
  { dist: 1.98, speed: 0.78, phase: 0.55, incl: 0.34, node: 1.15, rFrac: 0.30, light: [168, 162, 158], dark: [108, 66, 56], seed: 3.4, kind: 'charon' },
  { dist: 2.58, speed: 0.52, phase: 2.65, incl: -0.44, node: 3.10, rFrac: 0.048, light: [212, 208, 204], dark: [122, 118, 114], seed: 6.1 },
  { dist: 2.95, speed: 0.36, phase: 4.85, incl: 0.54, node: 5.00, rFrac: 0.052, light: [220, 224, 228], dark: [134, 138, 144], seed: 8.4 },
];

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
    this.exoProfile = null;

    this.bw = 0;
    this.bh = 0;
    this.imageData = null;
    this.u32 = null;
    this.zBuf = null; // Stores Earth pixel Z normalized [-1..1] for exact Moon occlusion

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
      this.zBuf = new Float32Array(bw * bh);
    }
  }

  getBiomeColor(b, p, elev, seaLevel) {
    if (b === BIOME_DEEP_OCEAN || b === BIOME_SHALLOW_OCEAN) {
      if (seaLevel < -0.02 && elev > seaLevel) {
        return elev - seaLevel < 0.05 ? p.beach : p.grass;
      }
      return elev > seaLevel - 0.25 ? p.shallowOcean : p.deepOcean;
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
    const count = clamp(settings.starCount, 0, this.stars.length);
    if (!settings.stars || count === 0) return;

    const { bw, bh, u32 } = this;
    const halfW = bw * 0.5;
    const halfH = bh * 0.5;
    const scale = Math.max(bw, bh) * 0.72;
    const [bgR, bgG, bgB] = pal.spaceBg;
    const isMonochrome = pal.id === 'dmg';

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

  drawMoon(pal, settings, sunView, moonView, moonR, style = null) {
    const { bw, bh, u32, zBuf } = this;
    const mCx = Math.round(moonView.sx);
    const mCy = Math.round(moonView.sy);

    const minX = Math.max(0, mCx - moonR);
    const maxX = Math.min(bw - 1, mCx + moonR);
    const minY = Math.max(0, mCy - moonR);
    const maxY = Math.min(bh - 1, mCy + moonR);
    if (minX > maxX || minY > maxY) return;

    const [lr, lg, lb] = (style && style.light) || pal.moonLight;
    const [dr, dg, db] = (style && style.dark) || pal.moonDark;
    const [nr, ng, nb] = pal.nightTint;
    const [sunVx, sunVy, sunVz] = sunView;
    const moonRUnit = moonView.rUnit;
    const seedOff = (style && style.seed) || 4.2;
    const eclipseDim = style && style.eclipsed ? 0.14 : 1.0;

    for (let py = minY; py <= maxY; py++) {
      const ny = -(py + 0.5 - mCy) / moonR;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const nx = (px + 0.5 - mCx) / moonR;
        const rSq = nx * nx + ny * ny;
        if (rSq > 1) continue;

        const nz = Math.sqrt(1 - rSq);
        const pixelDepth = moonView.zUnit + nz * moonRUnit;

        // Exact Z-buffer test against planet sphere & atmosphere depth
        if (pixelDepth <= zBuf[rowOff + px]) continue;

        const craterNoise = noise3D(nx * 4.1 + seedOff, ny * 4.1 - 2.1, nz * 4.1 + 9.4);
        const rimDetail = noise3D(nx * 10.2 + 1.1, ny * 10.2 + seedOff, nz * 10.2);
        const kind = style && style.kind;
        let baseColor = craterNoise > 0.53 ? [dr, dg, db] : [lr, lg, lb];
        let toneShift = (rimDetail - 0.5) * 20;

        if (kind === 'charon') {
          // Mordor Macula dark reddish tholin north polar cap + Serenity Chasma equatorial canyon
          const mordor = ny + (rimDetail - 0.5) * 0.22 > 0.44;
          const chasma = Math.abs(ny - (rimDetail - 0.5) * 0.14) < 0.075;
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
          // Thick golden-orange haze limb glow on Titan
          const hazeLimb = Math.pow(clamp(1 - nz, 0, 1), 1.6) * 24;
          baseColor = [lr, lg, lb];
          toneShift = hazeLimb + (rimDetail - 0.5) * 8;
        } else if (kind === 'europa' && Math.abs(Math.sin(nx * 6.5 + ny * 8.0 + rimDetail * 3.0)) < 0.14) {
          baseColor = [dr, dg, db];
        } else if (kind === 'io' && rimDetail > 0.68) {
          baseColor = [dr, dg, db];
        }

        let shade = eclipseDim;
        if (settings.lighting) {
          const ndotl = nx * sunVx + ny * sunVy + nz * sunVz;
          const dither = settings.dither ? (BAYER_4X4[py4 + (px & 3)] / 16 - 0.5) * 0.14 : 0;
          const lit = clamp((ndotl + 0.1) * 1.12 + dither, 0, 1);
          const steps = Math.max(2, settings.shadingBands - 1);
          shade = (Math.round(lit * steps) / steps) * eclipseDim;
        }

        const r = Math.round(nr + (clamp(baseColor[0] + toneShift, 0, 255) - nr) * shade);
        const g = Math.round(ng + (clamp(baseColor[1] + toneShift, 0, 255) - ng) * shade);
        const b = Math.round(nb + (clamp(baseColor[2] + toneShift, 0, 255) - nb) * shade);
        u32[rowOff + px] = packABGR(r, g, b);
        zBuf[rowOff + px] = pixelDepth;
      }
    }
  }

  drawPlanetaryRings(pal, settings, isUranus, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, sunWx, sunWy, sunWz) {
    if (!isUranus && !settings.saturnRings) return;
    if (isUranus && !settings.uranusRings) return;
    const { bw, bh, u32, zBuf } = this;

    // North Pole (0, 1, 0) in World Space is (sinT, cosT, 0); transform to View Space
    const rnx = sinT * cosVY;
    const rnz1 = sinT * sinVY;
    const rny = cosT * cosP - rnz1 * sinP;
    const rnz = cosT * sinP + rnz1 * cosP;

    const minRing = isUranus ? 1.46 : 1.24;
    const maxRing = isUranus ? 1.98 : 2.38;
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

        // Z-buffer occlusion against planet sphere
        if (zRing <= zBuf[rowOff + px]) continue;

        const rDist = Math.sqrt(rSq);
        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;

        let ringCol, alpha;
        if (isUranus) {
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
          zBuf[rowOff + px] = zRing;
        }
      }
    }
  }

  render(state, settings, viewW, viewH) {
    this.ensureBuffer(viewW, viewH, settings.pixelSize);
    const { bw, bh, u32, zBuf, earthMap, mercuryMap, venusMap, marsMap, jupiterMap, saturnMap, uranusMap, neptuneMap, plutoMap, sunMap, t1StarMap, t1bMap, t1cMap, t1dMap, t1eMap, t1fMap, t1gMap, t1hMap } = this;
    const pal = PALETTE_BY_ID[settings.palette] || PALETTE_BY_ID.earth;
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

    // 1. Clear space background & Z-buffer (-99 = far background)
    const bgPacked = packABGR(pal.spaceBg[0], pal.spaceBg[1], pal.spaceBg[2]);
    u32.fill(bgPacked);
    zBuf.fill(-99);

    const cx = bw * 0.5;
    const cy = bh * 0.5;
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

    // 2. Render 3D Parallax Starfield in World Space
    this.drawStars(pal, settings, cosVY, sinVY, cosP, sinP, state.time);

    // Cloud drift trig around planet Y axis
    const cloudCos = Math.cos(state.cloudDrift);
    const cloudSin = Math.sin(state.cloudDrift);
    const vCloudPhase = state.cloudDrift * 1.45;
    const vCloudCos = Math.cos(vCloudPhase);
    const vCloudSin = Math.sin(vCloudPhase);
    const cloudThreshold = 0.84 - (settings.cloudCover / 100) * 0.54;
    const cloudScale = 3.2;

    // Sphere bounding circle (Mercury airless; Sun & TRAPPIST-1 have wide corona; planets have atmosphere limb)
    const hasAtmos = !isMercury && !isT1h && settings.atmos;
    const atmosFrac = isT1Star ? 0.62 : isSun ? 0.56 : isVenus ? (settings.venusClouds ? 0.075 : 0.04) : isT1b ? 0.055 : isT1c ? 0.048 : isT1d ? 0.052 : isT1e ? 0.064 : isT1f ? 0.055 : isT1g ? 0.045 : isMars ? 0.042 : isJupiter ? 0.052 : isSaturn ? 0.05 : isUranus ? 0.055 : isNeptune ? 0.06 : isPluto ? 0.045 : 0.06;
    const atmosPad = hasAtmos ? Math.max(2, Math.round(R * atmosFrac)) : 0;
    const atmosColor = isT1Star ? pal.t1StarCorona : isSun ? pal.sunCorona : isT1b ? pal.t1AtmosHot : isT1c ? pal.t1cAtmos : isT1d ? pal.t1dAtmos : isT1e ? pal.t1eAtmos : isT1f ? pal.t1fAtmos : isT1g ? pal.t1fAtmos : isVenus ? pal.venusAtmos : isMars ? pal.marsAtmos : isJupiter ? pal.jupAtmos : isSaturn ? pal.satAtmos : isUranus ? pal.uraAtmos : isNeptune ? pal.nepAtmos : isPluto ? pal.pluAtmos : pal.atmos;
    const solarT = state.time * (0.24 + settings.cloudWind * 0.65);
    const outerR = R + atmosPad;
    const outerRSq = outerR * outerR;
    const RSq = R * R;

    const minX = Math.max(0, Math.floor(cx - outerR));
    const maxX = Math.min(bw - 1, Math.ceil(cx + outerR));
    const minY = Math.max(0, Math.floor(cy - outerR));
    const maxY = Math.min(bh - 1, Math.ceil(cy + outerR));

    const { land, elev, biome, city } = earthMap;
    const seaShift = settings.seaLevel * 0.015;
    const bands = Math.max(2, settings.shadingBands);

    // 3. Per-pixel 3D Raycasted Planet Sphere
    for (let py = minY; py <= maxY; py++) {
      const dy = -(py + 0.5 - cy);
      const dySq = dy * dy;
      const py4 = (py & 3) * 4;
      const rowOff = py * bw;

      for (let px = minX; px <= maxX; px++) {
        const dx = px + 0.5 - cx;
        const rSq = dx * dx + dySq;
        if (rSq > outerRSq) continue;

        const bayer = BAYER_4X4[py4 + (px & 3)] / 16 - 0.5;

        // Outer Limb: Animated Solar Corona & Prominence Loops (Sun / TRAPPIST-1) or Atmospheric Halo (Planets)
        if (rSq > RSq) {
          if (!hasAtmos) continue;
          if (isSun || isT1Star) {
            const rLimb = Math.sqrt(rSq);
            const distNorm = (rLimb - R) / atmosPad;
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
            const loopHeight = (isT1Star ? 0.11 : 0.07) + Math.max(0, loopWave - 0.40) * 0.75;
            const loopBand = Math.exp(-Math.pow((distNorm - loopHeight) / 0.074, 2));
            const flareMask = clamp((loopWave - 0.54) * 5.5, 0, 1);
            const prom = loopBand * flareMask;

            const plume = fbmCloud3D(lex * 2.8 - distNorm * 0.85 - solarT * 0.22, ley * 2.8 + solarT * 0.14, lez * 2.8, 2);
            const innerHalo = Math.pow(clamp(1 - distNorm, 0, 1), 1.72);
            const streamer = Math.pow(clamp(1 - distNorm, 0, 1), 1.1) * clamp((plume - 0.29) * 2.2, 0, 1);
            const totalGlow = clamp(innerHalo * 0.70 + streamer * 0.60 + prom * (isT1Star ? 1.05 : 0.95), 0, 1.2);

            if (totalGlow + bayer * 0.22 > 0.13) {
              const targetCol = isT1Star
                ? (prom > 0.36 || totalGlow > 0.82 ? pal.t1StarBright : totalGlow > 0.42 ? pal.t1StarCorona : pal.t1StarRim)
                : (prom > 0.38 || totalGlow > 0.80 ? pal.sunBright : totalGlow > 0.44 ? pal.sunCorona : pal.sunRim);
              const mix = clamp(totalGlow * 0.9, 0.12, 0.96);
              const [sr, sg, sb] = pal.spaceBg;
              u32[rowOff + px] = packABGR(
                Math.round(sr + (targetCol[0] - sr) * mix),
                Math.round(sg + (targetCol[1] - sg) * mix),
                Math.round(sb + (targetCol[2] - sb) * mix)
              );
              zBuf[rowOff + px] = 0;
            }
            continue;
          }

          const dist = Math.sqrt(rSq) - R;
          const rimFactor = 1 - dist / atmosPad;
          const limbx = dx / R;
          const limby = dy / R;
          const limbNdotL = settings.lighting
            ? clamp((limbx * sunVx + limby * sunVy + sunVz * 0.25) * 0.75 + 0.52, 0.08, 1)
            : 0.85;

          const glow = rimFactor * limbNdotL;
          if (glow + bayer * 0.25 > 0.28) {
            const blend = clamp(glow * 0.72, 0.18, 0.88);
            const [ar, ag, ab] = atmosColor;
            const [sr, sg, sb] = pal.spaceBg;
            u32[rowOff + px] = packABGR(
              Math.round(sr + (ar - sr) * blend),
              Math.round(sg + (ag - sg) * blend),
              Math.round(sb + (ab - sb) * blend)
            );
            zBuf[rowOff + px] = 0; // Atmosphere sits at limb plane
          }
          continue;
        }

        // View-space surface normal
        const nx = dx / R;
        const ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - (dx * dx + dySq) / RSq));
        zBuf[rowOff + px] = nz;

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

        if (isSun) {
          // Animated 3D boiling solar convection + active magnetic sunspot groups & limb darkening
          const u = (lonRad / (Math.PI * 2) + 0.5) * SUN_W;
          const v = (0.5 - latRad / Math.PI) * SUN_H;
          const texX = ((Math.floor(u) % SUN_W) + SUN_W) % SUN_W;
          const texY = clamp(Math.floor(v), 0, SUN_H - 1);
          const texIdx = texY * SUN_W + texX;

          const cell1 = noise3D(ex * 7.2 + solarT * 0.55, ey * 7.2 - solarT * 0.32, ez * 7.2 + solarT * 0.44);
          const cell2 = noise3D(ex * 15.5 - solarT * 0.85, ey * 15.5 + solarT * 0.65, ez * 15.5);
          const granule = cell1 * 0.62 + cell2 * 0.38;

          const spotVal = settings.sunSpots ? sunMap.spot[texIdx] : 0;
          const facVal = settings.sunSpots ? sunMap.facula[texIdx] : 0;

          let r, g, bl;
          if (spotVal > 0.66) {
            // Cool dark sunspot umbra core
            [r, g, bl] = pal.sunSpot;
          } else if (spotVal > 0.28) {
            // Filamentary penumbra
            const pMix = clamp((spotVal - 0.28) / 0.38, 0, 1);
            r = Math.round(pal.sunRim[0] + (pal.sunSpot[0] - pal.sunRim[0]) * pMix);
            g = Math.round(pal.sunRim[1] + (pal.sunSpot[1] - pal.sunRim[1]) * pMix);
            bl = Math.round(pal.sunRim[2] + (pal.sunSpot[2] - pal.sunRim[2]) * pMix);
          } else {
            // Photosphere limb darkening: blistering white-gold core cooling to crimson edge
            const limbDark = Math.pow(nz, 0.52);
            const flareBoost = facVal > 0.38 && granule > 0.48 ? facVal * 0.55 : facVal * 0.28;
            const ditherShift = settings.dither ? bayer * 0.16 : 0;
            const heat = clamp(limbDark * 0.72 + (granule - 0.46) * 0.58 + flareBoost + ditherShift, 0, 1.15);

            let base;
            if (heat > 0.82) base = pal.sunCore;
            else if (heat > 0.54) base = pal.sunBright;
            else if (heat > 0.27) base = pal.sunOrange;
            else base = pal.sunRim;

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

        if (isT1Star) {
          // Ultra-cool M8V Red Dwarf: oversized boiling convection cells, deep starspot groups & blazing crimson flares
          const u = (lonRad / (Math.PI * 2) + 0.5) * T1_W;
          const v = (0.5 - latRad / Math.PI) * T1_H;
          const texX = ((Math.floor(u) % T1_W) + T1_W) % T1_W;
          const texY = clamp(Math.floor(v), 0, T1_H - 1);
          const texIdx = texY * T1_W + texX;

          const cell1 = noise3D(ex * 4.4 + solarT * 0.42, ey * 4.4 - solarT * 0.25, ez * 4.4 + solarT * 0.34);
          const cell2 = noise3D(ex * 10.5 - solarT * 0.68, ey * 10.5 + solarT * 0.52, ez * 10.5);
          const granule = cell1 * 0.66 + cell2 * 0.34;

          const spotVal = settings.sunSpots ? t1StarMap.spot[texIdx] : 0;
          const facVal = settings.sunSpots ? t1StarMap.facula[texIdx] : 0;

          let r, g, bl;
          if (spotVal > 0.64) {
            [r, g, bl] = pal.t1StarSpot;
          } else if (spotVal > 0.26) {
            const pMix = clamp((spotVal - 0.26) / 0.38, 0, 1);
            r = Math.round(pal.t1StarRim[0] + (pal.t1StarSpot[0] - pal.t1StarRim[0]) * pMix);
            g = Math.round(pal.t1StarRim[1] + (pal.t1StarSpot[1] - pal.t1StarRim[1]) * pMix);
            bl = Math.round(pal.t1StarRim[2] + (pal.t1StarSpot[2] - pal.t1StarRim[2]) * pMix);
          } else {
            const limbDark = Math.pow(nz, 0.56);
            const flareBoost = facVal > 0.35 && granule > 0.46 ? facVal * 0.62 : facVal * 0.30;
            const ditherShift = settings.dither ? bayer * 0.16 : 0;
            const heat = clamp(limbDark * 0.72 + (granule - 0.45) * 0.62 + flareBoost + ditherShift, 0, 1.18);

            let base;
            if (heat > 0.84) base = pal.t1StarCore;
            else if (heat > 0.56) base = pal.t1StarBright;
            else if (heat > 0.28) base = pal.t1StarRed;
            else base = pal.t1StarRim;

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

            if (inTerminator && pal.id !== 'dmg') {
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

    // 3b. 3D Raycasted Planetary Rings (Saturn & Uranus)
    if (isSaturn || isUranus) {
      this.drawPlanetaryRings(pal, settings, isUranus, R, cx, cy, cosVY, sinVY, cosP, sinP, cosT, sinT, sunWx, sunWy, sunWz);
    }

    // 4. Orbiting 3D Moons (Earth + Jupiter + Saturn + Uranus + Neptune + Pluto/Charon in 3D space!)
    if (settings.moon && (activeBody === 'earth' || isJupiter || isSaturn || isUranus || isNeptune || isPluto)) {
      const camDist = 4.6;
      const moons = activeBody === 'earth'
        ? [{ dist: 1.65, speed: 1.0, phase: 0, incl: 0.18, rFrac: 0.18, light: pal.moonLight, dark: pal.moonDark, seed: 4.2, flatY: true }]
        : isJupiter
          ? GALILEAN_MOONS
          : isSaturn
            ? SATURN_MOONS
            : isUranus
              ? URANUS_MOONS
              : isNeptune
                ? NEPTUNE_MOONS
                : PLUTO_MOONS;

      const useTrueColors = pal.id === 'earth' || pal.id === 'retro16';
      for (let i = 0; i < moons.length; i++) {
        const m = moons[i];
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

        // World -> Camera Space
        const mvx = mxW * cosVY - mzW * sinVY;
        const mvz1 = mxW * sinVY + mzW * cosVY;
        const mvy = myW * cosP - mvz1 * sinP;
        const mvz = myW * sinP + mvz1 * cosP;

        const persp = camDist / Math.max(1.5, camDist - mvz);
        const moonView = {
          sx: cx + mvx * R * persp,
          sy: cy - mvy * R * persp,
          zUnit: mvz,
          rUnit: m.rFrac * persp,
        };
        const moonPxR = Math.max(3, Math.round(R * m.rFrac * persp));
        const style = {
          light: useTrueColors ? m.light : pal.moonLight,
          dark: useTrueColors ? m.dark : pal.moonDark,
          seed: m.seed,
          kind: useTrueColors ? m.kind : null,
          eclipsed,
        };
        this.drawMoon(pal, settings, [sunVx, sunVy, sunVz], moonView, moonPxR, style);
      }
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
