// High-resolution (1024x512) procedural + real-basin densely cratered regolith map of Mercury
export const MERCURY_W = 1024;
export const MERCURY_H = 512;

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

function fbmSpherical(vx, vy, vz) {
  const n1 = valueNoise2D(vx * 6.5 + vz * 3.1 + 12.4, vy * 6.5 - vz * 2.4 + 4.7);
  const n2 = valueNoise2D(vx * 15.0 - vy * 5.2 + 31.1, vz * 15.0 + vx * 4.8 + 19.3);
  const n3 = valueNoise2D(vy * 30.0 + vz * 9.5 + 52.0, vx * 30.0 - vy * 8.1 + 11.8);
  const n4 = valueNoise2D(vx * 60.0 + vy * 19.0 + 87.2, vz * 60.0 - vx * 17.0 + 31.5);
  return n1 * 0.45 + n2 * 0.28 + n3 * 0.17 + n4 * 0.10;
}

export function buildMercuryMap() {
  const size = MERCURY_W * MERCURY_H;
  const elev = new Float32Array(size);
  const rays = new Float32Array(size);
  const tone = new Float32Array(size);

  const rowSinLat = new Float32Array(MERCURY_H);
  const rowCosLat = new Float32Array(MERCURY_H);
  const colLon = new Float32Array(MERCURY_W);
  const colCosLon = new Float32Array(MERCURY_W);
  const colSinLon = new Float32Array(MERCURY_W);

  for (let y = 0; y < MERCURY_H; y++) {
    const lat = (0.5 - (y + 0.5) / MERCURY_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
  }
  for (let x = 0; x < MERCURY_W; x++) {
    const lon = ((x + 0.5) / MERCURY_W - 0.5) * Math.PI * 2;
    colLon[x] = lon;
    colCosLon[x] = Math.cos(lon);
    colSinLon[x] = Math.sin(lon);
  }

  for (let y = 0; y < MERCURY_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * MERCURY_W;

    for (let x = 0; x < MERCURY_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbmSpherical(vx, vy, vz);
      const ridge = Math.abs(valueNoise2D(vx * 12 + 3.2, vz * 12 + vy * 7) - 0.5) * 2;
      // Lobate scarp thrusts (Discovery Rupes, Carnegie Rupes)
      const scarp = ridge < 0.085 ? (0.085 - ridge) * 2.5 : 0;

      const idx = rowOff + x;
      elev[idx] = 0.45 + (n - 0.5) * 0.36 + scarp;
      tone[idx] = 0.36 + n * 0.48;
    }
  }

  let seed = 48151623;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const craters = [
    [30.5, -170.0, 23.0, 0.34, 0.14, true],  // Caloris Planitia
    [-16.2, -163.5, 11.5, 0.25, 0.08, true], // Tolstoj Basin
    [-32.8, 88.0, 12.0, 0.26, 0.10, true],   // Rembrandt Basin
    [27.6, 57.4, 9.5, 0.24, 0.06, true],     // Rachmaninoff Basin
    [1.8, -50.2, 10.5, 0.22, 0.05, true],    // Discovery / Raphael Basin
    [54.0, 125.0, 14.0, 0.18, 0.04, true],   // Borealis depression

    [-11.3, -31.1, 4.8, 0.23, 0.95, false],  // Kuiper
    [57.8, 16.9, 5.4, 0.24, 0.92, false],    // Hokusai
    [-33.9, 12.5, 5.1, 0.23, 0.90, false],   // Debussy
    [-32.4, 51.0, 4.4, 0.21, 0.78, false],   // Basho
    [60.0, -108.0, 6.0, 0.22, 0.68, false],
    [-46.0, -76.0, 5.2, 0.21, 0.74, false],
    [14.0, -104.0, 4.6, 0.21, 0.82, false],
    [-5.0, 142.0, 4.9, 0.22, 0.76, false],
  ];

  // Heavy ancient regolith cratering (350 medium & micro craters)
  for (let i = 0; i < 350; i++) {
    const sinL = rand() * 2 - 1;
    const latDeg = Math.asin(sinL) * 57.2957795;
    const lonDeg = (rand() - 0.5) * 356;
    const sizeTier = rand();
    const radDeg = sizeTier > 0.89
      ? 4.8 + rand() * 5.0
      : sizeTier > 0.48
        ? 2.2 + rand() * 2.8
        : 1.0 + rand() * 1.2;
    const depth = 0.14 + (radDeg / 12) * 0.13;
    const rayStrength = rand() > 0.92 ? 0.55 + rand() * 0.35 : 0;
    craters.push([latDeg, lonDeg, radDeg, depth, rayStrength, false]);
  }

  const deg2rad = Math.PI / 180;
  for (const [cLatD, cLonD, radDeg, depth, rayStrength, isBasin] of craters) {
    const cLat = cLatD * deg2rad;
    const cLon = cLonD * deg2rad;
    const rad = radDeg * deg2rad;
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);

    const maxDeg = radDeg * (rayStrength > 0.2 ? 3.2 : 1.48);
    const maxRad = maxDeg * deg2rad;
    const cosLatSafe = Math.max(0.18, cosCL);
    const dLonBound = Math.min(Math.PI, maxRad / cosLatSafe);

    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxRad) / Math.PI) * MERCURY_H));
    const maxY = Math.min(MERCURY_H - 1, Math.ceil((0.5 - (cLat - maxRad) / Math.PI) * MERCURY_H));
    const lonCells = Math.ceil((dLonBound / (Math.PI * 2)) * MERCURY_W) + 2;
    const centerX = Math.floor(((cLon / (Math.PI * 2)) + 0.5) * MERCURY_W);

    const rayPhase = hash2D(Math.round(cLatD * 10), Math.round(cLonD * 10)) * Math.PI * 2;
    const rayFreq = 6 + Math.floor(rayPhase * 2);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * MERCURY_W;

      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % MERCURY_W + MERCURY_W) % MERCURY_W;
        const dLon = colLon[x] - cLon;
        const cosDist = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosDist);
        if (dist > maxRad) continue;

        const rNorm = dist / rad;
        const idx = rowOff + x;

        if (rNorm < 1.0) {
          const bowl = 1 - rNorm * rNorm;
          elev[idx] -= depth * bowl;
          if (isBasin) {
            tone[idx] = tone[idx] * 0.52 + 0.13 * (1 - rNorm * 0.4);
          } else if (rNorm < 0.24 && radDeg > 3.6) {
            elev[idx] += depth * 0.46 * (1 - rNorm / 0.24);
            tone[idx] += 0.12;
          }
        } else if (rNorm < 1.48) {
          const t = (rNorm - 1.0) / 0.48;
          const rim = Math.exp(-t * t * 5.2);
          elev[idx] += depth * 0.58 * rim;
          tone[idx] += rim * 0.16;
        }

        if (rayStrength > 0.05 && rNorm > 0.72) {
          const az = Math.atan2(Math.sin(dLon) * cL, cL * sinCL - sL * cosCL * Math.cos(dLon));
          const spoke = Math.max(0, Math.sin(az * rayFreq + rayPhase) * 0.6 + Math.cos(az * (rayFreq * 1.7) - rayPhase) * 0.4);
          const falloff = clamp(1 - (rNorm - 0.72) / (maxDeg / radDeg - 0.72), 0, 1);
          const halo = rNorm < 1.25 ? (1.25 - rNorm) * 1.5 : 0;
          const strength = clamp((spoke * falloff * 1.15 + halo * 0.45) * rayStrength, 0, 1);
          if (strength > rays[idx]) rays[idx] = strength;
        }
      }
    }
  }

  for (let i = 0; i < size; i++) {
    elev[i] = clamp(elev[i], 0.05, 1.0);
    tone[i] = clamp(tone[i], 0.08, 0.95);
    rays[i] = clamp(rays[i], 0, 1);
  }

  return { elev, tone, rays, width: MERCURY_W, height: MERCURY_H };
}
