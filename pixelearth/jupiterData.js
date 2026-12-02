// High-resolution (1024x512) procedural atmospheric bands, curly eddies, swept festoons, White Ovals & Great Red Spot of Jupiter
export const JUPITER_W = 1024;
export const JUPITER_H = 512;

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
  const n1 = valueNoise2D(vx * 5.2 + vz * 2.8 + 11.2, vy * 9.5 - vz * 1.8 + 4.1);
  const n2 = valueNoise2D(vx * 13.0 - vy * 3.8 + 27.4, vz * 13.0 + vx * 4.9 + 18.7);
  const n3 = valueNoise2D(vy * 28.0 + vz * 10.5 + 49.0, vx * 28.0 - vy * 6.8 + 31.3);
  const n4 = valueNoise2D(vx * 52.0 + vz * 24.0 + 73.1, vy * 38.0 - vx * 12.0 + 17.5);
  return n1 * 0.44 + n2 * 0.28 + n3 * 0.18 + n4 * 0.10;
}

// Detailed multi-zone / multi-belt Jovian latitude profile [-90..+90 deg]
function bandProfile(latDeg, wave, fineWave) {
  const l = latDeg + wave * 3.6;
  if (Math.abs(l) > 60) {
    // Polar hoods with fine concentric circumpolar jet filaments
    return 0.36 + (Math.abs(l) - 60) * 0.015 + Math.sin(l * 0.85 + wave * 2.0) * 0.14;
  }
  const neb = Math.exp(-Math.pow((l - 13.2) / 5.0, 2)) * 1.05;
  const sebN = Math.exp(-Math.pow((l + 10.2) / 2.6, 2)) * 0.88; // Dual-component South Equatorial Belt
  const sebS = Math.exp(-Math.pow((l + 17.6) / 3.4, 2)) * 0.96;
  const seb = Math.max(sebN, sebS) - Math.exp(-Math.pow((l + 13.8) / 1.4, 2)) * 0.26;
  const ntb = Math.exp(-Math.pow((l - 28.5) / 3.2, 2)) * 0.78;
  const stb = Math.exp(-Math.pow((l + 30.2) / 3.4, 2)) * 0.82;
  const nntb = Math.exp(-Math.pow((l - 42.5) / 2.8, 2)) * 0.60;
  const sstb = Math.exp(-Math.pow((l + 43.5) / 3.0, 2)) * 0.62;
  const n3tb = Math.exp(-Math.pow((l - 53.0) / 2.4, 2)) * 0.45;
  const s3tb = Math.exp(-Math.pow((l + 54.0) / 2.4, 2)) * 0.48;

  // Bright ammonia zones & fine Equatorial Band thin stripe right at equator
  const eqThinBand = Math.exp(-Math.pow((l - 0.5) / 1.1, 2)) * 0.32;
  const ez = Math.exp(-Math.pow(l / 5.8, 2)) * 0.88 - eqThinBand;
  const ntz = Math.exp(-Math.pow((l - 21.8) / 3.8, 2)) * 0.82;
  const stz = Math.exp(-Math.pow((l + 23.6) / 3.6, 2)) * 0.78;
  const nntz = Math.exp(-Math.pow((l - 35.5) / 3.0, 2)) * 0.58;
  const sstz = Math.exp(-Math.pow((l + 36.8) / 3.0, 2)) * 0.60;

  // Fine turbulent ammonia cloud striation
  const striation = Math.sin(l * 1.45 + fineWave * 5.0) * 0.14;
  return clamp((neb + seb + ntb + stb + nntb + sstb + n3tb + s3tb) - (ez + ntz + stz + nntz + sstz) + striation, -1, 1);
}

// Oval storms & dark barges [latDeg, lonDeg, rLat, rLon, type] (2 = GRS, 1 = White Oval, -1 = NEB Dark Barge)
const STORMS = [
  [-21.2, 32.0, 7.0, 14.0, 2],   // Great Red Spot
  [-32.8, -18.0, 3.2, 5.4, 1],   // Oval BA
  [-33.6, 86.0, 2.5, 4.1, 1],    // Southern String of Pearls
  [-34.0, 118.0, 2.4, 3.9, 1],
  [-33.0, 152.0, 2.5, 4.1, 1],
  [-33.5, -112.0, 2.5, 4.1, 1],
  [-32.5, -72.0, 2.2, 3.6, 1],
  [21.2, -68.0, 2.7, 4.8, 1],
  [16.5, -18.0, 1.8, 4.4, -1],   // North Equatorial Belt dark brown barges
  [16.0, 72.0, 1.7, 4.2, -1],
  [17.0, -142.0, 1.9, 4.6, -1],
];

export function buildJupiterMap() {
  const size = JUPITER_W * JUPITER_H;
  const band = new Float32Array(size);
  const storm = new Float32Array(size);
  const festoon = new Float32Array(size);

  for (let y = 0; y < JUPITER_H; y++) {
    const latRad = (0.5 - (y + 0.5) / JUPITER_H) * Math.PI;
    const latDeg = latRad * 57.2957795;
    const sinLat = Math.sin(latRad);
    const cosLat = Math.cos(latRad);
    const rowOff = y * JUPITER_W;

    for (let x = 0; x < JUPITER_W; x++) {
      const lonRad = ((x + 0.5) / JUPITER_W - 0.5) * Math.PI * 2;
      const lonDeg = lonRad * 57.2957795;

      const vx = cosLat * Math.sin(lonRad);
      const vy = sinLat;
      const vz = cosLat * Math.cos(lonRad);

      // Stretched east-west zonal eddies + curly Kelvin-Helmholtz boundary shear
      const stretchLon = lonRad * 3.8;
      const shearNoise = valueNoise2D(stretchLon + vx * 3.4 + 12.0, latDeg * 0.34 + 8.0) - 0.5;
      const curlNoise = valueNoise2D(lonRad * 8.5 + vx * 5.0 + 4.1, latDeg * 0.72 - 19.2) - 0.5;
      const fineEddy = fbm3D(vx * 2.5, vy * 5.5, vz * 2.5) - 0.5;

      // Turbulent white/dark chevron wake trailing westward behind the Great Red Spot (-26..-13 deg lat, -28..+20 lon)
      let grsWake = 0;
      let dlW = lonDeg - 10.0;
      if (dlW > 180) dlW -= 360;
      if (dlW < -180) dlW += 360;
      if (latDeg > -27 && latDeg < -12 && dlW > -42 && dlW < 16) {
        const wakeMask = Math.exp(-Math.pow((latDeg + 18.5) / 5.2, 2)) * clamp(1 - Math.abs(dlW + 10) / 34, 0, 1);
        grsWake = Math.sin(dlW * 0.45 + curlNoise * 5.5 + latDeg * 0.7) * wakeMask * 0.52;
      }

      let b = bandProfile(latDeg, shearNoise * 1.65 + fineEddy * 0.95 + grsWake * 0.6, curlNoise + fineEddy);
      b = clamp(b + fineEddy * 0.46 + curlNoise * 0.22 + grsWake * 0.45, -1, 1);

      // Curved trailing Equatorial Blue-Grey Festoons swept along from NEB southern edge (~2..9 deg N)
      let fVal = 0;
      if (latDeg > 1.2 && latDeg < 9.5) {
        const slantLon = lonRad + (9.0 - latDeg) * 0.042; // Diagonal chevron sweep
        const festWave = Math.sin(slantLon * 9.0 + shearNoise * 3.2);
        if (festWave > 0.46) {
          const latMask = Math.exp(-Math.pow((latDeg - (6.8 - (festWave - 0.46) * 6.5)) / 1.85, 2));
          fVal = clamp((festWave - 0.46) * 2.1 * latMask, 0, 1);
        }
      }

      // Stamp Storms (Great Red Spot + White Ovals + Dark Barges)
      let sVal = 0;
      for (let i = 0; i < STORMS.length; i++) {
        const [sLat, sLon, rLat, rLon, type] = STORMS[i];
        let dl = lonDeg - sLon;
        if (dl > 180) dl -= 360;
        if (dl < -180) dl += 360;
        const dlat = latDeg - sLat;
        if (Math.abs(dlat) > rLat * 1.7 || Math.abs(dl) > rLon * 1.7) continue;

        const r = Math.hypot(dl / rLon, dlat / rLat);
        if (type === 2) {
          // Great Red Spot: ragged scalloped cream hollow + multi-ring crimson-salmon swirling anticyclone
          const rWarp = r + curlNoise * 0.09;
          if (rWarp < 1.38) {
            if (rWarp < 0.88) {
              const theta = Math.atan2(dlat / rLat, dl / rLon);
              const spiral = Math.sin(rWarp * 14.0 + theta * 2.0 + curlNoise * 2.0) * 0.18;
              sVal = clamp(0.76 + spiral + (1 - rWarp / 0.88) * 0.26, 0.56, 1.0);
            } else {
              const ringT = (rWarp - 0.88) / 0.5;
              b = clamp(b - (1 - ringT) * 1.25, -1, 1);
            }
          }
        } else if (type === -1 && r < 1.05) {
          b = clamp(b + (1 - r / 1.05) * 0.95, -1, 1);
        } else if (r < 1.08) {
          b = clamp(b - (1 - r / 1.08) * 1.15, -1, 1);
        }
      }

      const idx = rowOff + x;
      band[idx] = b;
      storm[idx] = sVal;
      festoon[idx] = fVal;
    }
  }

  return { band, storm, festoon, width: JUPITER_W, height: JUPITER_H };
}
