// High-resolution (1024x512) procedural + real-landmark Magellan radar map of Venus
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

function ridgedWeb(vx, vy, vz) {
  // Multi-scale bright fracture & tessera networks characteristic of Magellan SAR radar
  const w1 = (valueNoise2D(vx * 6.5 + vz * 3.8 + 11.2, vy * 6.5 - vx * 3.1 + 21.8) - 0.5) * 0.85;
  const w2 = (valueNoise2D(vy * 7.2 - vx * 3.5 + 45.6, vz * 7.2 + vy * 2.5 + 9.4) - 0.5) * 0.85;

  const r1 = Math.max(0, 1 - Math.abs(valueNoise2D((vx + w1) * 9.5 + 3.7, (vy + w2) * 9.5 + vz * 5.4) * 2 - 1));
  const r2 = Math.max(0, 1 - Math.abs(valueNoise2D((vz - w2) * 18.0 + 18.4, (vx + w1) * 18.0 - vy * 7.2) * 2 - 1));
  const r3 = Math.max(0, 1 - Math.abs(valueNoise2D((vy + w1) * 32.0 + 51.0, (vz + w2) * 32.0 + vx * 10.1) * 2 - 1));

  return Math.pow(r1, 2.0) * 0.52 + Math.pow(r2, 2.4) * 0.36 + Math.pow(r3, 2.8) * 0.24;
}

// Major radar-bright Venusian highlands & rift belts [latDeg, lonDeg, radLat, radLon, brightness, tilt]
const HIGHLANDS = [
  [65.0, 2.0, 12.0, 32.0, 0.52, 0.15],    // Ishtar Terra & Maxwell Montes
  [64.5, 4.5, 6.5, 11.0, 0.78, 0.25],     // Maxwell Montes massif
  [-4.0, 82.0, 11.5, 26.0, 0.56, -0.22],  // Ovda Regio (Aphrodite Terra)
  [-8.0, 126.0, 10.5, 24.0, 0.58, 0.12],  // Thetis Regio
  [2.5, 168.0, 11.5, 22.0, 0.64, -0.35],  // Atla Regio (Maat Mons / chasmata hub)
  [-11.0, 152.0, 7.5, 24.0, 0.48, 0.30],  // Diana & Dali Chasmata fracture belt
  [25.5, -77.0, 11.5, 14.0, 0.62, 0.08],  // Beta Regio (Theia & Rhea Mons)
  [-25.5, 4.0, 9.0, 11.0, 0.46, -0.15],   // Alpha Regio tessera
  [-6.0, -77.0, 9.5, 15.0, 0.45, 0.20],   // Phoebe Regio
  [18.0, -145.0, 8.0, 28.0, 0.40, -0.18], // Eistla Regio
  [21.0, 34.0, 8.0, 16.0, 0.38, 0.14],    // Bell Regio
  [-42.0, -142.0, 9.0, 15.0, 0.36, 0.10], // Lada Terra
];

// Radar-dark smooth volcanic plains blotches (mild dips, still warm amber-brown)
const DARK_BASINS = [
  [38.0, 118.0, 14.0, 18.0, 0.22],
  [22.0, -110.0, 13.0, 17.0, 0.20],
  [-42.0, 46.0, 12.0, 16.0, 0.18],
  [44.0, -32.0, 13.0, 18.0, 0.20],
  [-36.0, -48.0, 11.0, 15.0, 0.18],
];

export function buildVenusMap() {
  const size = VENUS_W * VENUS_H;
  const elev = new Float32Array(size);
  const lava = new Float32Array(size); // Stores bright SAR radar filaments / ridge backscatter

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
      const web = ridgedWeb(vx, vy, vz);
      const fineMottle = valueNoise2D(vx * 30 + vz * 11, vy * 30 - vx * 13);

      let h = 0.50 + (n - 0.5) * 0.34 + (fineMottle - 0.5) * 0.18;
      let brightWeb = web * 0.78;

      // Dark smooth volcanic plains blotches
      for (let i = 0; i < DARK_BASINS.length; i++) {
        const [bLat, bLon, rLat, rLon, depth] = DARK_BASINS[i];
        let dLon = lonD - bLon;
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;
        const dLat = latD - bLat;
        if (Math.abs(dLat) > rLat * 1.6 || Math.abs(dLon) > rLon * 1.6) continue;
        const d2 = (dLon / rLon) ** 2 + (dLat / rLat) ** 2;
        if (d2 < 2.0) {
          const damp = Math.exp(-d2 * 1.5 + (n - 0.5) * 0.6);
          h -= damp * depth;
          brightWeb *= 1 - damp * 0.55;
        }
      }

      // Bright Aphrodite / Ishtar / Beta / Atla highlands & fracture belts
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
          const warp = (n - 0.5) * 0.55;
          const mass = Math.exp(-d2 * 1.35 + warp) * peak;
          h += mass * 0.85;
          brightWeb += mass * (0.45 + web * 0.85);
        }
      }

      const idx = rowOff + x;
      elev[idx] = clamp(h + brightWeb * 0.35, 0.04, 1.0);
      lava[idx] = clamp(brightWeb, 0, 1);
    }
  }

  // Stamp small bright radar coronae, lava flow aprons & dark impact halos
  let seed = 771199;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  for (let i = 0; i < 72; i++) {
    const sinL = rand() * 1.75 - 0.875;
    const cLat = Math.asin(sinL);
    const cLon = (rand() - 0.5) * Math.PI * 1.95;
    const rad = (1.6 + rand() * 3.8) * deg2rad;
    const maxR = rad * 1.75;
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);
    const dLonB = Math.min(Math.PI, maxR / Math.max(0.22, cosCL));

    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxR) / Math.PI) * VENUS_H));
    const maxY = Math.min(VENUS_H - 1, Math.ceil((0.5 - (cLat - maxR) / Math.PI) * VENUS_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * VENUS_W) + 2;
    const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * VENUS_W);
    const isBrightSpot = rand() > 0.32;

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * VENUS_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % VENUS_W + VENUS_W) % VENUS_W;
        const dLon = colLonD[x] * deg2rad - cLon;
        const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > maxR) continue;
        const rn = dist / rad;
        const idx = rowOff + x;

        if (isBrightSpot) {
          const halo = Math.exp(-Math.pow((rn - 0.75) / 0.35, 2)) * 0.24;
          lava[idx] = clamp(lava[idx] + halo, 0, 1);
          elev[idx] = clamp(elev[idx] + halo * 0.35, 0.04, 1.0);
        } else if (rn < 0.9) {
          // Dark smooth crater/lava pond
          const dark = (1 - rn / 0.9) * 0.24;
          elev[idx] = clamp(elev[idx] - dark, 0.04, 1.0);
          lava[idx] = clamp(lava[idx] * (1 - dark), 0, 1);
        }
      }
    }
  }

  return { elev, lava, width: VENUS_W, height: VENUS_H };
}
