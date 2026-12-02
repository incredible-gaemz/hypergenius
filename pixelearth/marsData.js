// High-resolution (1024x512) procedural + real-landmark topographic & albedo map of Mars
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
  const n1 = valueNoise2D(vx * 5.0 + vz * 3.2 + 8.4, vy * 5.0 - vz * 2.1 + 17.3);
  const n2 = valueNoise2D(vx * 12.0 - vy * 4.7 + 33.1, vz * 12.0 + vx * 5.1 + 9.2);
  const n3 = valueNoise2D(vy * 26.0 + vz * 8.4 + 61.0, vx * 26.0 - vy * 7.8 + 14.5);
  return n1 * 0.54 + n2 * 0.30 + n3 * 0.16;
}

// Shield Volcanoes & High Bulges [latDeg, lonDeg, radDeg, peak]
const VOLCANOES = [
  [18.6, -133.8, 7.2, 0.58],  // Olympus Mons (giant shield volcano)
  [11.8, -104.1, 4.2, 0.42],  // Ascraeus Mons
  [1.5, -112.9, 4.0, 0.40],   // Pavonis Mons
  [-8.3, -120.1, 4.5, 0.42],  // Arsia Mons
  [25.0, 147.0, 5.2, 0.36],   // Elysium Mons
  [39.0, -110.0, 9.5, 0.26],  // Alba Mons / Tempe bulge
];

// Iconic Martian Dark Basaltic Albedo Patches [latDeg, lonDeg, rLat, rLon, darkness, tilt]
const DARK_ALBEDO = [
  [8.4, 69.5, 13.0, 9.0, 0.78, -0.25],     // Syrtis Major Planum
  [48.0, -21.0, 16.0, 28.0, 0.72, 0.15],   // Acidalia Planitia
  [-21.0, -34.0, 13.0, 26.0, 0.65, -0.10], // Mare Erythraeum / Margaritifer
  [-12.0, 25.0, 8.0, 32.0, 0.58, 0.08],    // Sinus Sabaeus & Meridiani
  [-22.0, 140.0, 12.0, 34.0, 0.60, 0.12],  // Mare Cimmerium & Sirenum
  [34.0, 108.0, 14.0, 28.0, 0.48, -0.20],  // Utopia Planitia shadow
];

// Major Impact Basins [latDeg, lonDeg, radDeg, depth, brightDust]
const BASINS = [
  [-42.4, 70.5, 22.0, 0.38, 0.42], // Hellas Planitia (giant bright dust-filled basin)
  [-49.7, -43.0, 9.5, 0.28, 0.30], // Argyre Planitia
  [12.9, 87.0, 9.0, 0.24, 0.25],   // Isidis Planitia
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

      // Crustal dichotomy: smooth lower northern plains vs cratered southern highlands
      const northFactor = clamp((latD - 8 + (n - 0.5) * 28) / 36, 0, 1);
      let h = 0.54 - northFactor * 0.22 + (n - 0.5) * 0.22;
      let dVal = 0.16 + northFactor * 0.14 + (1 - n) * 0.18;

      // Tharsis broad continental bulge
      let dLonT = lonD - (-110);
      if (dLonT > 180) dLonT -= 360;
      if (dLonT < -180) dLonT += 360;
      const tDist2 = (dLonT / 42) ** 2 + (latD / 36) ** 2;
      if (tDist2 < 2.2) {
        const bulge = Math.exp(-tDist2 * 1.4) * 0.24;
        h += bulge;
        dVal *= 1 - bulge * 1.5; // Bright dusty Tharsis plateau
      }

      // Arabia Terra bright dust region (~20N, 30E)
      let dLonA = lonD - 28;
      if (dLonA > 180) dLonA -= 360;
      if (dLonA < -180) dLonA += 360;
      const aDist2 = (dLonA / 34) ** 2 + ((latD - 22) / 22) ** 2;
      if (aDist2 < 2.0) {
        dVal *= 1 - Math.exp(-aDist2 * 1.3) * 0.55;
      }

      // Shield volcanoes (Olympus Mons & Tharsis Montes)
      for (let i = 0; i < VOLCANOES.length; i++) {
        const [vLat, vLon, rad, peak] = VOLCANOES[i];
        let dl = lonD - vLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const dlat = latD - vLat;
        if (Math.abs(dlat) > rad * 1.6 || Math.abs(dl) > rad * 1.6) continue;
        const r = Math.hypot(dl * cosLat, dlat) / rad;
        if (r < 1.35) {
          const cone = Math.max(0, 1 - r / 1.35);
          h += cone * cone * peak;
          if (r < 0.18) h -= 0.08; // Summit caldera dimple
        }
      }

      // Valles Marineris giant equatorial rift canyon (~12S, -96 to -44 lon)
      if (lonD > -100 && lonD < -40 && latD > -26 && latD < 2) {
        const t = (lonD - (-96)) / 52;
        const spineLat = -12.5 + Math.sin(t * Math.PI * 1.6) * 2.2 + (n - 0.5) * 3.2;
        const cWidth = 2.6 + Math.sin(clamp(t, 0, 1) * Math.PI) * 2.2;
        const dLat = Math.abs(latD - spineLat);
        if (dLat < cWidth * 1.5 && t > 0 && t < 1) {
          const canyon = Math.exp(-Math.pow(dLat / (cWidth * 0.65), 2)) * Math.sin(t * Math.PI);
          h -= canyon * 0.44;
          dVal = clamp(dVal + canyon * 0.48, 0, 1); // Dark canyon interior
        }
      }

      // Iconic dark basaltic albedo plains (Syrtis Major, Acidalia, etc.)
      for (let i = 0; i < DARK_ALBEDO.length; i++) {
        const [aLat, aLon, rLat, rLon, strength, rot] = DARK_ALBEDO[i];
        let dl = lonD - aLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const dlat = latD - aLat;
        if (Math.abs(dlat) > rLat * 1.9 || Math.abs(dl) > rLon * 1.9) continue;

        const cR = Math.cos(rot);
        const sR = Math.sin(rot);
        const u = (dl * cR - dlat * sR) / rLon;
        const v = (dl * sR + dlat * cR) / rLat;
        const d2 = u * u + v * v;
        if (d2 < 2.2) {
          const mask = Math.exp(-d2 * 1.45 + (n - 0.5) * 0.9);
          dVal += mask * strength;
        }
      }

      // Polar CO2 / water ice caps (NORTH ~76N, SOUTH ~79S with spiral chasma troughs)
      const capNoise = (n - 0.5) * 6.5;
      const inNorthCap = latD + capNoise > 76.5;
      const inSouthCap = -latD + capNoise > 79.5;
      const idx = rowOff + x;
      ice[idx] = inNorthCap || inSouthCap ? 1 : 0;

      elev[idx] = clamp(h, 0.05, 1.0);
      dark[idx] = clamp(dVal, 0.02, 0.95);
    }
  }

  // Stamp Hellas, Argyre, Isidis basins + southern highland impact craters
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
  for (let i = 0; i < 165; i++) {
    // Heavily favor southern cratered highlands
    const latDeg = rand() < 0.72 ? -5 - rand() * 68 : rand() * 55;
    const lonDeg = (rand() - 0.5) * 356;
    const radDeg = rand() > 0.85 ? 4.2 + rand() * 4.5 : 1.5 + rand() * 2.6;
    stamps.push([latDeg, lonDeg, radDeg, 0.14 + radDeg * 0.015, 0, false]);
  }

  for (const [cLatD, cLonD, radDeg, depth, dustBoost, isBasin] of stamps) {
    const cLat = cLatD * deg2rad;
    const cLon = cLonD * deg2rad;
    const rad = radDeg * deg2rad;
    const maxRad = rad * 1.45;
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
            dark[idx] = clamp(dark[idx] * (1 - dustBoost * (1 - rn)), 0.02, 0.95);
          }
        } else {
          const t = (rn - 1.0) / 0.45;
          const rim = Math.exp(-t * t * 5.0);
          elev[idx] = clamp(elev[idx] + depth * 0.5 * rim, 0.05, 1.0);
        }
      }
    }
  }

  return { elev, dark, ice, width: MARS_W, height: MARS_H };
}
