// High-resolution (1024x512) procedural + real-basin cratered map of Mercury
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
  // Seam-free 3D pseudo-FBM projected cleanly onto sphere coordinates
  const n1 = valueNoise2D(vx * 6.5 + vz * 3.1 + 12.4, vy * 6.5 - vz * 2.4 + 4.7);
  const n2 = valueNoise2D(vx * 14.0 - vy * 5.2 + 31.1, vz * 14.0 + vx * 4.8 + 19.3);
  const n3 = valueNoise2D(vy * 28.0 + vz * 9.5 + 52.0, vx * 28.0 - vy * 8.1 + 11.8);
  return n1 * 0.52 + n2 * 0.32 + n3 * 0.16;
}

export function buildMercuryMap() {
  const size = MERCURY_W * MERCURY_H;
  const elev = new Float32Array(size);
  const rays = new Float32Array(size);
  const tone = new Float32Array(size);

  // Precompute spherical trig for every row and column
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

  // Base crustal elevation & smooth volcanic plains vs highlands
  for (let y = 0; y < MERCURY_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const rowOff = y * MERCURY_W;

    for (let x = 0; x < MERCURY_W; x++) {
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbmSpherical(vx, vy, vz);
      const ridge = Math.abs(valueNoise2D(vx * 11 + 3.2, vz * 11 + vy * 7) - 0.5) * 2;
      // Lobate scarp ridges on ancient crust
      const scarp = ridge < 0.08 ? (0.08 - ridge) * 2.2 : 0;

      const idx = rowOff + x;
      elev[idx] = 0.45 + (n - 0.5) * 0.34 + scarp;
      tone[idx] = 0.38 + n * 0.45;
    }
  }

  // Build deterministic list of basins, rayed craters, and dense highland craters
  let seed = 48151623;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Notable named basins + crater stamps [latDeg, lonDeg, radDeg, depth, rayStrength, isBasin]
  const craters = [
    // Major Impact Basins
    [30.5, -170.0, 23.0, 0.34, 0.12, true],  // Caloris Planitia (dark volcanic floor + Montes rim)
    [-16.2, -163.5, 11.5, 0.25, 0.08, true], // Tolstoj Basin
    [-32.8, 88.0, 12.0, 0.26, 0.10, true],   // Rembrandt Basin
    [27.6, 57.4, 9.5, 0.24, 0.06, true],     // Rachmaninoff Basin
    [1.8, -50.2, 10.5, 0.22, 0.05, true],    // Raphael / Discovery region basin
    [54.0, 125.0, 14.0, 0.18, 0.04, true],   // Borealis volcanic depression

    // Prominent Bright-Ray Craters (Kuiper, Hokusai, Debussy, Basho, Polygnotus)
    [-11.3, -31.1, 4.8, 0.22, 0.95, false],  // Kuiper
    [57.8, 16.9, 5.4, 0.23, 0.92, false],    // Hokusai (long ray system)
    [-33.9, 12.5, 5.1, 0.22, 0.90, false],   // Debussy
    [-32.4, 51.0, 4.4, 0.20, 0.78, false],   // Basho
    [60.0, -108.0, 6.0, 0.22, 0.65, false],  // Northern bright ray
    [-46.0, -76.0, 5.2, 0.21, 0.72, false],  // Southern bright ray
    [14.0, -104.0, 4.6, 0.20, 0.80, false],  // Bright equatorial ray
    [-5.0, 142.0, 4.9, 0.21, 0.75, false],   // Eastern ray crater
  ];

  // Medium & small complex craters across globe (area-weighted sinLat distribution)
  for (let i = 0; i < 230; i++) {
    const sinL = rand() * 2 - 1;
    const latDeg = Math.asin(sinL) * 57.2957795;
    const lonDeg = (rand() - 0.5) * 356;
    const sizeTier = rand();
    const radDeg = sizeTier > 0.86
      ? 5.0 + rand() * 5.2
      : sizeTier > 0.45
        ? 2.4 + rand() * 3.0
        : 1.2 + rand() * 1.4;
    const depth = 0.14 + (radDeg / 12) * 0.12;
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

    // Outer influence radius (extend farther if ejecta rays exist)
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
          // Inside crater bowl or flat basin floor
          const bowl = 1 - rNorm * rNorm;
          elev[idx] -= depth * bowl;
          if (isBasin) {
            // Smooth dark flooded volcanic interior
            tone[idx] = tone[idx] * 0.55 + 0.14 * (1 - rNorm * 0.4);
          } else if (rNorm < 0.22 && radDeg > 4.2) {
            // Central rebound peak
            elev[idx] += depth * 0.42 * (1 - rNorm / 0.22);
          }
        } else if (rNorm < 1.48) {
          // Raised crater rim & inner hummocks
          const t = (rNorm - 1.0) / 0.48;
          const rim = Math.exp(-t * t * 5.2);
          elev[idx] += depth * 0.55 * rim;
          tone[idx] += rim * 0.14;
        }

        // Radial star-like bright ejecta rays
        if (rayStrength > 0.05 && rNorm > 0.72) {
          const az = Math.atan2(Math.sin(dLon) * cL, cL * sinCL - sL * cosCL * Math.cos(dLon));
          const spoke = Math.max(0, Math.sin(az * rayFreq + rayPhase) * 0.6 + Math.cos(az * (rayFreq * 1.7) - rayPhase) * 0.4);
          const falloff = clamp(1 - (rNorm - 0.72) / (maxDeg / radDeg - 0.72), 0, 1);
          const halo = rNorm < 1.25 ? (1.25 - rNorm) * 1.5 : 0;
          const strength = clamp((spoke * falloff * 1.15 + halo * 0.45) * rayStrength, 0, 1);
          if (strength > rays[idx]) {
            rays[idx] = strength;
          }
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
