// High-resolution (1024x512) procedural + real-landmark topographic, basaltic & cratered map of Mars
export const MARS_W = 1024;
export const MARS_H = 512;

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

function fbm3D(vx, vy, vz) {
  const n1 = valueNoise2D(vx * 5.2 + vz * 3.1 + 8.4, vy * 5.2 - vz * 2.1 + 17.3);
  const n2 = valueNoise2D(vx * 12.5 - vy * 4.7 + 33.1, vz * 12.5 + vx * 5.1 + 9.2);
  const n3 = valueNoise2D(vy * 27.0 + vz * 8.6 + 61.0, vx * 27.0 - vy * 7.8 + 14.5);
  const n4 = valueNoise2D(vx * 55.0 + vy * 18.0 + 93.4, vz * 55.0 - vx * 15.0 + 27.1);
  return n1 * 0.45 + n2 * 0.28 + n3 * 0.17 + n4 * 0.10;
}

// Shield Volcanoes & High Peaks [latDeg, lonDeg, radDeg, peak]
const VOLCANOES = [
  [18.6, -133.8, 6.2, 0.52],  // Olympus Mons (giant stepped shield volcano + basal scarp + caldera)
  [11.8, -104.1, 3.8, 0.36],  // Ascraeus Mons
  [1.5, -112.9, 3.6, 0.35],   // Pavonis Mons
  [-8.3, -120.1, 4.1, 0.37],  // Arsia Mons
  [25.0, 147.0, 4.8, 0.34],   // Elysium Mons
  [40.5, -110.0, 7.2, 0.20],  // Alba Mons fractured volcanic shield
];

// Iconic Martian Dark Basaltic Albedo Patches & Aeolian Wind Streaks [latDeg, lonDeg, rLat, rLon, darkness, tilt]
const DARK_ALBEDO = [
  [8.4, 69.5, 13.5, 9.2, 0.80, -0.25],     // Syrtis Major Planum
  [48.0, -21.0, 16.0, 29.0, 0.74, 0.15],   // Acidalia Planitia
  [-21.0, -34.0, 13.5, 27.0, 0.68, -0.10], // Mare Erythraeum / Margaritifer
  [-12.0, 25.0, 8.2, 33.0, 0.60, 0.08],    // Sinus Sabaeus & Meridiani
  [-22.0, 140.0, 12.5, 35.0, 0.62, 0.12],  // Mare Cimmerium & Sirenum
  [34.0, 108.0, 14.0, 28.0, 0.50, -0.20],  // Utopia Planitia shadow
  [-18.0, -108.0, 8.5, 16.0, 0.44, 0.15],  // Daedalia / Solis Planum dark basalt flows
  [18.0, -76.0, 9.0, 14.0, 0.42, -0.18],   // Lunae Planum dark streak
];

// Major Impact Basins [latDeg, lonDeg, radDeg, depth, brightDust]
const BASINS = [
  [-42.4, 70.5, 22.0, 0.38, 0.48], // Hellas Planitia (giant bright dust-filled basin)
  [-49.7, -43.0, 9.5, 0.30, 0.32], // Argyre Planitia
  [12.9, 87.0, 9.0, 0.25, 0.28],   // Isidis Planitia
];

export function buildMarsMap() {
  const size = MARS_W * MARS_H;
  const elev = new Float32Array(size);
  const dark = new Float32Array(size); // Basalt vs dust albedo [0 = bright ochre dust, 1 = dark basalt]
  const ice = new Uint8Array(size);

  const rowSinLat = new Float32Array(MARS_H);
  const rowCosLat = new Float32Array(MARS_H);
  const rowLatD = new Float32Array(MARS_H);
  const colLonD = new Float32Array(MARS_W);
  const colCosLon = new Float32Array(MARS_W);
  const colSinLon = new Float32Array(MARS_W);

  for (let y = 0; y < MARS_H; y++) {
    const lat = (0.5 - (y + 0.5) / MARS_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
    rowLatD[y] = lat * 57.2957795;
  }
  for (let x = 0; x < MARS_W; x++) {
    const lon = ((x + 0.5) / MARS_W - 0.5) * Math.PI * 2;
    colLonD[x] = lon * 57.2957795;
    colCosLon[x] = Math.cos(lon);
    colSinLon[x] = Math.sin(lon);
  }

  for (let y = 0; y < MARS_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * MARS_W;

    for (let x = 0; x < MARS_W; x++) {
      const lonD = colLonD[x];
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz);
      const streak = valueNoise2D(vx * 22.0 + vy * 6.0 + 4.2, vy * 9.0 + vz * 20.0 - 7.1) - 0.5;

      // Crustal dichotomy: smooth lower northern plains vs rugged southern highlands
      const northFactor = clamp((latD - 8 + (n - 0.5) * 28) / 36, 0, 1);
      let h = 0.50 - northFactor * 0.21 + (n - 0.5) * 0.29 + streak * 0.08;
      let dVal = 0.14 + northFactor * 0.11 + (1 - n) * 0.15 + streak * 0.07;

      // Subtle Tharsis rise (broken volcanic lava tongues rather than a flat light blob)
      let dLonT = lonD - (-110);
      if (dLonT > 180) dLonT -= 360;
      if (dLonT < -180) dLonT += 360;
      const tDist2 = (dLonT / 40) ** 2 + (latD / 34) ** 2;
      if (tDist2 < 2.1) {
        const bulge = Math.exp(-tDist2 * 1.45) * 0.11;
        h += bulge + streak * bulge * 0.6;
        dVal *= 1 - bulge * 2.1;
      }

      // Arabia Terra dusty plains (~20N, 28E) with mottled bright crater streaks
      let dLonA = lonD - 28;
      if (dLonA > 180) dLonA -= 360;
      if (dLonA < -180) dLonA += 360;
      const aDist2 = (dLonA / 34) ** 2 + ((latD - 22) / 22) ** 2;
      if (aDist2 < 2.0) {
        dVal *= 1 - Math.exp(-aDist2 * 1.3) * 0.46;
      }

      // Shield volcanoes (Olympus Mons stepped escarpment + deep summit caldera + Tharsis Montes)
      for (let i = 0; i < VOLCANOES.length; i++) {
        const [vLat, vLon, rad, peak] = VOLCANOES[i];
        let dl = lonD - vLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const dlat = latD - vLat;
        if (Math.abs(dlat) > rad * 1.7 || Math.abs(dl) > rad * 1.7) continue;
        const r = Math.hypot(dl * cosLat, dlat) / rad;
        if (r < 1.35) {
          const cone = Math.max(0, 1 - r / 1.35);
          h += cone * cone * peak;
          // Basal scarp edge + bright upper flank slopes
          if (r > 0.72 && r < 0.92) h += 0.06;
          if (r < 0.19) {
            h -= 0.18;
            dVal += 0.25; // Darker shadowed caldera floor
          }
        }
      }

      // Valles Marineris giant multi-branching rift canyon (~12S, -98 to -42 lon)
      if (lonD > -104 && lonD < -38 && latD > -28 && latD < 4) {
        const t = (lonD - (-98)) / 56;
        const spineLat = -12.8 + Math.sin(t * Math.PI * 1.55) * 2.3 + (n - 0.5) * 3.0;
        const cWidth = 2.1 + Math.sin(clamp(t, 0, 1) * Math.PI) * 1.8;
        const dLat = Math.abs(latD - spineLat);
        // Parallel Candor / Ophir northern branch canyon
        const branchLat = spineLat + 3.4 - Math.abs(t - 0.46) * 6.0;
        const dBranch = Math.abs(latD - branchLat);

        if (dLat < cWidth * 1.75 && t > 0 && t < 1) {
          const canyon = Math.exp(-Math.pow(dLat / (cWidth * 0.58), 2)) * Math.sin(t * Math.PI);
          h -= canyon * 0.48;
          dVal = clamp(dVal + canyon * 0.52, 0, 1);
          // Raised rift shoulder rims catching sunlight
          if (dLat > cWidth * 0.9 && dLat < cWidth * 1.55) {
            h += 0.08 * Math.sin(t * Math.PI);
          }
        }
        if (t > 0.22 && t < 0.68 && dBranch < 1.6) {
          const bMask = Math.exp(-Math.pow(dBranch / 0.85, 2)) * Math.sin(((t - 0.22) / 0.46) * Math.PI);
          h -= bMask * 0.34;
          dVal = clamp(dVal + bMask * 0.36, 0, 1);
        }
      }

      // Iconic dark basaltic albedo plains (Syrtis Major, Acidalia, Margaritifer) with fractal wind edges
      for (let i = 0; i < DARK_ALBEDO.length; i++) {
        const [aLat, aLon, rLat, rLon, strength, rot] = DARK_ALBEDO[i];
        let dl = lonD - aLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const dlat = latD - aLat;
        if (Math.abs(dlat) > rLat * 1.95 || Math.abs(dl) > rLon * 1.95) continue;

        const cR = Math.cos(rot);
        const sR = Math.sin(rot);
        const u = (dl * cR - dlat * sR) / rLon;
        const v = (dl * sR + dlat * cR) / rLat;
        const d2 = u * u + v * v;
        if (d2 < 2.2) {
          const mask = Math.exp(-d2 * 1.4 + (n - 0.5) * 1.1 + streak * 0.45);
          dVal += mask * strength;
        }
      }

      // Polar CO2 / water ice caps with dark spiral Chasma Boreale troughs
      const spiralCut = Math.sin(Math.atan2(vz, vx) * 2.0 + Math.abs(latD) * 0.42 + n * 2.5);
      const capNoise = (n - 0.5) * 6.5 - (spiralCut > 0.52 ? 4.8 : 0);
      const inNorthCap = latD + capNoise > 76.0;
      const inSouthCap = -latD + capNoise > 79.0;
      const idx = rowOff + x;
      ice[idx] = inNorthCap || inSouthCap ? 1 : 0;

      elev[idx] = clamp(h, 0.05, 1.0);
      dark[idx] = clamp(dVal, 0.02, 0.96);
    }
  }

  // Stamp Hellas, Argyre, Isidis basins + 310 southern highland & mid-latitude impact craters
  let seed = 200104;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  const stamps = [];
  for (const [bLat, bLon, rad, depth, dust] of BASINS) {
    stamps.push([bLat, bLon, rad, depth, dust, true]);
  }
  // Curated prominent Martian craters (Schiaparelli, Huygens, Cassini, Gale, Antoniadi, Galle)
  const namedCraters = [
    [-2.7, 16.7, 5.4, 0.24, 0, false],  // Schiaparelli
    [-13.9, 55.6, 5.6, 0.24, 0, false], // Huygens
    [23.8, 32.0, 5.2, 0.23, 0, false],  // Cassini
    [-5.4, 137.8, 3.6, 0.22, 0, false], // Gale Crater (Mt Sharp central peak!)
    [21.5, 60.8, 5.0, 0.23, 0, false],  // Antoniadi
    [-51.0, -30.9, 4.2, 0.22, 0, false],// Galle ("Happy Face")
  ];
  for (const c of namedCraters) stamps.push(c);

  for (let i = 0; i < 310; i++) {
    const latDeg = rand() < 0.70 ? -4 - rand() * 70 : rand() * 58;
    const lonDeg = (rand() - 0.5) * 356;
    const tier = rand();
    const radDeg = tier > 0.88 ? 4.0 + rand() * 4.4 : tier > 0.45 ? 1.8 + rand() * 2.2 : 0.95 + rand() * 0.95;
    stamps.push([latDeg, lonDeg, radDeg, 0.14 + radDeg * 0.016, 0, false]);
  }

  for (const [cLatD, cLonD, radDeg, depth, dustBoost, isBasin] of stamps) {
    const cLat = cLatD * deg2rad;
    const cLon = cLonD * deg2rad;
    const rad = radDeg * deg2rad;
    const maxRad = rad * 1.48;
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);
    const dLonB = Math.min(Math.PI, maxRad / Math.max(0.2, cosCL));

    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxRad) / Math.PI) * MARS_H));
    const maxY = Math.min(MARS_H - 1, Math.ceil((0.5 - (cLat - maxRad) / Math.PI) * MARS_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * MARS_W) + 2;
    const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * MARS_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * MARS_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % MARS_W + MARS_W) % MARS_W;
        const dLon = colLonD[x] * deg2rad - cLon;
        const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > maxRad) continue;
        const rn = dist / rad;
        const idx = rowOff + x;
        if (rn < 1.0) {
          elev[idx] = clamp(elev[idx] - depth * (1 - rn * rn), 0.05, 1.0);
          if (isBasin) {
            dark[idx] = clamp(dark[idx] * (1 - dustBoost * (1 - rn)), 0.02, 0.96);
          } else if (rn < 0.24 && radDeg > 3.2) {
            elev[idx] = clamp(elev[idx] + depth * 0.42 * (1 - rn / 0.24), 0.05, 1.0);
          }
        } else {
          const t = (rn - 1.0) / 0.48;
          const rim = Math.exp(-t * t * 5.0);
          elev[idx] = clamp(elev[idx] + depth * 0.55 * rim, 0.05, 1.0);
          dark[idx] = clamp(dark[idx] - rim * 0.08, 0.02, 0.96); // Bright dusty crater rims
        }
      }
    }
  }

  return { elev, dark, ice, width: MARS_W, height: MARS_H };
}
