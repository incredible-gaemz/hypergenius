// High-resolution (1024x512) Tombaugh Regio Heart, Sputnik Planitia cellular ice, Cthulhu Macula, bladed terrain & craters of Pluto
export const PLUTO_W = 1024;
export const PLUTO_H = 512;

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
  const n1 = valueNoise2D(vx * 5.8 + vz * 2.9 + 6.3, vy * 5.8 - vz * 2.3 + 12.1);
  const n2 = valueNoise2D(vx * 13.5 - vy * 4.4 + 29.4, vz * 13.5 + vx * 5.2 + 7.7);
  const n3 = valueNoise2D(vy * 27.0 + vz * 8.6 + 54.0, vx * 27.0 - vy * 7.2 + 19.3);
  const n4 = valueNoise2D(vx * 54.0 + vy * 19.0 + 91.0, vz * 54.0 - vx * 16.0 + 41.0);
  return n1 * 0.45 + n2 * 0.28 + n3 * 0.17 + n4 * 0.10;
}

// Cellular convection polygon boundaries for Sputnik Planitia nitrogen glacier
function cellRidge(x, y) {
  const w1 = valueNoise2D(x * 0.42 + 4.1, y * 0.42 + 9.7) * 2.8;
  const w2 = valueNoise2D(x * 0.42 + 21.3, y * 0.42 - 3.4) * 2.8;
  const s1 = Math.abs(Math.sin(x * 0.72 + w1));
  const s2 = Math.abs(Math.cos(y * 0.72 + w2));
  return Math.min(s1, s2);
}

// Dark reddish-brown tholin maculae (Cthulhu Macula equatorial "Whale" + Krun / Ala dark spots)
const DARK_MACULAE = [
  [-9.0, -52.0, 14.5, 46.0, 0.90, -0.08], // Cthulhu Macula ("The Whale")
  [-13.0, 56.0, 10.5, 16.0, 0.65, 0.22],  // Krun Macula (east of Tombaugh Heart)
  [2.0, -135.0, 12.0, 24.0, 0.70, -0.15], // Meng-p'o / Balrog Macula
  [-40.0, 108.0, 14.0, 29.0, 0.56, 0.10], // Southern dark highlands
  [-24.0, -108.0, 11.0, 18.0, 0.58, 0.18], // Venera / Ala dark patches
];

export function buildPlutoMap() {
  const size = PLUTO_W * PLUTO_H;
  const elev = new Float32Array(size);
  const frost = new Float32Array(size);  // +1 = Sputnik/Tombaugh bright nitrogen glacier, -1 = dark tholin crust
  const heart = new Uint8Array(size);    // 2 = Sputnik glacier cellular basin, 1 = eastern rough Tombaugh glacier

  const rowSinLat = new Float32Array(PLUTO_H);
  const rowCosLat = new Float32Array(PLUTO_H);
  const rowLatD = new Float32Array(PLUTO_H);
  const colLonD = new Float32Array(PLUTO_W);
  const colCosLon = new Float32Array(PLUTO_W);
  const colSinLon = new Float32Array(PLUTO_W);

  for (let y = 0; y < PLUTO_H; y++) {
    const lat = (0.5 - (y + 0.5) / PLUTO_H) * Math.PI;
    rowSinLat[y] = Math.sin(lat);
    rowCosLat[y] = Math.cos(lat);
    rowLatD[y] = lat * 57.2957795;
  }
  for (let x = 0; x < PLUTO_W; x++) {
    const lon = ((x + 0.5) / PLUTO_W - 0.5) * Math.PI * 2;
    colLonD[x] = lon * 57.2957795;
    colCosLon[x] = Math.cos(lon);
    colSinLon[x] = Math.sin(lon);
  }

  for (let y = 0; y < PLUTO_H; y++) {
    const sinLat = rowSinLat[y];
    const cosLat = rowCosLat[y];
    const latD = rowLatD[y];
    const rowOff = y * PLUTO_W;

    for (let x = 0; x < PLUTO_W; x++) {
      const lonD = colLonD[x];
      const vx = cosLat * colSinLon[x];
      const vy = sinLat;
      const vz = cosLat * colCosLon[x];

      const n = fbm3D(vx, vy, vz);
      const ridgeNoise = valueNoise2D(vx * 18.0 + 7.4, vy * 18.0 - vz * 11.2);
      // Long tectonic scarps / fossae fractures (Sleipnir / Virgil Fossae)
      const fossa1 = Math.abs(Math.sin((lonD * 0.08 + latD * 0.11) + n * 3.4));
      const fossa2 = Math.abs(Math.cos((lonD * 0.06 - latD * 0.14) + ridgeNoise * 2.8));
      const canyonCut = fossa1 < 0.065 || fossa2 < 0.055 ? -0.18 : 0;

      // Tartarus Dorsa "snakeskin" bladed terrain east of Tombaugh (~0..35N, 52..92E)
      let bladeH = 0;
      if (lonD > 46 && lonD < 96 && latD > -8 && latD < 38) {
        const bladeWave = Math.sin(lonD * 0.95 + n * 4.5);
        bladeH = bladeWave * 0.11;
      }

      let h = 0.52 + (n - 0.5) * 0.36 + (ridgeNoise - 0.5) * 0.14 + canyonCut + bladeH;
      let fVal = (n - 0.5) * 0.58 + (ridgeNoise - 0.5) * 0.24;

      // Dark reddish-brown tholin stains (Cthulhu Macula & equatorial whale band)
      for (let i = 0; i < DARK_MACULAE.length; i++) {
        const [mLat, mLon, rLat, rLon, strength, rot] = DARK_MACULAE[i];
        let dl = lonD - mLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const dlat = latD - mLat;
        if (Math.abs(dlat) > rLat * 1.9 || Math.abs(dl) > rLon * 1.9) continue;

        const cR = Math.cos(rot);
        const sR = Math.sin(rot);
        const u = (dl * cR - dlat * sR) / rLon;
        const v = (dl * sR + dlat * cR) / rLat;
        const d2 = u * u + v * v;
        if (d2 < 2.2) {
          const mask = Math.exp(-d2 * 1.35 + (n - 0.5) * 1.05);
          fVal -= mask * strength;
        }
      }

      // Scattered bright frost highland patches in Viking/Venera Terra (+30..+68 N)
      if (latD + (n - 0.5) * 18 > 42) {
        fVal += 0.36 + (n - 0.5) * 0.32;
      }

      // Tombaugh Regio ("Pluto's Heart"): western cellular Sputnik Planitia glacier + eastern pitted frost lobe
      let dLonH = lonD - 14.0;
      if (dLonH > 180) dLonH -= 360;
      if (dLonH < -180) dLonH += 360;
      const hx = (dLonH + (n - 0.5) * 3.8 + (ridgeNoise - 0.5) * 1.8) / 24.5;
      const hy = (latD - 14.0 + (n - 0.5) * 3.4) / 22.0;
      const absX = Math.abs(hx);
      const heartFn = hx * hx + Math.pow(hy - Math.pow(absX, 0.72) * 0.62, 2);

      // Sputnik Planitia oval sub-basin in the left half of Tombaugh Regio
      let dLonSp = lonD - 5.5;
      if (dLonSp > 180) dLonSp -= 360;
      if (dLonSp < -180) dLonSp += 360;
      const spX = (dLonSp + (n - 0.5) * 3.0) / 10.5;
      const spY = (latD - 16.5 + (ridgeNoise - 0.5) * 2.5) / 16.5;
      const spDist = spX * spX + spY * spY;

      const idx = rowOff + x;
      if (spDist < 0.92 && heartFn < 1.02) {
        // Sputnik Planitia nitrogen-ice convection cells!
        heart[idx] = 2;
        const cellTrough = cellRidge(x * 0.36, y * 0.36);
        const edgeRim = clamp((0.92 - spDist) * 4.5, 0, 1);
        h = 0.22 + (cellTrough < 0.24 ? -0.05 : 0.02) + (1 - edgeRim) * 0.08;
        fVal = clamp(0.86 + (cellTrough < 0.22 ? -0.18 : 0.14) + (n - 0.5) * 0.14, 0.60, 1.0);
      } else if (heartFn < 0.94) {
        // Eastern pitted rugged frost highlands of Tombaugh Regio (completes recognizable Heart shape!)
        heart[idx] = 1;
        h = 0.54 + (n - 0.5) * 0.30 + (ridgeNoise - 0.5) * 0.14;
        fVal = clamp(0.72 + (n - 0.5) * 0.28 + (ridgeNoise - 0.5) * 0.14, 0.44, 0.92);
      } else if (spDist >= 0.92 && spDist < 1.48 && dLonSp < 2.0 && heartFn < 1.35) {
        // Al-Idrisi & Norgay Montes chaotic water-ice mountain ranges bordering western Sputnik!
        const mPeak = Math.exp(-Math.pow((spDist - 1.12) / 0.22, 2)) * (0.5 + ridgeNoise * 0.5);
        h += mPeak * 0.38;
        fVal += mPeak * 0.24;
      }

      elev[idx] = clamp(h, 0.05, 1.0);
      frost[idx] = clamp(fVal, -1, 1);
    }
  }

  // Stamp dense icy highland craters (Elliot, Burney basin, Edgeworth, etc.) across non-Sputnik crust
  let seed = 193002;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const deg2rad = Math.PI / 180;

  // Named + procedural multi-tier impact craters [latDeg, lonDeg, radDeg]
  const craters = [
    [-22.0, -34.0, 9.5],  // Burney Basin (giant ringed crater south of Cthulhu/Venera)
    [12.0, -24.0, 4.8],   // Elliot crater (dark floor edge of Sputnik)
    [-28.0, 26.0, 5.2],   // Zheng He / Hillary rim crater
    [36.0, -68.0, 5.5],   // Edgeworth
    [42.0, 132.0, 6.4],   // North-west highlands basin
    [-46.0, -142.0, 7.0], // Southern old crust basin
  ];
  for (let i = 0; i < 255; i++) {
    const sinL = rand() * 1.9 - 0.95;
    const cLatD = Math.asin(sinL) * 57.2957795;
    const cLonD = (rand() - 0.5) * 356;
    const radD = rand() > 0.88 ? 4.0 + rand() * 3.8 : rand() > 0.45 ? 1.8 + rand() * 2.2 : 0.95 + rand() * 0.95;
    craters.push([cLatD, cLonD, radD]);
  }

  for (const [cLatD, cLonD, radD] of craters) {
    const cLat = cLatD * deg2rad;
    const cLon = cLonD * deg2rad;
    const rad = radD * deg2rad;
    const maxR = rad * 1.5;
    const sinCL = Math.sin(cLat);
    const cosCL = Math.cos(cLat);
    const dLonB = Math.min(Math.PI, maxR / Math.max(0.22, cosCL));

    const minY = Math.max(0, Math.floor((0.5 - (cLat + maxR) / Math.PI) * PLUTO_H));
    const maxY = Math.min(PLUTO_H - 1, Math.ceil((0.5 - (cLat - maxR) / Math.PI) * PLUTO_H));
    const lonCells = Math.ceil((dLonB / (Math.PI * 2)) * PLUTO_W) + 2;
    const centerX = Math.floor((cLon / (Math.PI * 2) + 0.5) * PLUTO_W);

    for (let y = minY; y <= maxY; y++) {
      const sL = rowSinLat[y];
      const cL = rowCosLat[y];
      const rowOff = y * PLUTO_W;
      for (let ox = -lonCells; ox <= lonCells; ox++) {
        const x = ((centerX + ox) % PLUTO_W + PLUTO_W) % PLUTO_W;
        const idx = rowOff + x;
        if (heart[idx] === 2) continue; // Sputnik glacier continually convects and erases craters!

        const dLon = colLonD[x] * deg2rad - cLon;
        const cosD = clamp(sL * sinCL + cL * cosCL * Math.cos(dLon), -1, 1);
        const dist = Math.acos(cosD);
        if (dist > maxR) continue;

        const rn = dist / rad;
        if (rn < 1.0) {
          elev[idx] = clamp(elev[idx] - 0.17 * (1 - rn * rn), 0.04, 1.0);
          // Bright methane-frosted crater bottoms & central peaks on large basins
          if (radD > 4.2 && rn < 0.25) {
            elev[idx] = clamp(elev[idx] + 0.11 * (1 - rn / 0.25), 0.04, 1.0);
          }
          if (rn < 0.72) {
            frost[idx] = clamp(frost[idx] + 0.16, -1, 1);
          }
        } else {
          const t = (rn - 1.0) / 0.5;
          const rim = Math.exp(-t * t * 5.0);
          elev[idx] = clamp(elev[idx] + 0.12 * rim, 0.04, 1.0);
          // Exposed bright water-ice / methane crater rims
          frost[idx] = clamp(frost[idx] + 0.24 * rim, -1, 1);
        }
      }
    }
  }

  return { elev, frost, heart, width: PLUTO_W, height: PLUTO_H };
}
