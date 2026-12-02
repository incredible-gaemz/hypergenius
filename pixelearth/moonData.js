// High-detail procedural equirectangular textures (512x256) built lazily per moon
export const MOON_W = 512;
export const MOON_H = 256;

const moonCache = new Map();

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

function fbm3D(vx, vy, vz, off = 0, scale = 1.0) {
  const s = scale;
  const n1 = valueNoise2D(vx * 4.2 * s + vz * 2.1 * s + 5.1 + off, vy * 4.2 * s - vz * 1.9 * s + 11.4);
  const n2 = valueNoise2D(vx * 9.5 * s - vy * 3.4 * s + 21.8, vz * 9.5 * s + vx * 3.8 * s + 7.2 - off);
  const n3 = valueNoise2D(vy * 20.0 * s + vz * 6.5 * s + 43.0, vx * 20.0 * s - vy * 5.2 * s + 18.7);
  return n1 * 0.52 + n2 * 0.31 + n3 * 0.17;
}

let trigTables = null;
function getTrigTables() {
  if (trigTables) return trigTables;
  const rowSinLat = new Float32Array(MOON_H);
  const rowCosLat = new Float32Array(MOON_H);
  const rowLatD = new Float32Array(MOON_H);
  const colLonD = new Float32Array(MOON_W);
  const colCosLon = new Float32Array(MOON_W);
  const colSinLon = new Float32Array(MOON_W);
  for (let y = 0; y < MOON_H; y++) {
    const lat = (0.5 - (y + 0.5) / MOON_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
    rowLatD[y] = lat * 57.2957795;
  }
  for (let x = 0; x < MOON_W; x++) {
    const lon = ((x + 0.5) / MOON_W - 0.5) * Math.PI * 2;
    colLonD[x] = lon * 57.2957795;
    colCosLon[x] = Math.cos(lon);
    colSinLon[x] = Math.sin(lon);
  }
  trigTables = { rowSinLat, rowCosLat, rowLatD, colLonD, colCosLon, colSinLon };
  return trigTables;
}

function stampCraters(elev, tone, rays, craters) {
  const { rowSinLat, rowCosLat, colLonD } = getTrigTables();
  const deg2rad = Math.PI / 180;
  for (const [cLatD, cLonD, radD, depth, rayStr, isDarkBasin] of craters) {
    const cLat = cLatD * deg2rad;
    const cLon = cLonD * deg2rad;
    const rad = radD * deg2rad;
    const maxR = rad * (rayStr > 0.1 ? 3.2 : 1.5);
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);
    const dLonB = Math.min(Math.PI, maxR / Math.max(0.2, cosCL));
    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxR) / Math.PI) * MOON_H));
    const maxY = Math.min(MOON_H - 1, Math.ceil((0.5 - (cLat - maxR) / Math.PI) * MOON_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * MOON_W) + 2;
    const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * MOON_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * MOON_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % MOON_W + MOON_W) % MOON_W;
        const dLon = colLonD[x] * deg2rad - cLon;
        const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > maxR) continue;
        const rn = dist / rad;
        const idx = rowOff + x;

        if (rn < 1.0) {
          const bowl = 1 - rn * rn;
          elev[idx] = clamp(elev[idx] - depth * bowl, 0.04, 1.0);
          if (isDarkBasin) {
            tone[idx] = clamp(tone[idx] - 0.36 * (1 - rn * 0.32), 0.06, 1.0);
          } else {
            // Keep shallow bowl bright inside; normal bumpSlope carves the 3D pit!
            tone[idx] = clamp(tone[idx] - depth * 0.14 * bowl, 0.12, 1.0);
          }
        } else if (rn < 1.48) {
          const t = (rn - 1.0) / 0.48;
          const rim = Math.exp(-t * t * 5.2);
          elev[idx] = clamp(elev[idx] + depth * 0.72 * rim, 0.04, 1.0);
          tone[idx] = clamp(tone[idx] + depth * 0.72 * rim, 0.12, 1.0);
        }

        if (rayStr > 0.1 && rn > 0.85) {
          const az = Math.atan2(Math.sin(dLon) * cL, cL * sinCL - sL * cosCL * Math.cos(dLon));
          const spoke = Math.max(0, Math.sin(az * 7 + cLatD) * 0.55 + Math.cos(az * 11 - cLonD) * 0.45);
          const fade = clamp(1 - (rn - 0.85) / (maxR / rad - 0.85), 0, 1);
          rays[idx] = Math.max(rays[idx], clamp(spoke * fade * rayStr, 0, 1));
        }
      }
    }
  }
}

export function getMoonTexture(name, kind = 'cratered', seedVal = 4.2) {
  const key = `${name}:${kind}`;
  const cached = moonCache.get(key);
  if (cached) return cached;

  const size = MOON_W * MOON_H;
  const elev = new Float32Array(size);
  const tone = new Float32Array(size);
  const extra = new Float32Array(size); // rays, vents, stripes, lakes, geysers
  const { rowSinLat, rowCosLat, rowLatD, colLonD, colCosLon, colSinLon } = getTrigTables();
  const off = seedVal * 3.7;

  let seed = (Math.floor(seedVal * 9973) + name.length * 131) >>> 0;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = 0; y < MOON_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * MOON_W;

    for (let x = 0; x < MOON_W; x++) {
      const lonD = colLonD[x];
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];
      const idx = rowOff + x;
      const n = fbm3D(vx, vy, vz, off, 1.0);
      const f2 = fbm3D(vx, vy, vz, off + 19.3, 2.2);

      if (kind === 'titan') {
        // Silky, hazy golden-saffron Titan with clean zonal bands & warm amber north polar hood
        const hazeWave = valueNoise2D(vx * 2.8 + 8.1, vy * 5.2 + vz * 1.9);
        const band = Math.sin((latD * 0.12) + (hazeWave - 0.5) * 0.85) * 0.5 + 0.5;
        elev[idx] = 0.50;
        tone[idx] = clamp(0.46 + band * 0.34 + (n - 0.5) * 0.10, 0.25, 0.92);
        if (latD > 54) {
          const polarFade = clamp((latD - 54) / 22, 0, 1);
          extra[idx] = clamp(polarFade * (0.48 + (f2 - 0.5) * 0.16), 0, 0.80);
        }
      } else if (kind === 'io') {
        // Vibrant sulfur plains & white SO2 frost aprons
        elev[idx] = 0.52 + (n - 0.5) * 0.20;
        tone[idx] = clamp(0.56 + (n - 0.5) * 0.44 + (f2 - 0.5) * 0.18, 0.28, 0.96);
      } else if (kind === 'europa') {
        // Crisp ice shell crisscrossed by smooth geodesic lineae double-ridges
        const g1 = Math.abs(Math.sin(vx * 5.2 + vy * 6.8 + vz * 3.1 + (n - 0.5) * 1.2));
        const g2 = Math.abs(Math.cos(vz * 6.4 - vy * 5.0 + vx * 2.4 + (f2 - 0.5) * 1.0));
        const g3 = Math.abs(Math.sin((vx - vz) * 8.5 + vy * 3.2));
        const crack = g1 < 0.065 || g2 < 0.058 || g3 < 0.042;
        const chaos = n > 0.65 && f2 > 0.58;
        elev[idx] = crack ? 0.42 : chaos ? 0.58 : 0.68 + (n - 0.5) * 0.10;
        tone[idx] = crack ? 0.18 : chaos ? 0.42 : 0.84 + (f2 - 0.5) * 0.14;
        extra[idx] = crack ? 1.0 : chaos ? 0.55 : 0;
      } else if (kind === 'enceladus') {
        // Pure gleaming snow-white ice + bright blue-cyan Tiger Stripes at south pole
        const southTiger = latD < -38 && Math.abs(Math.sin(lonD * 0.14 + vy * 8.0 + (n - 0.5) * 1.6)) < 0.14;
        elev[idx] = southTiger ? 0.44 : 0.62 + (n - 0.5) * 0.18;
        tone[idx] = southTiger ? 0.55 : 0.78 + (n - 0.5) * 0.20;
        extra[idx] = southTiger ? 1.0 : 0;
      } else if (kind === 'iapetus') {
        const darkSide = clamp((-vz + (n - 0.5) * 0.35 + 0.1) * 1.8, 0, 1);
        elev[idx] = 0.54 + (n - 0.5) * 0.28 + (Math.abs(latD) < 3.5 ? 0.16 : 0);
        tone[idx] = clamp(0.86 - darkSide * 0.72 + (f2 - 0.5) * 0.14, 0.06, 0.96);
      } else if (kind === 'triton') {
        const cantaloupe = Math.abs(Math.sin(vx * 18.0 + n * 4) * Math.cos(vz * 18.0 + f2 * 4));
        const isCap = latD < -18 + (n - 0.5) * 20;
        elev[idx] = isCap ? 0.58 + (n - 0.5) * 0.14 : 0.48 + cantaloupe * 0.16;
        tone[idx] = isCap ? 0.85 : clamp(0.45 + (n - 0.5) * 0.36, 0.16, 0.86);
        // Soft cryogeyser plumes on southern cap
        if (isCap && f2 > 0.69 && valueNoise2D(lonD * 0.35 + 1.2, latD * 0.06) > 0.64) {
          extra[idx] = 0.8;
        }
      } else if (kind === 'charon') {
        const mordor = latD > 42 + (n - 0.5) * 18;
        const chasma = Math.abs(latD + (n - 0.5) * 8) < 5.5;
        elev[idx] = chasma ? 0.24 : 0.54 + (n - 0.5) * 0.26;
        tone[idx] = mordor ? 0.16 + (f2 - 0.5) * 0.12 : chasma ? 0.24 : 0.66 + (n - 0.5) * 0.26;
      } else if (kind === 'miranda') {
        const chev1 = Math.hypot((latD - 18) / 22, (lonD - 15) / 28);
        const chev2 = Math.hypot((latD + 22) / 20, (lonD + 75) / 24);
        const inCorona = (chev1 > 0.35 && chev1 < 0.95) || (chev2 > 0.30 && chev2 < 0.90);
        elev[idx] = inCorona ? 0.44 + Math.sin((chev1 + chev2) * 28) * 0.12 : 0.60 + (n - 0.5) * 0.20;
        tone[idx] = inCorona ? 0.38 + Math.sin((chev1 + chev2) * 28) * 0.18 : 0.68 + (n - 0.5) * 0.22;
      } else if (kind === 'luna') {
        // Organic Maria basalt plains vs bright cratered highlands (not muddy mid-grey)
        const mariaNoise = fbm3D(vx * 1.4, vy * 1.4, vz * 1.4, off + 3.1, 1.0);
        const mariaMask = mariaNoise * 0.72 + (f2 - 0.5) * 0.26 - (vy > 0.1 && vz > 0 ? -0.14 : 0.08);
        elev[idx] = mariaMask > 0.54 ? 0.38 + (f2 - 0.5) * 0.10 : 0.64 + (n - 0.5) * 0.24;
        tone[idx] = mariaMask > 0.54 ? 0.18 + (f2 - 0.5) * 0.12 : 0.76 + (n - 0.5) * 0.22;
      } else {
        // Ganymede / Callisto / Cratered moons
        elev[idx] = 0.58 + (n - 0.5) * 0.26;
        tone[idx] = 0.66 + (n - 0.5) * 0.30;
      }
    }
  }

  if (kind === 'io') {
    // Clean circular volcanic calderas with hot lava vents + bright sulfur aprons (no ugly dark outline rings)
    const calderas = [
      [14, -22, 5.8],
      [-18, 38, 4.8],
      [26, 118, 6.2],
      [-24, -104, 4.6],
      [6, 62, 4.2],
      [-10, 148, 5.0],
      [34, -76, 4.4],
      [-32, 92, 4.5],
    ];
    const { rowSinLat: rSL, rowCosLat: rCL, colLonD: cLD } = getTrigTables();
    const d2r = Math.PI / 180;
    for (const [cLatD, cLonD, radD] of calderas) {
      const cLat = cLatD * d2r;
      const cLon = cLonD * d2r;
      const rad = radD * d2r;
      const sinCL = Math.sin(cLat);
      const cosCL = Math.cos(cLat);
      const maxR = rad * 2.1;
      const minY = Math.max(0, Math.floor((0.5 - (cLat + maxR) / Math.PI) * MOON_H));
      const maxY = Math.min(MOON_H - 1, Math.ceil((0.5 - (cLat - maxR) / Math.PI) * MOON_H));
      const lonCells = Math.ceil((Math.min(Math.PI, maxR / Math.max(0.25, cosCL)) / (Math.PI * 2)) * MOON_W) + 2;
      const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * MOON_W);
      for (let y = minY; y <= maxY; y++) {
        const sL = rSL[y];
        const cL = rCL[y];
        const rowOff = y * MOON_W;
        for (let ox = -lonCells; ox <= lonCells; ox++) {
          const x = ((centerX + ox) % MOON_W + MOON_W) % MOON_W;
          const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(cLD[x] * d2r - cLon), -1, 1);
          const rn = Math.acos(cosD) / rad;
          if (rn > 2.1) continue;
          const idx = rowOff + x;
          if (rn < 0.48) {
            extra[idx] = 1.0; // Glowing lava heart
            elev[idx] = 0.24;
          } else if (rn < 0.92) {
            extra[idx] = Math.max(extra[idx], 0.52); // Clean dark basaltic caldera floor
            elev[idx] = 0.30;
          } else {
            // Warm bright sulfur apron around vent
            tone[idx] = clamp(tone[idx] + (1 - (rn - 0.92) / 1.18) * 0.22, 0.28, 0.98);
          }
        }
      }
    }
  } else if (kind !== 'titan' && kind !== 'europa') {
    const craters = [];
    if (kind === 'luna') {
      // Sculpted Maria basins + Tycho & Copernicus bright ray craters
      craters.push([28, -20, 26.0, 0.18, 0, true]);
      craters.push([22, 18, 22.0, 0.16, 0, true]);
      craters.push([-14, -36, 24.0, 0.16, 0, true]);
      craters.push([-42, -14, 7.5, 0.20, 0.96, false]); // Tycho
      craters.push([10, -22, 6.2, 0.18, 0.80, false]); // Copernicus
    }
    const count = kind === 'enceladus' ? 40 : 135;
    for (let i = 0; i < count; i++) {
      const latD = Math.asin(rand() * 1.9 - 0.95) * 57.2957795;
      const lonD = (rand() - 0.5) * 356;
      const radD = rand() > 0.86 ? 4.4 + rand() * 4.8 : 1.5 + rand() * 2.4;
      craters.push([latD, lonD, radD, 0.12 + rand() * 0.10, rand() > 0.95 ? 0.55 : 0, false]);
    }
    stampCraters(elev, tone, extra, craters);
  }

  const result = { elev, tone, extra, width: MOON_W, height: MOON_H };
  moonCache.set(key, result);
  return result;
}
