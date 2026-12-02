// High-resolution (1024x512) crustal radar topography + highlands of Venus
export const VENUS_W = 1024;
export const VENUS_H = 512;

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

function fbm3DVec(vx, vy, vz) {
  const n1 = valueNoise2D(vx * 5.2 + vz * 2.8 + 7.1, vy * 5.2 - vz * 3.1 + 19.4);
  const n2 = valueNoise2D(vx * 11.4 - vy * 4.5 + 41.2, vz * 11.4 + vx * 4.9 + 12.6);
  const n3 = valueNoise2D(vy * 24.0 + vz * 8.2 + 63.0, vx * 24.0 - vy * 7.6 + 29.3);
  return n1 * 0.54 + n2 * 0.30 + n3 * 0.16;
}

// Major Venusian highlands & volcanic plateaus [latDeg, lonDeg, radLat, radLon, peakHeight, tiltAngle]
const HIGHLANDS = [
  // Ishtar Terra & Maxwell Montes (northern plateau continent)
  [65.0, 2.0, 12.0, 32.0, 0.55, 0.15],
  [64.5, 4.5, 6.5, 11.0, 0.85, 0.25],     // Maxwell Montes massif
  // Aphrodite Terra (massive equatorial scorpion-shaped continent)
  [-4.0, 82.0, 10.5, 24.0, 0.50, -0.22],   // Ovda Regio
  [-8.0, 126.0, 9.5, 22.0, 0.52, 0.12],    // Thetis Regio
  [2.5, 168.0, 11.0, 20.0, 0.58, -0.35],   // Atla Regio (Maat Mons)
  [-11.0, 154.0, 6.5, 18.0, 0.44, 0.30],   // Dali / Diana Chasma flanks
  // Beta Regio (volcanic rise)
  [25.5, -77.0, 11.0, 13.0, 0.62, 0.08],
  // Alpha Regio (tessera upland)
  [-25.5, 4.0, 8.5, 10.0, 0.42, -0.15],
  // Phoebe Regio & Eistla Regio
  [-6.0, -77.0, 9.0, 14.0, 0.44, 0.20],
  [18.0, -145.0, 7.5, 26.0, 0.38, -0.18],
  [21.0, 34.0, 8.0, 16.0, 0.36, 0.14],     // Bell Regio
  [-42.0, -142.0, 9.0, 15.0, 0.34, 0.10],  // Lada Terra
];

export function buildVenusMap() {
  const size = VENUS_W * VENUS_H;
  const elev = new Float32Array(size);
  const lava = new Float32Array(size);

  const rowSinLat = new Float32Array(VENUS_H);
  const rowCosLat = new Float32Array(VENUS_H);
  const rowLatD = new Float32Array(VENUS_H);
  const colLonD = new Float32Array(VENUS_W);
  const colCosLon = new Float32Array(VENUS_W);
  const colSinLon = new Float32Array(VENUS_W);

  for (let y = 0; y < VENUS_H; y++) {
    const lat = (0.5 - (y + 0.5) / VENUS_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
    rowLatD[y] = lat * 57.2957795;
  }
  for (let x = 0; x < VENUS_W; x++) {
    const lon = ((x + 0.5) / VENUS_W - 0.5) * Math.PI * 2;
    colLonD[x] = lon * 57.2957795;
    colCosLon[x] = Math.cos(lon);
    colSinLon[x] = Math.sin(lon);
  }

  for (let y = 0; y < VENUS_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * VENUS_W;

    for (let x = 0; x < VENUS_W; x++) {
      const lonD = colLonD[x];
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3DVec(vx, vy, vz);
      // Tessera & fracture bands across Venusian crust
      const fracture = Math.abs(valueNoise2D(vx * 16 + vz * 6, vy * 16 - vx * 5) - 0.5) * 2;
      const ridge = fracture < 0.09 ? (0.09 - fracture) * 1.9 : 0;

      let h = 0.28 + (n - 0.5) * 0.24 + ridge * 0.35;

      // Accumulate named Venusian continental plateaus & volcanic mountains
      for (let i = 0; i < HIGHLANDS.length; i++) {
        const [hLat, hLon, rLat, rLon, peak, rot] = HIGHLANDS[i];
        let dLon = lonD - hLon;
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;
        const dLat = latD - hLat;
        if (Math.abs(dLat) > rLat * 1.9 || Math.abs(dLon) > rLon * 1.9) continue;

        const cR = Math.cos(rot);
        const sR = Math.sin(rot);
        const u = (dLon * cR - dLat * sR) / rLon;
        const v = (dLon * sR + dLat * cR) / rLat;
        const d2 = u * u + v * v;
        if (d2 < 2.2) {
          const warp = (n - 0.5) * 0.45;
          const mass = Math.exp(-d2 * 1.45 + warp) * peak;
          h += mass;
        }
      }

      const idx = rowOff + x;
      elev[idx] = clamp(h, 0.06, 1.0);
      // Basaltic rift & magma fracture glow strength in low volcanic rifts / peaks
      lava[idx] = clamp((fracture < 0.045 ? (0.045 - fracture) * 12 : 0) + (h > 0.78 ? (h - 0.78) * 1.8 : 0), 0, 1);
    }
  }

  // Add Venusian coronae & volcanic shield calderas (giant circular ring domes)
  let seed = 771199;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  for (let i = 0; i < 64; i++) {
    const sinL = rand() * 1.7 - 0.85;
    const cLat = Math.asin(sinL);
    const cLon = (rand() - 0.5) * Math.PI * 1.95;
    const rad = (2.8 + rand() * 4.8) * deg2rad;
    const maxR = rad * 1.65;
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);
    const dLonB = Math.min(Math.PI, maxR / Math.max(0.22, cosCL));

    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxR) / Math.PI) * VENUS_H));
    const maxY = Math.min(VENUS_H - 1, Math.ceil((0.5 - (cLat - maxR) / Math.PI) * VENUS_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * VENUS_W) + 2;
    const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * VENUS_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * VENUS_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % VENUS_W + VENUS_W) % VENUS_W;
        const dLon = (colLonD[x] * deg2rad) - cLon;
        const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > maxR) continue;
        const rn = dist / rad;
        const idx = rowOff + x;
        // Ringed corona trough + raised volcanic annulus
        const ring = Math.exp(-Math.pow((rn - 0.88) / 0.24, 2)) * 0.14;
        const caldera = rn < 0.5 ? (1 - rn * 2) * 0.08 : 0;
        elev[idx] = clamp(elev[idx] + ring - caldera, 0.06, 1.0);
        if (rn < 0.35) {
          lava[idx] = clamp(lava[idx] + (0.35 - rn) * 1.1, 0, 1);
        }
      }
    }
  }

  return { elev, lava, width: VENUS_W, height: VENUS_H };
}
