// Procedural equirectangular maps (512x256) for Kepler-186, 55 Cancri, and Gargantua worlds
export const EX_W = 512;
export const EX_H = 256;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2D(x, y) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ 0x5bf03635;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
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

function fbm3D(vx, vy, vz, off = 0, scale = 1.0) {
  const s = scale;
  const n1 = valueNoise2D(vx * 4.5 * s + vz * 2.2 * s + 6.3 + off, vy * 4.5 * s - vz * 2.0 * s + 12.1);
  const n2 = valueNoise2D(vx * 10.5 * s - vy * 3.5 * s + 24.4, vz * 10.5 * s + vx * 4.2 * s + 8.6 - off);
  const n3 = valueNoise2D(vy * 22.0 * s + vz * 7.4 * s + 48.0, vx * 22.0 * s - vy * 5.8 * s + 19.3);
  return n1 * 0.50 + n2 * 0.32 + n3 * 0.18;
}

let cachedTrig = null;
function getTrig() {
  if (cachedTrig) return cachedTrig;
  const rowSinLat = new Float32Array(EX_H);
  const rowCosLat = new Float32Array(EX_H);
  const rowLatD = new Float32Array(EX_H);
  const colLonD = new Float32Array(EX_W);
  const colCosLon = new Float32Array(EX_W);
  const colSinLon = new Float32Array(EX_W);
  for (let y = 0; y < EX_H; y++) {
    const lat = (0.5 - (y + 0.5) / EX_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
    rowLatD[y] = lat * 57.2957795;
  }
  for (let x = 0; x < EX_W; x++) {
    const lon = ((x + 0.5) / EX_W - 0.5) * Math.PI * 2;
    colLonD[x] = lon * 57.2957795;
    colCosLon[x] = Math.cos(lon);
    colSinLon[x] = Math.sin(lon);
  }
  cachedTrig = { rowSinLat, rowCosLat, rowLatD, colLonD, colCosLon, colSinLon };
  return cachedTrig;
}

function buildStarLayer(groups, seedStart) {
  const size = EX_W * EX_H;
  const spot = new Float32Array(size);
  const facula = new Float32Array(size);
  const { rowSinLat, rowCosLat, colLonD } = getTrig();
  let seed = seedStart >>> 0;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  for (const [gLatD, gLonD, gSize] of groups) {
    const pLat = gLatD * deg2rad;
    const pLon = gLonD * deg2rad;
    const pRad = gSize * 2.5 * deg2rad;
    const sinPL = Math.sin(pLat);
    const cosPL = Math.cos(pLat);
    const dLonB = Math.min(Math.PI, pRad / Math.max(0.22, cosPL));
    const minY = Math.max(0, Math.floor((0.5 - (pLat + pRad) / Math.PI) * EX_H));
    const maxY = Math.min(EX_H - 1, Math.ceil((0.5 - (pLat - pRad) / Math.PI) * EX_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * EX_W) + 2;
    const centerX = Math.floor((pLon / (Math.PI * 2) + 0.5) * EX_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * EX_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % EX_W + EX_W) % EX_W;
        const dLon = colLonD[x] * deg2rad - pLon;
        const cosD = clamp(sL * sinPL + cL * cosPL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > pRad) continue;
        const rn = dist / (gSize * deg2rad);
        const idx = rowOff + x;
        const n = valueNoise2D(x * 0.16 + seedStart, y * 0.16 + 7.1);
        if (rn < 1.15) {
          spot[idx] = Math.max(spot[idx], clamp((1.15 - rn) * 0.92 + (n - 0.5) * 0.35, 0, 1));
        } else {
          const ring = 1 - Math.abs(rn - 1.65) / 0.85;
          facula[idx] = Math.max(facula[idx], clamp(ring * 0.8 + (rand() - 0.5) * 0.12, 0, 1));
        }
      }
    }
  }
  return { spot, facula, width: EX_W, height: EX_H };
}

function buildCrateredWorld(seedStart, ridgeFreq, canyonCut, basinCount, craterCount, hasRays = true) {
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const dark = new Float32Array(size);
  const rays = new Float32Array(size);
  const { rowSinLat, rowCosLat, colLonD, colCosLon, colSinLon } = getTrig();

  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const n = fbm3D(vx, vy, vz, seedStart * 0.01, 1.1);
      const ridge = Math.abs(valueNoise2D(vx * ridgeFreq + 4.1, vy * ridgeFreq - vz * 8.2) - 0.5) * 2;
      const scarp = ridge < canyonCut ? (canyonCut - ridge) * 2.4 : 0;
      const idx = rowOff + x;
      elev[idx] = clamp(0.48 + (n - 0.5) * 0.38 + scarp, 0.05, 1.0);
      dark[idx] = clamp(0.25 + (1 - n) * 0.56, 0.04, 0.95);
    }
  }

  let seed = seedStart >>> 0;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;
  const craters = [];
  for (let i = 0; i < basinCount; i++) {
    craters.push([(rand() - 0.5) * 110, (rand() - 0.5) * 320, 9 + rand() * 8, true, hasRays && rand() > 0.4 ? 0.72 : 0]);
  }
  for (let i = 0; i < craterCount; i++) {
    craters.push([Math.asin(rand() * 1.9 - 0.95) * 57.2957795, (rand() - 0.5) * 356, 1.4 + rand() * 3.8, false, hasRays && rand() > 0.92 ? 0.75 : 0]);
  }

  for (const [cLatD, cLonD, radD, isBasin, rayStr] of craters) {
    const cLat = cLatD * deg2rad;
    const cLon = cLonD * deg2rad;
    const rad = radD * deg2rad;
    const maxR = rad * (rayStr > 0.2 ? 2.8 : 1.48);
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);
    const dLonB = Math.min(Math.PI, maxR / Math.max(0.2, cosCL));
    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxR) / Math.PI) * EX_H));
    const maxY = Math.min(EX_H - 1, Math.ceil((0.5 - (cLat - maxR) / Math.PI) * EX_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * EX_W) + 2;
    const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * EX_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * EX_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % EX_W + EX_W) % EX_W;
        const dLon = colLonD[x] * deg2rad - cLon;
        const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > maxR) continue;
        const rn = dist / rad;
        const idx = rowOff + x;
        if (rn < 1.0) {
          elev[idx] = clamp(elev[idx] - (isBasin ? 0.26 : 0.16) * (1 - rn * rn), 0.04, 1.0);
          if (isBasin) dark[idx] = clamp(dark[idx] + 0.30 * (1 - rn * 0.45), 0.04, 0.96);
        } else if (rn < 1.48) {
          const t = (rn - 1.0) / 0.48;
          elev[idx] = clamp(elev[idx] + 0.12 * Math.exp(-t * t * 5.0), 0.04, 1.0);
        }
        if (rayStr > 0.2 && rn > 0.8) {
          const az = Math.atan2(Math.sin(dLon) * cL, cL * sinCL - sL * cosCL * Math.cos(dLon));
          const spoke = Math.max(0, Math.sin(az * 7 + cLatD) * 0.6 + Math.cos(az * 11 - cLonD) * 0.4);
          const fade = clamp(1 - (rn - 0.8) / (maxR / rad - 0.8), 0, 1);
          rays[idx] = Math.max(rays[idx], clamp(spoke * fade * rayStr, 0, 1));
        }
      }
    }
  }
  return { elev, dark, rays, width: EX_W, height: EX_H };
}

function buildBandedGiant(seedOff, storms, bandFreq = 1.15, mode = 'standard') {
  const size = EX_W * EX_H;
  const band = new Float32Array(size);
  const storm = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colCosLon, colSinLon } = getTrig();

  for (let y = 0; y < EX_H; y++) {
    const latD = rowLatD[y];
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const lonRad = ((x + 0.5) / EX_W - 0.5) * Math.PI * 2;
      const lonDeg = lonRad * 57.2957795;
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const wave = valueNoise2D(lonRad * 4.2 + vx * 2.5 + seedOff, latD * 0.28 + 9.4) - 0.5;
      const fine = fbm3D(vx * 2.4, vy * 4.8, vz * 2.4, seedOff, 1.0) - 0.5;
      let bVal;
      if (mode === 'chevron') {
        // Supersonic Y/V chevron cloud plumes & deep hot thermal cloud rifts
        const chevLat = Math.abs(latD) * 0.95 + Math.cos(lonRad * 2.0 + wave * 3.4) * 18.0;
        const plume = Math.sin(lonRad * 3.0 - Math.abs(latD) * 0.11 + fine * 4.5);
        bVal = clamp(Math.sin(chevLat * 0.17 * bandFreq) * 0.68 + plume * 0.48 + fine * 0.46, -1, 1);
      } else if (mode === 'cyclone') {
        // Diagonal shear waves & billowing deep-atmosphere storm cells
        const tiltCoord = latD * 0.21 + Math.sin(lonRad * 2.0 + latD * 0.06) * 1.8 + wave * 4.8;
        const cell = fbm3D(vx * 4.4, vy * 4.4, vz * 4.4, seedOff + 7.1, 1.2) - 0.5;
        bVal = clamp(Math.sin(tiltCoord * bandFreq) * 0.72 + Math.cos(tiltCoord * 2.3 + cell * 5.2) * 0.36 + cell * 0.48, -1, 1);
      } else {
        const l = latD + wave * 3.8;
        bVal = clamp(Math.sin(l * 0.14 * bandFreq) * 0.68 + Math.sin(l * 0.36 * bandFreq + fine * 3.5) * 0.24 + fine * 0.34, -1, 1);
        if (Math.abs(l) > 62) bVal = clamp(bVal + (Math.abs(l) - 62) * 0.02, -1, 1);
      }

      let sVal = 0;
      for (const [sLat, sLon, rLat, rLon] of storms) {
        let dl = lonDeg - sLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const nx = dl / rLon;
        const ny = (latD - sLat) / rLat;
        const r = Math.hypot(nx, ny);
        if (r < 1.32) {
          if (mode === 'cyclone') {
            const ang = Math.atan2(ny, nx);
            const arm = Math.sin(ang * 2.0 + r * 8.2 + fine * 2.2);
            if (r < 0.28) sVal = Math.max(sVal, 0.98);
            else if (r < 1.15 && arm > -0.15) sVal = Math.max(sVal, clamp((1 - r / 1.15) * (0.62 + arm * 0.45), 0, 1));
            else bVal = clamp(bVal - (1 - r / 1.32) * 0.75, -1, 1);
          } else {
            if (r < 0.88) sVal = Math.max(sVal, clamp((1 - r / 0.88) * 0.95 + 0.34, 0, 1));
            else bVal = clamp(bVal - (1 - (r - 0.88) / 0.40) * 0.82, -1, 1);
          }
        }
      }
      const idx = rowOff + x;
      band[idx] = bVal;
      storm[idx] = sVal;
    }
  }
  return { band, storm, width: EX_W, height: EX_H };
}

// === KEPLER-186 SYSTEM ===
export function buildK186StarMap() {
  return buildStarLayer([[18, 22, 8.2], [-22, -38, 7.6], [14, 108, 7.0], [-28, -124, 6.8], [34, 62, 5.4]], 186001);
}
export function buildK186bMap() {
  return buildCrateredWorld(186002, 12.5, 0.09, 3, 210, true);
}
export function buildK186cMap() {
  // Super-heated amber/sulfuric chevron cloud decks with bright front vortex & glowing sub-cloud thermal rifts
  return buildBandedGiant(18.6, [[10, -24, 8.5, 16], [-20, 68, 6.5, 12]], 0.95, 'chevron');
}
export function buildK186dMap() {
  // Rust-amber rocky Super-Earth with volcanic scarps & basins
  return buildCrateredWorld(186004, 10.5, 0.12, 4, 160, false);
}
export function buildK186eMap() {
  return buildCrateredWorld(186005, 13.0, 0.08, 3, 200, true);
}
export function buildK186fMap() {
  // Habitable outer temperate world: cobalt oceans, rusty amber continents, clouds & ice caps
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const land = new Uint8Array(size);
  const ice = new Uint8Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const nRaw = fbm3D(vx, vy, vz, 18.6, 1.05);
      const n = clamp(0.5 + (nRaw - 0.5) * 2.2, 0.02, 0.98);
      const idx = rowOff + x;
      if (Math.abs(latD) > 70 + (n - 0.5) * 18) {
        ice[idx] = 1;
        elev[idx] = 0.72;
      } else if (n > 0.48) {
        land[idx] = 1;
        elev[idx] = clamp(0.42 + (n - 0.48) * 1.15, 0.42, 0.96);
      } else {
        elev[idx] = clamp(0.14 + n * 0.42, 0.04, 0.39);
      }
    }
  }
  return { elev, land, ice, width: EX_W, height: EX_H };
}

// === SOLAR SMASH ALPHA CENTAURI & EXOTIC WORLDS ===
export function buildAdrStarMap() {
  return buildStarLayer([[16, -18, 7.2], [-20, 38, 6.8], [24, 122, 6.0], [-14, -124, 5.8], [46, 48, 6.2]], 77001);
}

export function buildIgnisMap() {
  // Shattered dark obsidian plates split by narrow jagged volcanic lava faults & magma calderas
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const lava = new Float32Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const nRaw = fbm3D(vx, vy, vz, 7.7, 1.15);
      const crust = clamp(0.5 + (nRaw - 0.5) * 3.0, 0.02, 0.98);
      // Contrast-stretched winding tectonic fault curves across 3D sphere
      const t1 = valueNoise2D(vx * 3.4 + vz * 1.9 + 5.2, vy * 3.4 - vz * 1.4 + 9.8);
      const t2 = valueNoise2D(vz * 4.6 - vx * 1.7 + 18.4, vy * 4.6 + vx * 2.1 + 3.1);
      const crack1 = Math.abs(t1 - 0.5 + (crust - 0.5) * 0.18) * 2;
      const crack2 = Math.abs(t2 - 0.5 - (crust - 0.5) * 0.16) * 2;
      const crack = Math.min(crack1, crack2 * 1.15);
      const caldera = crust < 0.22 ? clamp((0.22 - crust) * 4.5, 0, 1) : 0;
      const riftMagma = crack < 0.085 ? clamp((0.085 - crack) / 0.085, 0, 1) : 0;
      const idx = rowOff + x;
      elev[idx] = crust;
      lava[idx] = Math.max(caldera, riftMagma);
    }
  }
  return { elev, lava, width: EX_W, height: EX_H };
}

export function buildMachinaMap() {
  // Cybernetic Machine World: hex armor plates, glowing geometric circuit traces, equatorial trench & reactor hubs
  const size = EX_W * EX_H;
  const plate = new Float32Array(size);
  const circuit = new Float32Array(size);
  const core = new Float32Array(size);
  const { rowLatD } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const latD = rowLatD[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const lonD = ((x + 0.5) / EX_W - 0.5) * 360;
      const idx = rowOff + x;
      // Armor plate blocks & micro-paneling
      const bx = Math.floor(x / 12);
      const by = Math.floor(y / 10);
      const h = hash2D(bx + 17, by + 31);
      const seamX = (x % 12) === 0;
      const seamY = (y % 10) === 0;
      const isTrench = Math.abs(latD) < 5.5;
      plate[idx] = isTrench ? 0.12 : (seamX || seamY) ? 0.24 : 0.42 + h * 0.48;

      // Crisp 90-degree geometric PCB circuit busses
      const busLat = (Math.abs(Math.round(latD)) % 18 === 0) && (hash2D(bx, by + 5) > 0.35);
      const busLon = (Math.abs(Math.round(lonD)) % 24 === 0) && (hash2D(bx + 9, by) > 0.4);
      if (isTrench) {
        circuit[idx] = Math.abs(latD) < 2.0 ? 0.92 : 0.45;
      } else if (busLat || busLon) {
        circuit[idx] = 0.85;
      } else if (h > 0.84 && ((x % 4 === 2) || (y % 4 === 2))) {
        circuit[idx] = 0.65;
      }

      // Massive planetary core reactors at geometric nodes
      const rGridLat = Math.abs((latD + 180) % 45 - 22.5);
      const rGridLon = Math.abs((lonD + 180) % 60 - 30);
      const dNode = Math.hypot(rGridLat, rGridLon);
      if (dNode < 4.2) {
        core[idx] = clamp(1 - dNode / 4.2, 0.2, 1.0);
      }
    }
  }
  return { plate, circuit, core, width: EX_W, height: EX_H };
}

export function buildPersephoneMap() {
  // Solar Smash Persephone: lush violet/amethyst continents, deep indigo seas, glowing turquoise veins & alien cities
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const land = new Uint8Array(size);
  const glow = new Float32Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      // Broad spherical harmonics + FBM so continents reliably cover ~48% across all faces
      const harmonic = 0.5 + 0.24 * Math.sin(vx * 3.1 + vy * 2.2) + 0.18 * Math.cos(vz * 3.4 - vy * 2.6);
      const nRaw = fbm3D(vx, vy, vz, 31.4, 1.0);
      const n = clamp(harmonic * 0.55 + (0.5 + (nRaw - 0.5) * 2.8) * 0.45, 0.02, 0.98);
      const veinN = valueNoise2D(vx * 6.5 + vz * 3.2 + 4.1, vy * 6.5 - vz * 2.8 + 9.2);
      const cityBlob = valueNoise2D(vx * 11.2 + 12.1, vy * 11.2 + vz * 8.4);
      const vein = Math.abs(veinN - 0.5);
      const idx = rowOff + x;
      if (n > 0.50) {
        land[idx] = 1;
        elev[idx] = clamp(0.46 + (n - 0.50) * 1.05, 0.46, 0.98);
        if (vein < 0.048 || cityBlob > 0.72) {
          glow[idx] = cityBlob > 0.72 ? 0.96 : 0.76;
        }
      } else {
        elev[idx] = clamp(0.12 + n * 0.56, 0.04, 0.42);
        if (n > 0.43 && vein < 0.042) glow[idx] = 0.68;
      }
    }
  }
  return { elev, land, glow, width: EX_W, height: EX_H };
}

export function buildPerchtaMap() {
  // Solar Smash Perchta: swirling deep sapphire & frost-white cloudy gas giant with prominent spiral cyan hurricanes
  return buildBandedGiant(48.2, [[10, 22, 13.0, 21], [-18, -82, 9.5, 15], [26, 132, 8.0, 14]], 1.08, 'cyclone');
}

export function buildGhostMap() {
  // Solar Smash Ghost Planet: spectral ethereal void continents & glowing phantom ectoplasm filaments
  const size = EX_W * EX_H;
  const wisp = new Float32Array(size);
  const core = new Float32Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const h = 0.5 + 0.25 * Math.sin(vx * 3.2 - vy * 2.5) + 0.20 * Math.cos(vz * 3.8 + vx * 1.9);
      const n = fbm3D(vx, vy, vz, 61.4, 1.3);
      const swirl = valueNoise2D(vx * 5.2 + vy * 3.1, vz * 5.2 - vy * 2.8);
      const idx = rowOff + x;
      wisp[idx] = clamp(h * 0.5 + (0.5 + (n - 0.5) * 2.6) * 0.5, 0.02, 0.98);
      core[idx] = Math.abs(swirl - 0.5) < 0.055 ? 0.9 : 0;
    }
  }
  return { wisp, core, width: EX_W, height: EX_H };
}

export function buildNyxMap() {
  // Faceted Emerald-Cyan Crystalline Ice World (sharp 3D polyhedral crystal planes & prism ridges)
  const size = EX_W * EX_H;
  const facet = new Float32Array(size);
  const ridge = new Float32Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = getTrig();
  const axes = [
    [1, 0, 0], [0, 1, 0], [0, 0, 1],
    [0.577, 0.577, 0.577], [-0.577, 0.577, 0.577], [0.577, -0.577, 0.577], [0.577, 0.577, -0.577],
    [0.707, 0.707, 0], [0.707, -0.707, 0], [0, 0.707, 0.707], [0, 0.707, -0.707], [0.707, 0, 0.707], [-0.707, 0, 0.707],
  ];
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const n = fbm3D(vx, vy, vz, 41.2, 1.35);
      // Find top two polyhedral face alignments for razor crystal seams
      let best1 = -1;
      let best2 = -1;
      let bestIdx = 0;
      for (let a = 0; a < axes.length; a++) {
        const ax = axes[a];
        const d = Math.abs(vx * ax[0] + vy * ax[1] + vz * ax[2]) + (a % 3) * 0.015;
        if (d > best1) {
          best2 = best1;
          best1 = d;
          bestIdx = a;
        } else if (d > best2) {
          best2 = d;
        }
      }
      const edgeGap = best1 - best2;
      const idx = rowOff + x;
      const baseTilt = ((bestIdx * 37) % 10) / 10;
      facet[idx] = clamp(0.24 + baseTilt * 0.56 + (n - 0.48) * 0.45, 0.08, 0.96);
      ridge[idx] = clamp(edgeGap < 0.048 ? 1 - edgeGap / 0.048 : 0, 0, 1);
    }
  }
  return { facet, ridge, width: EX_W, height: EX_H };
}

// === GARGANTUA (INTERSTELLAR) PLANETS ===
export function buildMillerMap() {
  // Endless deep sapphire ocean world + sweeping tidal megawave wall!
  const size = EX_W * EX_H;
  const wave = new Float32Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const n = fbm3D(vx, vy, vz, 3.1, 1.3);
      const swell = Math.sin(vx * 7.5 + vy * 1.6 + n * 2.4) * 0.5 + 0.5;
      // Monumental equatorial/meridional tidal megawave walls
      const wall = Math.exp(-Math.pow((vx - 0.18 + (n - 0.5) * 0.14) / 0.085, 2));
      const wall2 = Math.exp(-Math.pow((vx + 0.72 + (n - 0.5) * 0.12) / 0.095, 2)) * 0.75;
      wave[rowOff + x] = clamp(swell * 0.35 + wall * 0.85 + wall2 * 0.6, 0, 1);
    }
  }
  return { wave, width: EX_W, height: EX_H };
}

export function buildMannMap() {
  // Frozen ammonia ice clouds & fractured slate-blue glaciers
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const ridge = new Float32Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const n = fbm3D(vx, vy, vz, 9.2, 1.2);
      const frac = Math.abs(valueNoise2D(vx * 9.5 + 3.2, vy * 8.0 - vz * 6.4) - 0.5) * 2;
      const idx = rowOff + x;
      elev[idx] = clamp(0.45 + (n - 0.5) * 0.45, 0.08, 0.96);
      ridge[idx] = clamp(frac < 0.16 ? 1 - frac / 0.16 : 0, 0, 1);
    }
  }
  return { elev, ridge, width: EX_W, height: EX_H };
}

export function buildEdmundsMap() {
  // Habitable desert oasis: warm rust-ochre canyon plateaus + turquoise inland seas & polar frost
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const land = new Uint8Array(size);
  const ice = new Uint8Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const nRaw = fbm3D(vx, vy, vz, 27.4, 1.1);
      const n = clamp(0.5 + (nRaw - 0.5) * 2.2, 0.02, 0.98);
      const idx = rowOff + x;
      if (Math.abs(latD) > 74 + (n - 0.5) * 14) {
        ice[idx] = 1;
        elev[idx] = 0.72;
      } else if (n > 0.42) {
        land[idx] = 1;
        elev[idx] = clamp(0.42 + (n - 0.42) * 1.05, 0.42, 0.96);
      } else {
        elev[idx] = clamp(0.14 + n * 0.45, 0.04, 0.39);
      }
    }
  }
  return { elev, land, ice, width: EX_W, height: EX_H };
}

// === OUTER WILDS (HEARTHIAN SYSTEM) PLANETS ===
export function buildOwSunMap() {
  return buildStarLayer([[14, -26, 8.8], [-18, 44, 8.2], [26, 138, 7.2], [-22, -118, 6.8], [40, -60, 5.6]], 42001);
}

export function buildEmberTwinMap() {
  // Sandstone mesas, carved desert canyons, striated dunes & subterranean Sunless City glow fissures
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const canyon = new Float32Array(size);
  const glow = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const strata = Math.sin(vy * 22.0 + valueNoise2D(vx * 5.0 + 3.2, vz * 5.0 + 1.4) * 3.5) * 0.14;
      const nRaw = fbm3D(vx, vy, vz, 14.2, 1.15);
      const mesa = clamp(0.52 + (nRaw - 0.5) * 2.4 + strata, 0.04, 0.98);
      const r1 = Math.abs(valueNoise2D(vx * 4.4 + vz * 2.1 + 7.2, vy * 4.8 - vz * 1.6 + 2.9) - 0.5) * 2;
      const r2 = Math.abs(valueNoise2D(vz * 5.6 - vx * 2.4 + 19.1, vy * 4.2 + vx * 1.9 + 11.3) - 0.5) * 2;
      const gorge = Math.min(r1, r2 * 1.12);
      const cut = gorge < 0.14 ? clamp((0.14 - gorge) / 0.14, 0, 1) : 0;
      const sandBelt = Math.abs(latD) < 16 ? clamp(1 - Math.abs(latD) / 16, 0, 1) * 0.45 : 0;
      const idx = rowOff + x;
      elev[idx] = clamp(mesa - cut * 0.45, 0.04, 0.98);
      canyon[idx] = Math.max(cut, sandBelt);
      glow[idx] = cut > 0.56 ? clamp((cut - 0.56) / 0.44, 0, 1) : 0;
    }
  }
  return { elev, canyon, glow, width: EX_W, height: EX_H };
}

export function buildTimberHearthMap() {
  // Lush pine continents, cyan geyser crater basins, rivers, cozy campfire lights & light polar frost
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const land = new Uint8Array(size);
  const ice = new Uint8Array(size);
  const geyser = new Float32Array(size);
  const glow = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colCosLon, colSinLon } = getTrig();
  const geysers = [
    [12, -18, 12], [-22, 56, 10], [34, 104, 9], [-8, -112, 11], [46, -54, 8], [-40, 12, 9],
  ];
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const nRaw = fbm3D(vx, vy, vz, 22.7, 1.05);
      const n = clamp(0.5 + (nRaw - 0.5) * 2.25, 0.02, 0.98);
      const river = Math.abs(valueNoise2D(vx * 5.2 + 3.1, vy * 5.2 - vz * 4.2 + 8.6) - 0.5) * 2;
      const camp = valueNoise2D(vx * 16.0 + 5.3, vy * 16.0 + vz * 12.1);
      const idx = rowOff + x;
      if (Math.abs(latD) > 76 + (n - 0.5) * 12) {
        ice[idx] = 1;
        elev[idx] = 0.78;
      } else if (river < 0.085 && n > 0.44) {
        land[idx] = 0;
        elev[idx] = 0.28;
        geyser[idx] = 0.72;
      } else if (n > 0.44) {
        land[idx] = 1;
        elev[idx] = clamp(0.45 + (n - 0.44) * 1.05, 0.45, 0.98);
        if (camp > 0.80 && Math.abs(latD) < 55) glow[idx] = clamp((camp - 0.80) * 5.0, 0.25, 1.0);
      } else {
        elev[idx] = clamp(0.14 + n * 0.48, 0.04, 0.39);
      }
    }
  }
  const deg2rad = Math.PI / 180;
  for (const [gLatD, gLonD, gSize] of geysers) {
    const pLat = gLatD * deg2rad, pLon = gLonD * deg2rad, pRad = gSize * deg2rad;
    const sp = Math.sin(pLat), cp = Math.cos(pLat);
    for (let y = 0; y < EX_H; y++) {
      const sL = rowSinLat[y], cL = rowCosLat[y];
      const rowOff = y * EX_W;
      for (let x = 0; x < EX_W; x++) {
        const lon = ((x + 0.5) / EX_W - 0.5) * Math.PI * 2;
        const d = Math.acos(clamp(sL * sp + cL * cp * Math.cos(lon - pLon), -1, 1));
        if (d < pRad) {
          const rn = d / pRad;
          const idx = rowOff + x;
          if (rn < 0.62) {
            land[idx] = 0;
            elev[idx] = 0.22;
            geyser[idx] = clamp(1 - rn / 0.62, 0.35, 1);
            glow[idx] = 0;
          } else {
            land[idx] = 1;
            elev[idx] = Math.max(elev[idx], 0.84);
          }
        }
      }
    }
  }
  return { elev, land, ice, geyser, glow, width: EX_W, height: EX_H };
}

export function buildBrittleHollowMap() {
  // Fractured basalt plates over glowing violet-magenta black-hole core fissures & icy crust shards
  const size = EX_W * EX_H;
  const elev = new Float32Array(size);
  const crack = new Float32Array(size);
  const ice = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y];
    const cL = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x];
      const vy = sL;
      const vz = cL * colCosLon[x];
      const n = fbm3D(vx, vy, vz, 37.9, 1.25);
      const t1 = Math.abs(valueNoise2D(vx * 3.8 + vz * 1.8 + 4.4, vy * 3.8 - vz * 1.9 + 11.2) - 0.5) * 2;
      const t2 = Math.abs(valueNoise2D(vz * 4.5 - vx * 2.1 + 15.6, vy * 4.5 + vx * 1.4 + 6.7) - 0.5) * 2;
      const rift = Math.min(t1, t2 * 1.08);
      const holeBasin = n < 0.26 ? clamp((0.26 - n) * 4.0, 0, 1) : 0;
      const fissure = rift < 0.115 ? clamp((0.115 - rift) / 0.115, 0, 1) : 0;
      const idx = rowOff + x;
      elev[idx] = clamp(0.45 + (n - 0.5) * 1.8, 0.05, 0.98);
      crack[idx] = Math.max(holeBasin, fissure);
      ice[idx] = (Math.abs(latD) > 60 || n > 0.72) ? clamp((n - 0.42) * 1.6, 0, 1) : 0;
    }
  }
  return { elev, crack, ice, width: EX_W, height: EX_H };
}

export function buildGiantsDeepMap() {
  // Vivid emerald/jade swirling ocean & giant cyan cyclone vortices + floating green islands
  const base = buildBandedGiant(64.5, [[14, -36, 15.0, 22], [-22, 62, 13.0, 19], [28, 146, 11.0, 16], [-12, -138, 10.0, 15]], 1.12, 'cyclone');
  const size = EX_W * EX_H;
  const island = new Float32Array(size);
  const { rowSinLat, rowCosLat, rowLatD, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y], cL = rowCosLat[y], latD = rowLatD[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      if (Math.abs(latD) > 58) continue;
      const vx = cL * colSinLon[x], vy = sL, vz = cL * colCosLon[x];
      const blob = fbm3D(vx, vy, vz, 88.2, 1.45);
      if (blob > 0.67) island[rowOff + x] = clamp((blob - 0.67) * 5.2, 0, 1);
    }
  }
  return { ...base, island };
}

export function buildDarkBrambleMap() {
  // Shattered thorny silver-frost pod shell cracked into eerie teal mist & glowing anglerfish lure lights
  const size = EX_W * EX_H;
  const shell = new Float32Array(size);
  const mist = new Float32Array(size);
  const lure = new Float32Array(size);
  const { rowSinLat, rowCosLat, colCosLon, colSinLon } = getTrig();
  for (let y = 0; y < EX_H; y++) {
    const sL = rowSinLat[y], cL = rowCosLat[y];
    const rowOff = y * EX_W;
    for (let x = 0; x < EX_W; x++) {
      const vx = cL * colSinLon[x], vy = sL, vz = cL * colCosLon[x];
      const vine = Math.abs(valueNoise2D(vx * 5.2 + vz * 2.2 + 9.4, vy * 5.2 - vz * 2.5 + 3.7) - 0.5) * 2;
      const vine2 = Math.abs(valueNoise2D(vz * 4.4 - vx * 2.6 + 21.3, vy * 4.4 + vx * 2.1 + 14.8) - 0.5) * 2;
      const n = fbm3D(vx, vy, vz, 53.6, 1.35);
      const crack = Math.min(vine, vine2 * 1.1);
      const voidPit = crack < 0.18 || n < 0.34;
      const idx = rowOff + x;
      shell[idx] = voidPit ? 0 : clamp(0.32 + (n - 0.34) * 1.4, 0.2, 0.98);
      mist[idx] = voidPit ? clamp(1.0 - crack * 2.4 + (0.4 - n), 0.25, 1.0) : 0;
      const spark = valueNoise2D(vx * 20.0 + 7.1, vy * 20.0 + vz * 18.4);
      lure[idx] = (voidPit && spark > 0.855) ? clamp((spark - 0.855) * 14.0, 0.4, 1.0) : 0;
    }
  }
  return { shell, mist, lure, width: EX_W, height: EX_H };
}
