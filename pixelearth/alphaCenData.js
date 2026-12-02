// Dedicated high-resolution (1024x512) procedural maps for the Alpha Centauri triple-star system
export const AC_W = 1024;
export const AC_H = 512;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2D(x, y) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ 0x5bf03635;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return (n ^ (n >>> 16)) / 4294967296;
}

function valueNoise2D(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2D(xi, yi);
  const b = hash2D(xi + 1, yi);
  const c = hash2D(xi, yi + 1);
  const d = hash2D(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm3D(vx, vy, vz, scale = 1.0) {
  const s = scale;
  const n1 = valueNoise2D(vx * 5.0 * s + vz * 2.5 * s + 7.2, vy * 5.0 * s - vz * 2.2 * s + 13.1);
  const n2 = valueNoise2D(vx * 12.0 * s - vy * 3.9 * s + 25.4, vz * 12.0 * s + vx * 4.7 * s + 9.6);
  const n3 = valueNoise2D(vy * 26.0 * s + vz * 8.1 * s + 51.0, vx * 26.0 * s - vy * 6.9 * s + 21.3);
  const n4 = valueNoise2D(vx * 52.0 * s + vy * 17.0 * s + 88.4, vz * 52.0 * s - vx * 15.0 * s + 31.7);
  return n1 * 0.45 + n2 * 0.28 + n3 * 0.17 + n4 * 0.10;
}

function makeTrigTables() {
  const rowSinLat = new Float32Array(AC_H);
  const rowCosLat = new Float32Array(AC_H);
  const rowLatD = new Float32Array(AC_H);
  const colLonD = new Float32Array(AC_W);
  const colCosLon = new Float32Array(AC_W);
  const colSinLon = new Float32Array(AC_W);
  for (let y = 0; y < AC_H; y++) {
    const lat = (0.5 - (y + 0.5) / AC_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
    rowLatD[y] = lat * 57.2957795;
  }
  for (let x = 0; x < AC_W; x++) {
    const lon = ((x + 0.5) / AC_W - 0.5) * Math.PI * 2;
    colLonD[x] = lon * 57.2957795;
    colCosLon[x] = Math.cos(lon);
    colSinLon[x] = Math.sin(lon);
  }
  return { rowSinLat, rowCosLat, rowLatD, colLonD, colCosLon, colSinLon };
}

function buildStarspotLayer(groups, seedStart) {
  const size = AC_W * AC_H;
  const spot = new Float32Array(size);
  const facula = new Float32Array(size);
  const { rowSinLat, rowCosLat, colLonD } = makeTrigTables();

  let seed = seedStart;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  for (const [gLatD, gLonD, gSize] of groups) {
    const spots = [
      [gLatD, gLonD, gSize],
      [gLatD + (rand() - 0.5) * 4, gLonD + gSize * 1.4, gSize * 0.62],
      [gLatD - (rand() - 0.5) * 3.5, gLonD - gSize * 0.9, gSize * 0.45],
    ];
    const pLat = gLatD * deg2rad;
    const pLon = gLonD * deg2rad;
    const pRad = gSize * 2.4 * deg2rad;
    const sinPL = Math.sin(pLat);
    const cosPL = Math.cos(pLat);
    const dLonB = Math.min(Math.PI, pRad / Math.max(0.22, cosPL));
    const minY = Math.max(0, Math.floor((0.5 - (pLat + pRad) / Math.PI) * AC_H));
    const maxY = Math.min(AC_H - 1, Math.ceil((0.5 - (pLat - pRad) / Math.PI) * AC_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * AC_W) + 2;
    const centerX = Math.floor((pLon / (Math.PI * 2) + 0.5) * AC_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * AC_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % AC_W + AC_W) % AC_W;
        const dLon = colLonD[x] * deg2rad - pLon;
        const cosD = clamp(sL * sinPL + cL * cosPL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > pRad) continue;
        const n = valueNoise2D(x * 0.13 + 3.1, y * 0.13 + 9.4);
        const rib = Math.max(0, 1 - Math.abs(n * 2 - 1) * 2.0);
        const idx = rowOff + x;
        facula[idx] = Math.max(facula[idx], clamp(rib * (1 - dist / pRad) * 1.55, 0, 1));
      }
    }

    for (const [sLatD, sLonD, radD] of spots) {
      const sLat = sLatD * deg2rad;
      const sLon = sLonD * deg2rad;
      const rad = radD * deg2rad;
      const maxR = rad * 1.5;
      const sinSL = Math.sin(sLat);
      const cosSL = Math.cos(sLat);
      const dLonS = Math.min(Math.PI, maxR / Math.max(0.22, cosSL));
      const sMinY = Math.max(0, Math.floor((0.5 - (sLat + maxR) / Math.PI) * AC_H));
      const sMaxY = Math.min(AC_H - 1, Math.ceil((0.5 - (sLat - maxR) / Math.PI) * AC_H));
      const sLonCells = Math.ceil((dLonS / (Math.PI * 2)) * AC_W) + 2;
      const sCenterX = Math.floor((sLon / (Math.PI * 2) + 0.5) * AC_W);

      for (let y = sMinY; y <= sMaxY; y++) {
        const sL = rowSinLat[y];
        const cL = rowCosLat[y];
        const rowOff = y * AC_W;
        for (let ox = -sLonCells; ox <= sLonCells; ox++) {
          const x = ((sCenterX + ox) % AC_W + AC_W) % AC_W;
          const dLon = colLonD[x] * deg2rad - sLon;
          const cosD = clamp(sL * sinSL + cL * cosSL * Math.cos(dLon), -1, 1);
          const dist = Math.acos(cosD);
          if (dist > maxR) continue;
          const rn = dist / rad;
          const ang = Math.atan2(y - (sMinY + sMaxY) * 0.5, ox);
          const fibril = (Math.sin(ang * 13 + valueNoise2D(x * 0.24, y * 0.24) * 4) * 0.5 + 0.5) * 0.16;
          const val = clamp((1.3 - rn) + fibril, 0, 1);
          const idx = rowOff + x;
          if (val > spot[idx]) spot[idx] = val;
        }
      }
    }
  }
  return { spot, facula, width: AC_W, height: AC_H };
}

// 1. Alpha Centauri A: bright G2V yellow-white solar twin with quiet fine spot belts
export function buildAlphaCenAMap() {
  return buildStarspotLayer([
    [14.0, 26.0, 4.8],
    [-16.0, -32.0, 5.2],
    [18.0, 114.0, 4.4],
    [-11.0, 156.0, 4.2],
    [12.0, -118.0, 4.6],
    [-20.0, -82.0, 4.0],
  ], 410011);
}

// 2. Alpha Centauri B: orange K1V dwarf star with darker active spot belts & intense chromosphere
export function buildAlphaCenBMap() {
  return buildStarspotLayer([
    [20.0, 18.0, 6.8],
    [-22.0, -24.0, 7.2],
    [15.0, 88.0, 6.2],
    [-26.0, 134.0, 6.6],
    [28.0, -96.0, 5.8],
    [-14.0, -148.0, 6.0],
    [42.0, 48.0, 5.4],
  ], 410022);
}

// 3. Alpha Centauri Ab: Warm amber-ochre & cream banded candidate giant orbiting Alpha Cen A
export function buildAlphaCenAbMap() {
  const size = AC_W * AC_H;
  const band = new Float32Array(size);
  const storm = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colCosLon, colSinLon } = makeTrigTables();

  const storms = [
    [-18.0, 24.0, 6.4, 12.0],  // Warm golden-copper anticyclone
    [22.0, -48.0, 4.2, 8.2],   // Northern cream-white storm oval
    [-34.0, 118.0, 3.6, 6.8],
  ];

  for (let y = 0; y < AC_H; y++) {
    const latD = rowLatD[y];
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * AC_W;

    for (let x = 0; x < AC_W; x++) {
      const lonRad = ((x + 0.5) / AC_W - 0.5) * Math.PI * 2;
      const lonDeg = lonRad * 57.2957795;
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const wave = valueNoise2D(lonRad * 4.0 + vx * 2.6 + 6.4, latD * 0.28 + 11.2) - 0.5;
      const fine = fbm3D(vx * 2.4, vy * 5.2, vz * 2.4, 1.0) - 0.5;
      const l = latD + wave * 3.8;

      const eqGlow = -Math.exp(-Math.pow(l / 8.5, 2)) * 0.72;
      const b1 = Math.exp(-Math.pow((l - 15.0) / 5.2, 2)) * 0.92;
      const b2 = Math.exp(-Math.pow((l + 16.5) / 5.6, 2)) * 0.88;
      const b3 = Math.exp(-Math.pow((l - 33.0) / 4.2, 2)) * 0.65;
      const b4 = Math.exp(-Math.pow((l + 35.0) / 4.4, 2)) * 0.68;
      const polar = Math.abs(l) > 60 ? (Math.abs(l) - 60) * 0.022 : 0;
      const ribbon = Math.sin(l * 1.15 + fine * 4.5) * 0.16;

      let bVal = clamp(eqGlow + b1 + b2 + b3 + b4 + polar + ribbon + fine * 0.36, -1, 1);
      let sVal = 0;
      for (let i = 0; i < storms.length; i++) {
        const [sLat, sLon, rLat, rLon] = storms[i];
        let dl = lonDeg - sLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const r = Math.hypot(dl / rLon, (latD - sLat) / rLat);
        if (r < 1.25) {
          if (r < 0.85) sVal = clamp((1 - r / 0.85) * 0.9 + 0.3, 0, 1);
          else bVal = clamp(bVal - (1 - (r - 0.85) / 0.4) * 0.8, -1, 1);
        }
      }

      const idx = rowOff + x;
      band[idx] = bVal;
      storm[idx] = sVal;
    }
  }

  return { band, storm, width: AC_W, height: AC_H };
}

// 4. Proxima Centauri: violent M5.5Ve flare red dwarf with huge dark starspot clusters & bright super-flares
export function buildProximaStarMap() {
  return buildStarspotLayer([
    [18.0, 14.0, 10.5],
    [-20.0, -32.0, 11.4],
    [12.0, 96.0, 9.8],
    [-34.0, 142.0, 10.2],
    [28.0, -108.0, 9.2],
    [64.0, 20.0, 11.5],
    [-62.0, -134.0, 10.8],
  ], 410044);
}

// 5. Proxima d: tiny scorched silicate sub-Earth packed with cratered basalt plains, canyon scarps & bright rays
export function buildProximaDMap() {
  const size = AC_W * AC_H;
  const elev = new Float32Array(size);
  const dark = new Float32Array(size);
  const rays = new Float32Array(size);
  const { rowSinLat, rowCosLat, colLonD, colCosLon, colSinLon } = makeTrigTables();

  for (let y = 0; y < AC_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * AC_W;

    for (let x = 0; x < AC_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz, 1.18);
      const ridge = Math.abs(valueNoise2D(vx * 14 + 3.1, vy * 14 - vz * 9.5) - 0.5) * 2;
      const scarp = ridge < 0.08 ? (0.08 - ridge) * 2.5 : 0;
      const idx = rowOff + x;
      elev[idx] = clamp(0.46 + (n - 0.5) * 0.38 + scarp, 0.05, 1.0);
      dark[idx] = clamp(0.24 + (1 - n) * 0.58, 0.04, 0.95);
    }
  }

  let seed = 410055;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;
  const craters = [
    [16.0, 18.0, 14.0, true, 0.85],
    [-22.0, -44.0, 11.5, true, 0.65],
    [-8.0, 108.0, 10.5, true, 0.55],
    [28.0, -124.0, 5.2, false, 0.90],
    [-14.0, 32.0, 4.4, false, 0.84],
  ];
  for (let i = 0; i < 290; i++) {
    const latD = Math.asin(rand() * 1.9 - 0.95) * 57.2957795;
    const lonD = (rand() - 0.5) * 356;
    const radD = rand() > 0.88 ? 4.2 + rand() * 4.0 : 1.1 + rand() * 2.1;
    craters.push([latD, lonD, radD, false, rand() > 0.93 ? 0.65 : 0]);
  }

  for (const [cLatD, cLonD, radD, isBasin, rayStr] of craters) {
    const cLat = cLatD * deg2rad;
    const cLon = cLonD * deg2rad;
    const rad = radD * deg2rad;
    const maxR = rad * (rayStr > 0.2 ? 2.8 : 1.48);
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);
    const dLonB = Math.min(Math.PI, maxR / Math.max(0.2, cosCL));
    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxR) / Math.PI) * AC_H));
    const maxY = Math.min(AC_H - 1, Math.ceil((0.5 - (cLat - maxR) / Math.PI) * AC_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * AC_W) + 2;
    const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * AC_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * AC_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % AC_W + AC_W) % AC_W;
        const dLon = colLonD[x] * deg2rad - cLon;
        const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > maxR) continue;
        const rn = dist / rad;
        const idx = rowOff + x;
        if (rn < 1.0) {
          elev[idx] = clamp(elev[idx] - (isBasin ? 0.28 : 0.16) * (1 - rn * rn), 0.04, 1.0);
          if (isBasin) dark[idx] = clamp(dark[idx] + 0.34 * (1 - rn * 0.5), 0.04, 0.96);
        } else if (rn < 1.48) {
          const t = (rn - 1.0) / 0.48;
          elev[idx] = clamp(elev[idx] + 0.12 * Math.exp(-t * t * 5.0), 0.04, 1.0);
        }
        if (rayStr > 0.2 && rn > 0.78) {
          const az = Math.atan2(Math.sin(dLon) * cL, cL * sinCL - sL * cosCL * Math.cos(dLon));
          const spoke = Math.max(0, Math.sin(az * 7 + cLatD) * 0.6 + Math.cos(az * 11 - cLonD) * 0.4);
          const fade = clamp(1 - (rn - 0.78) / (maxR / rad - 0.78), 0, 1);
          rays[idx] = Math.max(rays[idx], clamp(spoke * fade * rayStr, 0, 1));
        }
      }
    }
  }

  return { elev, dark, rays, width: AC_W, height: AC_H };
}

// 6. Proxima b: Tidally locked exoplanet with Proxima-lit eyeball archipelago sea, crimson alien flora & nightside glacier
export function buildProximaBMap() {
  const size = AC_W * AC_H;
  const elev = new Float32Array(size);
  const land = new Uint8Array(size);
  const ice = new Uint8Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = makeTrigTables();

  for (let y = 0; y < AC_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * AC_W;

    for (let x = 0; x < AC_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz, 1.08);
      const fine = valueNoise2D(vx * 20 + 6.4, vy * 20 - vz * 11.2);
      const zenith = vz + (n - 0.5) * 0.38;

      let h;
      let isLand = 0;
      let isIce = 0;
      if (zenith < -0.22) {
        isIce = 1;
        h = 0.64 + (n - 0.5) * 0.26;
      } else {
        const contCheck = n + (fine - 0.5) * 0.18 + clamp((0.50 - zenith) * 0.26, -0.05, 0.24);
        if (contCheck > 0.495) {
          isLand = 1;
          h = clamp(0.42 + (contCheck - 0.495) * 1.45, 0.42, 0.96);
        } else {
          h = clamp(0.14 + n * 0.22, 0.04, 0.36);
        }
      }

      const idx = rowOff + x;
      elev[idx] = h;
      land[idx] = isLand;
      ice[idx] = isIce;
    }
  }

  return { elev, land, ice, width: AC_W, height: AC_H };
}
